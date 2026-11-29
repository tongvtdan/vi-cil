#!/usr/bin/env python3
"""Fetch official GSO provincial population, area, and density for all 63 Vietnam provinces."""

from __future__ import annotations

import argparse
import json
import re
import time
import unicodedata
from pathlib import Path
from typing import Any

import requests

ROOT_DIR = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT_DIR / "pipeline" / "cache"
BOUNDARIES_PATH = CACHE_DIR / "vn_provinces.geojson"
OUT_PATH = CACHE_DIR / "gso_provinces.json"

EN_WIKIPEDIA_API = "https://en.wikipedia.org/w/api.php"
VI_WIKIPEDIA_API = "https://vi.wikipedia.org/w/api.php"
REQUEST_HEADERS = {
    "User-Agent": "vi-cil-gso-fetcher/1.1 (https://github.com/vi-cil)"
}

PROVINCE_ALIASES: dict[str, str] = {
    "ba ria vung tau": "Bà Rịa - Vũng Tàu",
    "ba ria-vung tau": "Bà Rịa - Vũng Tàu",
    "ho chi minh": "TP. Hồ Chí Minh",
    "ho chi minh city": "TP. Hồ Chí Minh",
    "tp ho chi minh": "TP. Hồ Chí Minh",
    "thanh pho ho chi minh": "TP. Hồ Chí Minh",
    "thu do ha noi": "Hà Nội",
    "hanoi": "Hà Nội",
    "ha noi": "Hà Nội",
    "hai phong": "Hải Phòng",
    "haiphong": "Hải Phòng",
    "da nang": "Đà Nẵng",
    "danang": "Đà Nẵng",
    "can tho": "Cần Thơ",
    "thua thien hue": "Thừa Thiên Huế",
    "thua thien-hue": "Thừa Thiên Huế",
    "hue": "Thừa Thiên Huế",
    "dak lak": "Đắk Lắk",
    "dac lac": "Đắk Lắk",
    "dak nong": "Đắk Nông",
    "dac nong": "Đắk Nông",
    "dien bien": "Điện Biên",
    "dong nai": "Đồng Nai",
    "dong thap": "Đồng Tháp",
    "hoa binh": "Hòa Bình",
    "khanh hoa": "Khánh Hòa",
    "thanh hoa": "Thanh Hóa",
}


def strip_accents(text: str) -> str:
    text = text.replace("đ", "d").replace("Đ", "D")
    nfkd = unicodedata.normalize("NFKD", text)
    plain = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    plain = re.sub(r"[^a-z0-9]+", " ", plain.lower()).strip()
    return plain


def clean_wiki_cell(cell: str) -> str:
    cell = re.sub(r"<ref[^>]*>.*?</ref>", "", cell, flags=re.DOTALL | re.IGNORECASE)
    cell = re.sub(r"<ref[^/>]*/?>", "", cell, flags=re.IGNORECASE)
    cell = re.sub(r"<!--.*?-->", "", cell, flags=re.DOTALL)
    # Strip cell attributes before single '|' outside wikilinks/templates
    stripped = cell.strip()
    if "|" in stripped and not stripped.startswith("[[") and not stripped.startswith("{{"):
        first, rest = stripped.split("|", 1)
        if not ("[[" in first or "{{" in first):
            stripped = rest
    stripped = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]+)\]\]", r"\1", stripped)
    stripped = re.sub(r"\{\{[^}]*\}\}", "", stripped)
    stripped = stripped.replace("'''", "").replace("''", "").replace("&nbsp;", " ")
    return unicodedata.normalize("NFC", stripped).strip()


def parse_number(text: str, vi_locale: bool = False) -> float | None:
    cleaned = clean_wiki_cell(text)
    m = re.search(r"[\d][\d.,]*", cleaned)
    if not m:
        return None
    raw = m.group(0)
    if vi_locale:
        # Vietnamese format: '.' thousands separator, ',' decimal separator
        if "," in raw:
            raw = raw.replace(".", "").replace(",", ".")
        elif raw.count(".") >= 2 or (
            raw.count(".") == 1
            and len(raw.split(".")[1]) == 3
            and raw.split(".")[0] not in ("0", "")
        ):
            # Ambiguous '4.680' is read as thousands; callers cross-check magnitude
            # (see parse_grdp_from_wikitext) since a leading '0.' is always a decimal.
            raw = raw.replace(".", "")
    else:
        raw = raw.replace(",", "")
    try:
        return float(raw)
    except ValueError:
        return None


def _build_norm_map(canonical_provinces: list[str]) -> dict[str, str]:
    norm_to_canonical = {strip_accents(p): p for p in canonical_provinces}
    for alias, target in PROVINCE_ALIASES.items():
        if target in canonical_provinces:
            norm_to_canonical[alias] = target
    return norm_to_canonical


def _match_province_cell(
    cells: list[str], norm_to_canonical: dict[str, str]
) -> tuple[str | None, int]:
    for idx, raw_cell in enumerate(cells[:3]):
        cleaned = clean_wiki_cell(raw_cell)
        cleaned_no_paren = re.sub(r"\([^)]*\)", "", cleaned).strip()
        cleaned_no_prefix = re.sub(
            r"^(tỉnh|thành phố|thủ đô|tp\.?)\s+", "", cleaned_no_paren, flags=re.IGNORECASE
        ).strip()
        cleaned_no_suffix = re.sub(
            r"\s+(province|city)$", "", cleaned_no_prefix, flags=re.IGNORECASE
        ).strip()
        for candidate in (cleaned, cleaned_no_paren, cleaned_no_prefix, cleaned_no_suffix):
            key = strip_accents(candidate)
            if key in norm_to_canonical:
                return norm_to_canonical[key], idx
    return None, -1


def _extract_row_cells(row: str) -> list[str]:
    # Strip multi-line <ref>...</ref> and <!-- --> before splitting lines on '|'
    cleaned_row = re.sub(r"<ref[^>]*>.*?</ref>", "", row, flags=re.DOTALL | re.IGNORECASE)
    cleaned_row = re.sub(r"<ref[^/>]*/?>", "", cleaned_row, flags=re.IGNORECASE)
    cleaned_row = re.sub(r"<!--.*?-->", "", cleaned_row, flags=re.DOTALL)
    lines = [ln.strip() for ln in cleaned_row.splitlines() if ln.strip()]
    cells: list[str] = []
    for ln in lines:
        if ln.startswith("!"):
            cells.extend(ln[1:].split("!!"))
        elif ln.startswith("|") and not ln.startswith("|}") and not ln.startswith("|+"):
            cells.extend(ln[1:].split("||"))
    return cells


def _split_top_level_tables(wikitext: str) -> list[str]:
    """Return the body of every top-level `{| ... |}` table, honouring nesting."""
    tables: list[str] = []
    depth = 0
    start = 0
    for m in re.finditer(r"\{\||\|\}", wikitext):
        if m.group(0) == "{|":
            if depth == 0:
                start = m.end()
            depth += 1
        elif depth > 0:
            depth -= 1
            if depth == 0:
                tables.append(wikitext[start : m.start()])
    return tables


def _pick_data_table(
    wikitext: str, norm_to_canonical: dict[str, str], min_cells: int
) -> str:
    """Pick the table whose rows match the most provinces (skips infobox/navbox tables)."""
    tables = _split_top_level_tables(wikitext) or [wikitext]
    best, best_hits = tables[0], -1
    for table in tables:
        hits = 0
        for row in re.split(r"\n\|-+", table):
            cells = _extract_row_cells(row)
            if len(cells) >= min_cells and _match_province_cell(cells, norm_to_canonical)[0]:
                hits += 1
        if hits > best_hits:
            best, best_hits = table, hits
    return best


def parse_provinces_from_wikitext(
    wikitext: str, canonical_provinces: list[str]
) -> dict[str, dict[str, Any]]:
    norm_to_canonical = _build_norm_map(canonical_provinces)
    results: dict[str, dict[str, Any]] = {}

    data_table = _pick_data_table(wikitext, norm_to_canonical, 5)
    rows = re.split(r"\n\|-+", data_table)
    for row in rows:
        cells = _extract_row_cells(row)
        if len(cells) < 5:
            continue

        matched_prov, prov_idx = _match_province_cell(cells, norm_to_canonical)
        if not matched_prov or matched_prov in results:
            continue

        nums: list[float] = []
        for raw_cell in cells[prov_idx + 1 :]:
            val = parse_number(raw_cell, vi_locale=False)
            if val is not None:
                nums.append(val)

        # Table columns after Province: Number, Area (km2), Population, Density, % Urban, HDI, GDP/cap
        pop_val: int | None = None
        area_val: float | None = None
        urban_val: float | None = None
        hdi_val: float | None = None

        pop_idx = -1
        for i, n in enumerate(nums):
            if n >= 200_000 and pop_val is None:
                pop_val = int(round(n))
                pop_idx = i
                if i > 0 and 100.0 <= nums[i - 1] <= 25_000.0:
                    area_val = round(nums[i - 1], 2)
                break

        if pop_val is None:
            continue
        if area_val is None:
            for n in nums:
                if 100.0 <= n <= 25_000.0 and n != pop_val:
                    area_val = round(n, 2)
                    break

        # After population: [density, % urban, HDI, GDP/cap]. Parse by column position
        # (blank cells keep their slot) and validate; leave unset if implausible.
        if pop_idx >= 0:
            tail_vals = [
                parse_number(c, vi_locale=False) for c in cells[prov_idx + 1 :]
            ]
            pop_cell_idx = next(
                (i for i, v in enumerate(tail_vals) if v is not None and int(round(v)) == pop_val),
                -1,
            )
            tail = tail_vals[pop_cell_idx + 1 :] if pop_cell_idx >= 0 else []
            if len(tail) > 1 and tail[1] is not None and 1.0 <= tail[1] <= 100.0:
                urban_val = round(tail[1], 1)
            if len(tail) > 2 and tail[2] is not None and 0.3 <= tail[2] <= 0.99:
                hdi_val = round(tail[2], 3)

        if area_val and area_val > 0:
            density_val = round(pop_val / area_val, 1)
            entry: dict[str, Any] = {
                "population": pop_val,
                "area_km2": area_val,
                "density_km2": density_val,
            }
            if urban_val is not None:
                entry["urban_rate_pct"] = urban_val
            if hdi_val is not None:
                entry["hdi"] = hdi_val
            results[matched_prov] = entry

    return results


def parse_grdp_from_wikitext(
    wikitext: str, canonical_provinces: list[str]
) -> dict[str, dict[str, float]]:
    norm_to_canonical = _build_norm_map(canonical_provinces)
    results: dict[str, dict[str, float]] = {}

    data_table = _pick_data_table(wikitext, norm_to_canonical, 4)
    rows = re.split(r"\n\|-+", data_table)
    for row in rows:
        cells = _extract_row_cells(row)
        if len(cells) < 4:
            continue
        matched_prov, prov_idx = _match_province_cell(cells, norm_to_canonical)
        if not matched_prov or matched_prov in results:
            continue

        nums: list[float] = []
        for raw_cell in cells[prov_idx + 1 :]:
            val = parse_number(raw_cell, vi_locale=True)
            if val is not None:
                nums.append(val)

        if len(nums) >= 2:
            grdp_vnd = round(nums[0], 1)
            grdp_usd = round(nums[1], 2)
            # Cross-check VND/USD ratio (~21k-28k): fix a 1000x thousands-separator misread.
            if grdp_usd > 0 and not 15_000 <= grdp_vnd / grdp_usd <= 35_000:
                if 15_000 <= grdp_vnd / (grdp_usd / 1000) <= 35_000:
                    grdp_usd = round(grdp_usd / 1000, 2)
                else:
                    continue
            if grdp_vnd > 0 and grdp_usd > 0:
                results[matched_prov] = {
                    "grdp_billion_vnd": grdp_vnd,
                    "grdp_billion_usd": grdp_usd,
                }
    return results


def fetch_wikitext(api_url: str, title: str) -> str:
    last_err: Exception | None = None
    for attempt in range(3):
        if attempt > 0:
            time.sleep(1.5 * attempt)
        try:
            resp = requests.get(
                api_url,
                params={
                    "action": "query",
                    "titles": title,
                    "prop": "revisions",
                    "rvstart": "2025-03-01T00:00:00Z",
                    "rvlimit": 1,
                    "rvprop": "timestamp|content",
                    "rvslots": "main",
                    "format": "json",
                },
                timeout=(10, 30),
                headers=REQUEST_HEADERS,
            )
            resp.raise_for_status()
            payload = resp.json()
            api_error = payload.get("error")
            if api_error:
                code = api_error.get("code", "unknown")
                error = RuntimeError(f"MediaWiki API error {code}: {api_error.get('info', '')}")
                if code in {
                    "ratelimited",
                    "maxlag",
                    "readonly",
                    "internal_api_error_DBConnectionError",
                    "internal_api_error_DBQueryError",
                }:
                    last_err = error
                    continue
                raise error
            pages = payload.get("query", {}).get("pages", {})
            page = next(iter(pages.values()), {})
            revs = page.get("revisions", [])
            if not revs:
                # A missing page/revision will not appear on retry: fail fast with a clear cause.
                raise RuntimeError(
                    "no revision found at rvstart=2025-03-01 (missing page or no revision before the cutoff)"
                )
            wikitext = revs[0]["slots"]["main"]["*"]
            if wikitext:
                return wikitext
            last_err = RuntimeError("revision has empty wikitext")
            continue
        except RuntimeError as exc:
            raise RuntimeError(f"Failed fetching {api_url} title={title}: {exc}") from exc
        except Exception as exc:
            last_err = exc
    raise RuntimeError(f"Failed fetching {api_url} title={title}: {last_err}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Fetch official GSO Vietnam 63-province population, density, urban %, HDI & GRDP")
    parser.add_argument("--force", action="store_true", help="Re-fetch from Wikipedia API ignoring cache")
    args = parser.parse_args()

    if not BOUNDARIES_PATH.exists():
        raise FileNotFoundError(f"Missing {BOUNDARIES_PATH}; run 01_fetch_boundaries.py first.")

    boundaries = json.loads(BOUNDARIES_PATH.read_text(encoding="utf-8"))
    canonical_provinces = sorted({f["properties"]["province"] for f in boundaries["features"]})
    if len(canonical_provinces) != 63:
        raise RuntimeError(f"Expected 63 canonical provinces, got {len(canonical_provinces)}")

    if OUT_PATH.exists() and not args.force:
        cached = json.loads(OUT_PATH.read_text(encoding="utf-8"))
        provs = cached.get("provinces", {})
        if len(provs) == 63 and all(k in v for v in provs.values() for k in ("population", "area_km2", "grdp_billion_usd")):
            print(f"Using cached extended GSO stats for 63 provinces from {OUT_PATH}.")
            return

    wikitext_en = fetch_wikitext(EN_WIKIPEDIA_API, "Cities and provinces of Vietnam")
    parsed = parse_provinces_from_wikitext(wikitext_en, canonical_provinces)
    missing = [p for p in canonical_provinces if p not in parsed]
    if missing:
        raise RuntimeError(f"Missing {len(missing)} provinces in parsed GSO table: {missing}")

    time.sleep(1.0)
    wikitext_grdp = fetch_wikitext(VI_WIKIPEDIA_API, "Danh sách đơn vị hành chính Việt Nam theo GRDP")
    parsed_grdp = parse_grdp_from_wikitext(wikitext_grdp, canonical_provinces)
    missing_grdp = [p for p in canonical_provinces if p not in parsed_grdp]
    if missing_grdp:
        raise RuntimeError(f"Missing {len(missing_grdp)} provinces in parsed GRDP table: {missing_grdp}")

    for prov, entry in parsed.items():
        g = parsed_grdp[prov]
        entry["grdp_billion_vnd"] = g["grdp_billion_vnd"]
        entry["grdp_billion_usd"] = g["grdp_billion_usd"]
        entry["grdp_per_capita_usd"] = round((g["grdp_billion_usd"] * 1_000_000_000) / entry["population"])
        entry["grdp_per_capita_mvnd"] = round((g["grdp_billion_vnd"] * 1000.0) / entry["population"], 1)

    out_payload = {
        "source": "GSO Vietnam Statistical Yearbook & Census via Wikipedia (2025-02 revision, 63 provinces)",
        "count": len(parsed),
        "provinces": dict(sorted(parsed.items())),
    }
    OUT_PATH.write_text(
        json.dumps(out_payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    top5_pop = sorted(parsed.items(), key=lambda kv: -kv[1]["population"])[:5]
    top5_grdp_pc = sorted(parsed.items(), key=lambda kv: -kv[1]["grdp_per_capita_usd"])[:5]
    print(f"Saved extended GSO stats for {len(parsed)} provinces to {OUT_PATH}.")
    print("Top 5 population:", ", ".join(f"{k}: {v['population']:,}" for k, v in top5_pop))
    print("Top 5 GRDP/capita (USD):", ", ".join(f"{k}: ${v['grdp_per_capita_usd']:,}" for k, v in top5_grdp_pc))


if __name__ == "__main__":
    main()

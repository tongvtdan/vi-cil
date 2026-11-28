#!/usr/bin/env python3
"""Fetch official GSO provincial population, area, and density for all 63 Vietnam provinces."""

from __future__ import annotations

import argparse
import json
import re
import unicodedata
from pathlib import Path
from typing import Any

import requests

ROOT_DIR = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT_DIR / "pipeline" / "cache"
BOUNDARIES_PATH = CACHE_DIR / "vn_provinces.geojson"
OUT_PATH = CACHE_DIR / "gso_provinces.json"

WIKIPEDIA_API = "https://en.wikipedia.org/w/api.php"

PROVINCE_ALIASES: dict[str, str] = {
    "ba ria vung tau": "Bà Rịa - Vũng Tàu",
    "ba ria-vung tau": "Bà Rịa - Vũng Tàu",
    "ho chi minh": "TP. Hồ Chí Minh",
    "ho chi minh city": "TP. Hồ Chí Minh",
    "tp ho chi minh": "TP. Hồ Chí Minh",
    "thanh pho ho chi minh": "TP. Hồ Chí Minh",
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


def parse_number(text: str) -> float | None:
    cleaned = clean_wiki_cell(text)
    m = re.search(r"[\d][\d,.]*", cleaned)
    if not m:
        return None
    raw = m.group(0).replace(",", "")
    try:
        return float(raw)
    except ValueError:
        return None


def parse_provinces_from_wikitext(
    wikitext: str, canonical_provinces: list[str]
) -> dict[str, dict[str, Any]]:
    norm_to_canonical = {strip_accents(p): p for p in canonical_provinces}
    for alias, target in PROVINCE_ALIASES.items():
        if target in canonical_provinces:
            norm_to_canonical[alias] = target

    results: dict[str, dict[str, Any]] = {}

    rows = re.split(r"\n\|-+", wikitext)
    for row in rows:
        lines = [ln.strip() for ln in row.splitlines() if ln.strip()]
        cells: list[str] = []
        for ln in lines:
            if ln.startswith("!"):
                cells.extend(ln[1:].split("!!"))
            elif ln.startswith("|") and not ln.startswith("|}") and not ln.startswith("|+"):
                cells.extend(ln[1:].split("||"))
        if len(cells) < 4:
            continue

        matched_prov: str | None = None
        prov_idx = -1
        for idx, raw_cell in enumerate(cells[:3]):
            cleaned = clean_wiki_cell(raw_cell)
            cleaned_no_paren = re.sub(r"\([^)]*\)", "", cleaned).strip()
            cleaned_no_prefix = re.sub(
                r"^(tỉnh|thành phố|tp\.?)\s+", "", cleaned_no_paren, flags=re.IGNORECASE
            ).strip()
            cleaned_no_suffix = re.sub(
                r"\s+(province|city)$", "", cleaned_no_prefix, flags=re.IGNORECASE
            ).strip()
            for candidate in (cleaned, cleaned_no_paren, cleaned_no_prefix, cleaned_no_suffix):
                key = strip_accents(candidate)
                if key in norm_to_canonical:
                    matched_prov = norm_to_canonical[key]
                    prov_idx = idx
                    break
            if matched_prov:
                break

        if not matched_prov or matched_prov in results:
            continue

        nums: list[float] = []
        for raw_cell in cells[prov_idx + 1 :]:
            val = parse_number(raw_cell)
            if val is not None:
                nums.append(val)

        pop_val: int | None = None
        area_val: float | None = None
        density_val: float | None = None

        for i, n in enumerate(nums):
            if n >= 200_000 and pop_val is None:
                pop_val = int(round(n))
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
        if area_val and area_val > 0:
            density_val = round(pop_val / area_val, 1)

        if area_val and density_val:
            results[matched_prov] = {
                "population": pop_val,
                "area_km2": area_val,
                "density_km2": density_val,
            }

    return results


def main() -> None:
    parser = argparse.ArgumentParser(description="Fetch official GSO Vietnam 63-province population & density")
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
        if len(provs) == 63:
            print(f"Using cached GSO stats for 63 provinces from {OUT_PATH}.")
            return

    # Use pre-2025 revision containing the canonical 63-province GSO Statistical Yearbook table
    resp = requests.get(
        WIKIPEDIA_API,
        params={
            "action": "query",
            "titles": "Cities and provinces of Vietnam",
            "prop": "revisions",
            "rvstart": "2025-03-01T00:00:00Z",
            "rvlimit": 1,
            "rvprop": "timestamp|content",
            "rvslots": "main",
            "format": "json",
        },
        timeout=(10, 30),
        headers={"User-Agent": "vi-cil-gso-fetcher/1.0 (https://github.com/vi-cil)"},
    )
    resp.raise_for_status()
    payload = resp.json()
    pages = payload.get("query", {}).get("pages", {})
    page = next(iter(pages.values()), {})
    revs = page.get("revisions", [])
    wikitext = revs[0]["slots"]["main"]["*"] if revs else ""
    if not wikitext:
        raise RuntimeError("Empty wikitext returned from Wikipedia API")

    parsed = parse_provinces_from_wikitext(wikitext, canonical_provinces)
    missing = [p for p in canonical_provinces if p not in parsed]
    if missing:
        raise RuntimeError(f"Missing {len(missing)} provinces in parsed GSO table: {missing}")

    out_payload = {
        "source": "GSO Vietnam Statistical Yearbook via Wikipedia (2025-02 revision, 63 provinces)",
        "count": len(parsed),
        "provinces": dict(sorted(parsed.items())),
    }
    OUT_PATH.write_text(
        json.dumps(out_payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    top5 = sorted(parsed.items(), key=lambda kv: -kv[1]["density_km2"])[:5]
    print(f"Saved {len(parsed)} provinces to {OUT_PATH}.")
    print("Top 5 density (/km2):", ", ".join(f"{k}: {v['density_km2']}" for k, v in top5))


if __name__ == "__main__":
    main()

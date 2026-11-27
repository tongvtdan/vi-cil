#!/usr/bin/env python3
"""Fetch, normalize, and verify Vietnam provincial boundaries (including Hoàng Sa & Trường Sa)."""

from __future__ import annotations

import argparse
import json
import re
import unicodedata
from pathlib import Path
from typing import Any

import requests
from shapely.geometry import MultiPolygon, Point, Polygon, mapping, shape
from shapely.ops import unary_union
from shapely.validation import make_valid

ROOT_DIR = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT_DIR / "pipeline" / "cache"
RAW_CACHE_PATH = CACHE_DIR / "raw_boundaries.geojson"
OUT_PATH = CACHE_DIR / "vn_provinces.geojson"

PRIMARY_URLS = [
    "https://raw.githubusercontent.com/nguyenduy1133/Free-GIS-Data/main/Vietnam/Provinces_included_Paracel_SpratlyIslands.geojson",
    "https://raw.githubusercontent.com/nguyenduy1133/Free-GIS-Data/main/Provinces_included_Paracel_SpratlyIslands.geojson",
]
GITHUB_TREE_API = (
    "https://api.github.com/repos/nguyenduy1133/Free-GIS-Data/git/trees/main?recursive=1"
)
GADM_URL = "https://geodata.ucdavis.edu/gadm/gadm4.1/json/gadm41_VNM_1.json"
GEOBOUNDARIES_API = "https://www.geoboundaries.org/api/current/gbOpen/VNM/ADM1/"

PROVINCE_REGIONS: dict[str, str] = {
    # Đồng bằng sông Hồng (11)
    "Hà Nội": "Đồng bằng sông Hồng",
    "Hải Phòng": "Đồng bằng sông Hồng",
    "Quảng Ninh": "Đồng bằng sông Hồng",
    "Vĩnh Phúc": "Đồng bằng sông Hồng",
    "Bắc Ninh": "Đồng bằng sông Hồng",
    "Hải Dương": "Đồng bằng sông Hồng",
    "Hưng Yên": "Đồng bằng sông Hồng",
    "Thái Bình": "Đồng bằng sông Hồng",
    "Hà Nam": "Đồng bằng sông Hồng",
    "Nam Định": "Đồng bằng sông Hồng",
    "Ninh Bình": "Đồng bằng sông Hồng",
    # Trung du và miền núi phía Bắc (14)
    "Hà Giang": "Trung du và miền núi phía Bắc",
    "Cao Bằng": "Trung du và miền núi phía Bắc",
    "Bắc Kạn": "Trung du và miền núi phía Bắc",
    "Tuyên Quang": "Trung du và miền núi phía Bắc",
    "Lào Cai": "Trung du và miền núi phía Bắc",
    "Yên Bái": "Trung du và miền núi phía Bắc",
    "Thái Nguyên": "Trung du và miền núi phía Bắc",
    "Lạng Sơn": "Trung du và miền núi phía Bắc",
    "Bắc Giang": "Trung du và miền núi phía Bắc",
    "Phú Thọ": "Trung du và miền núi phía Bắc",
    "Điện Biên": "Trung du và miền núi phía Bắc",
    "Lai Châu": "Trung du và miền núi phía Bắc",
    "Sơn La": "Trung du và miền núi phía Bắc",
    "Hòa Bình": "Trung du và miền núi phía Bắc",
    # Bắc Trung Bộ và Duyên hải miền Trung (14)
    "Thanh Hóa": "Bắc Trung Bộ và Duyên hải miền Trung",
    "Nghệ An": "Bắc Trung Bộ và Duyên hải miền Trung",
    "Hà Tĩnh": "Bắc Trung Bộ và Duyên hải miền Trung",
    "Quảng Bình": "Bắc Trung Bộ và Duyên hải miền Trung",
    "Quảng Trị": "Bắc Trung Bộ và Duyên hải miền Trung",
    "Thừa Thiên Huế": "Bắc Trung Bộ và Duyên hải miền Trung",
    "Đà Nẵng": "Bắc Trung Bộ và Duyên hải miền Trung",
    "Quảng Nam": "Bắc Trung Bộ và Duyên hải miền Trung",
    "Quảng Ngãi": "Bắc Trung Bộ và Duyên hải miền Trung",
    "Bình Định": "Bắc Trung Bộ và Duyên hải miền Trung",
    "Phú Yên": "Bắc Trung Bộ và Duyên hải miền Trung",
    "Khánh Hòa": "Bắc Trung Bộ và Duyên hải miền Trung",
    "Ninh Thuận": "Bắc Trung Bộ và Duyên hải miền Trung",
    "Bình Thuận": "Bắc Trung Bộ và Duyên hải miền Trung",
    # Tây Nguyên (5)
    "Kon Tum": "Tây Nguyên",
    "Gia Lai": "Tây Nguyên",
    "Đắk Lắk": "Tây Nguyên",
    "Đắk Nông": "Tây Nguyên",
    "Lâm Đồng": "Tây Nguyên",
    # Đông Nam Bộ (6)
    "TP. Hồ Chí Minh": "Đông Nam Bộ",
    "Bình Phước": "Đông Nam Bộ",
    "Tây Ninh": "Đông Nam Bộ",
    "Bình Dương": "Đông Nam Bộ",
    "Đồng Nai": "Đông Nam Bộ",
    "Bà Rịa - Vũng Tàu": "Đông Nam Bộ",
    # Đồng bằng sông Cửu Long (13)
    "Long An": "Đồng bằng sông Cửu Long",
    "Tiền Giang": "Đồng bằng sông Cửu Long",
    "Bến Tre": "Đồng bằng sông Cửu Long",
    "Trà Vinh": "Đồng bằng sông Cửu Long",
    "Vĩnh Long": "Đồng bằng sông Cửu Long",
    "Đồng Tháp": "Đồng bằng sông Cửu Long",
    "An Giang": "Đồng bằng sông Cửu Long",
    "Kiên Giang": "Đồng bằng sông Cửu Long",
    "Cần Thơ": "Đồng bằng sông Cửu Long",
    "Hậu Giang": "Đồng bằng sông Cửu Long",
    "Sóc Trăng": "Đồng bằng sông Cửu Long",
    "Bạc Liêu": "Đồng bằng sông Cửu Long",
    "Cà Mau": "Đồng bằng sông Cửu Long",
}

HOANG_SA_COORDS: list[tuple[str, float, float]] = [
    ("Đảo Phú Lâm (Hoàng Sa)", 16.835, 112.338),
    ("Đảo Hoàng Sa", 16.535, 111.610),
    ("Đảo Quang Hòa (Hoàng Sa)", 16.453, 111.712),
    ("Đảo Tri Tôn (Hoàng Sa)", 15.783, 111.205),
    ("Đảo Linh Côn (Hoàng Sa)", 16.665, 112.732),
    ("Đảo Đá Bắc (Hoàng Sa)", 17.088, 111.500),
    ("Trung tâm Quần đảo Hoàng Sa", 16.500, 112.000),
]

TRUONG_SA_COORDS: list[tuple[str, float, float]] = [
    ("Đảo Trường Sa Lớn", 8.645, 111.920),
    ("Đảo Song Tử Tây (Trường Sa)", 11.430, 114.331),
    ("Đảo Nam Yết (Trường Sa)", 10.180, 114.365),
    ("Đảo Sinh Tồn (Trường Sa)", 9.885, 114.328),
    ("Đảo Sơn Ca (Trường Sa)", 10.376, 114.477),
    ("Đảo Phan Vinh (Trường Sa)", 8.975, 113.698),
    ("Đảo An Bang (Trường Sa)", 7.890, 112.905),
    ("Đảo Đá Lát (Trường Sa)", 8.667, 111.667),
    ("Trung tâm Quần đảo Trường Sa", 10.000, 114.500),
]

MAJOR_ISLANDS_CHECK: list[tuple[str, float, float]] = [
    ("Phú Quốc", 10.22, 103.96),
    ("Côn Đảo", 8.68, 106.60),
    ("Cát Bà", 20.73, 107.04),
    ("Lý Sơn", 15.38, 109.12),
]


def strip_accents(text: str) -> str:
    text = text.replace("đ", "d").replace("Đ", "D")
    nfkd = unicodedata.normalize("NFKD", text)
    ascii_text = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    ascii_text = ascii_text.lower()
    ascii_text = re.sub(r"^(tinh|thanh pho|tp\.?)\s+", "", ascii_text).strip()
    ascii_text = re.sub(r"\s+(city|province)$", "", ascii_text).strip()
    ascii_text = re.sub(r"[^a-z0-9]+", " ", ascii_text).strip()
    return ascii_text


def build_alias_map() -> dict[str, str]:
    aliases: dict[str, str] = {}
    for canonical in PROVINCE_REGIONS:
        aliases[strip_accents(canonical)] = canonical
        aliases[strip_accents(canonical).replace(" ", "")] = canonical

    extra = {
        "ho chi minh": "TP. Hồ Chí Minh",
        "ho chi minh city": "TP. Hồ Chí Minh",
        "thanh pho ho chi minh": "TP. Hồ Chí Minh",
        "tphcm": "TP. Hồ Chí Minh",
        "tp hcm": "TP. Hồ Chí Minh",
        "sai gon": "TP. Hồ Chí Minh",
        "ha noi": "Hà Nội",
        "hanoi": "Hà Nội",
        "hai phong": "Hải Phòng",
        "haiphong": "Hải Phòng",
        "da nang": "Đà Nẵng",
        "danang": "Đà Nẵng",
        "can tho": "Cần Thơ",
        "cantho": "Cần Thơ",
        "thua thien hue": "Thừa Thiên Huế",
        "hue": "Thừa Thiên Huế",
        "ba ria vung tau": "Bà Rịa - Vũng Tàu",
        "bariavungtau": "Bà Rịa - Vũng Tàu",
        "dak lak": "Đắk Lắk",
        "dac lac": "Đắk Lắk",
        "daklak": "Đắk Lắk",
        "dak nong": "Đắk Nông",
        "dac nong": "Đắk Nông",
        "daknong": "Đắk Nông",
        "bac kan": "Bắc Kạn",
        "bac can": "Bắc Kạn",
        "backan": "Bắc Kạn",
        "khanh hoa": "Khánh Hòa",
        "khanhhoa": "Khánh Hòa",
        "hoa binh": "Hòa Bình",
        "hoabinh": "Hòa Bình",
        "thanh hoa": "Thanh Hóa",
        "thanhhoa": "Thanh Hóa",
        "quang ngai": "Quảng Ngãi",
        "quangngai": "Quảng Ngãi",
        "kien giang": "Kiên Giang",
        "kiengiang": "Kiên Giang",
        "quang ninh": "Quảng Ninh",
        "quangninh": "Quảng Ninh",
        "ha tay": "Hà Nội",
    }
    aliases.update(extra)
    return aliases


ALIAS_MAP = build_alias_map()


def extract_raw_name(props: dict[str, Any]) -> str:
    candidate_keys = [
        "ten_tinh",
        "Ten_Tinh",
        "TEN_TINH",
        "province",
        "Province",
        "NAME_1",
        "shapeName",
        "Name",
        "name",
        "VARNAME_1",
        "NL_NAME_1",
    ]
    for key in candidate_keys:
        val = props.get(key)
        if isinstance(val, str) and val.strip():
            return val.strip()
    return ""


def normalize_province(raw_name: str, props: dict[str, Any] | None = None) -> tuple[str | None, str | None]:
    note_text = ""
    if props:
        for k in ("Note", "note", "NOTE", "archipelago"):
            val = props.get(k)
            if isinstance(val, str) and val.strip():
                note_text += " " + val.strip()

    note_norm = strip_accents(note_text) if note_text else ""
    if "hoang sa" in note_norm or "paracel" in note_norm:
        return "Đà Nẵng", "Quần đảo Hoàng Sa"
    if "truong sa" in note_norm or "spratly" in note_norm:
        return "Khánh Hòa", "Quần đảo Trường Sa"

    norm = strip_accents(raw_name)
    if norm in ALIAS_MAP:
        return ALIAS_MAP[norm], None
    compact = norm.replace(" ", "")
    if compact in ALIAS_MAP:
        return ALIAS_MAP[compact], None

    if "hoang sa" in norm or "paracel" in norm:
        return "Đà Nẵng", "Quần đảo Hoàng Sa"
    if "truong sa" in norm or "spratly" in norm:
        return "Khánh Hòa", "Quần đảo Trường Sa"
    return None, None


def clean_geometry(geom_dict: dict[str, Any]):
    geom = shape(geom_dict)
    if not geom.is_valid:
        geom = make_valid(geom)
    if geom.geom_type == "GeometryCollection":
        polys = [g for g in geom.geoms if g.geom_type in ("Polygon", "MultiPolygon")]
        if not polys:
            return None
        geom = unary_union(polys)
    if geom.geom_type not in ("Polygon", "MultiPolygon") or geom.is_empty:
        return None
    return geom


def download_json(url: str, timeout: int = 60) -> dict[str, Any]:
    resp = requests.get(
        url,
        timeout=timeout,
        headers={"User-Agent": "vi-cil-data-pipeline/1.0"},
    )
    resp.raise_for_status()
    return resp.json()


def fetch_raw_geojson() -> tuple[dict[str, Any], str]:
    errors: list[str] = []

    for url in PRIMARY_URLS:
        try:
            data = download_json(url)
            if isinstance(data, dict) and data.get("features"):
                return data, url
        except Exception as exc:
            errors.append(f"{url}: {exc}")

    # Query GitHub tree for exact filename in nguyenduy1133/Free-GIS-Data
    try:
        tree = download_json(GITHUB_TREE_API, timeout=30)
        candidates: list[str] = []
        for item in tree.get("tree", []):
            path = item.get("path", "")
            lower = path.lower()
            if lower.endswith(".geojson") and (
                "paracel" in lower
                or "spratly" in lower
                or "provinces" in lower
                or "dia_phan_tinh" in lower
                or "tinh" in lower
            ):
                candidates.append(path)
        candidates.sort(
            key=lambda p: (
                0 if "paracel" in p.lower() or "spratly" in p.lower() else 1,
                1 if "combine" in p.lower() else 0,
                len(p),
            )
        )
        for path in candidates[:5]:
            raw_url = f"https://raw.githubusercontent.com/nguyenduy1133/Free-GIS-Data/main/{path}"
            try:
                data = download_json(raw_url)
                if isinstance(data, dict) and data.get("features"):
                    return data, raw_url
            except Exception as exc:
                errors.append(f"{raw_url}: {exc}")
    except Exception as exc:
        errors.append(f"GitHub tree API: {exc}")

    # Fallback 1: GADM v4.1
    try:
        data = download_json(GADM_URL, timeout=90)
        if isinstance(data, dict) and data.get("features"):
            return data, GADM_URL
    except Exception as exc:
        errors.append(f"GADM: {exc}")

    # Fallback 2: geoBoundaries
    try:
        meta = download_json(GEOBOUNDARIES_API, timeout=30)
        gj_url = meta.get("gjDownloadURL") or meta.get("simplifiedGeometryGeoJSON")
        if gj_url:
            data = download_json(gj_url, timeout=90)
            if isinstance(data, dict) and data.get("features"):
                return data, gj_url
    except Exception as exc:
        errors.append(f"geoBoundaries: {exc}")

    raise RuntimeError("Failed to download Vietnam boundaries:\n" + "\n".join(errors))


def make_archipelago_geometry(coords: list[tuple[str, float, float]], radius_deg: float = 0.055) -> MultiPolygon:
    """Create valid polygon buffers around real island coordinates so H3 res-6 tiling captures them."""
    polys: list[Polygon] = []
    for _, lat, lon in coords:
        circle = Point(lon, lat).buffer(radius_deg, resolution=16)
        if isinstance(circle, Polygon):
            polys.append(circle)
    merged = unary_union(polys)
    if merged.geom_type == "Polygon":
        return MultiPolygon([merged])
    return merged


def bbox_has_coverage(geoms: list[Any], min_lon: float, min_lat: float, max_lon: float, max_lat: float) -> bool:
    from shapely.geometry import box

    region_box = box(min_lon, min_lat, max_lon, max_lat)
    total_area = 0.0
    for g in geoms:
        if g.intersects(region_box):
            total_area += g.intersection(region_box).area
    return total_area >= 0.005


def main() -> None:
    parser = argparse.ArgumentParser(description="Fetch & normalize Vietnam provincial GeoJSON")
    parser.add_argument("--force", action="store_true", help="Re-download raw boundaries ignoring cache")
    args = parser.parse_args()

    CACHE_DIR.mkdir(parents=True, exist_ok=True)

    if RAW_CACHE_PATH.exists() and not args.force:
        print(f"Using cached raw boundaries: {RAW_CACHE_PATH}")
        raw_data = json.loads(RAW_CACHE_PATH.read_text(encoding="utf-8"))
        source_used = "cache"
    else:
        print("Downloading Vietnam provincial boundaries...")
        raw_data, source_used = fetch_raw_geojson()
        RAW_CACHE_PATH.write_text(json.dumps(raw_data, ensure_ascii=False), encoding="utf-8")
        print(f"Downloaded from: {source_used}")

    province_geoms: dict[str, list[Any]] = {}
    archipelago_geoms: dict[str, list[Any]] = {
        "Quần đảo Hoàng Sa": [],
        "Quần đảo Trường Sa": [],
    }
    unmapped_names: list[str] = []

    for feat in raw_data.get("features", []):
        props = feat.get("properties") or {}
        raw_name = extract_raw_name(props)
        geom_raw = feat.get("geometry")
        if not geom_raw:
            continue
        geom = clean_geometry(geom_raw)
        if geom is None:
            continue

        canonical, explicit_arch = normalize_province(raw_name, props)
        if canonical is None:
            unmapped_names.append(raw_name or "<empty>")
            continue

        if explicit_arch:
            archipelago_geoms[explicit_arch].append(geom)
        else:
            province_geoms.setdefault(canonical, []).append(geom)

    if unmapped_names:
        print(f"Warning: unmapped raw feature names: {unmapped_names}")

    # Build normalized mainland/island province features
    features: list[dict[str, Any]] = []
    all_geoms: list[Any] = []

    for province in sorted(PROVINCE_REGIONS):
        geoms = province_geoms.get(province, [])
        if not geoms:
            raise RuntimeError(f"Missing boundary geometry for province: {province}")
        merged = unary_union(geoms)
        if not merged.is_valid:
            merged = make_valid(merged)
        all_geoms.append(merged)
        features.append(
            {
                "type": "Feature",
                "properties": {
                    "province": province,
                    "region": PROVINCE_REGIONS[province],
                    "is_archipelago": False,
                    "archipelago": None,
                },
                "geometry": mapping(merged),
            }
        )

    # Verify or patch Hoàng Sa & Trường Sa coverage
    hoang_sa_existing = archipelago_geoms["Quần đảo Hoàng Sa"]
    if not hoang_sa_existing and not bbox_has_coverage(all_geoms, 111.0, 15.5, 113.0, 17.3):
        hoang_sa_geom = make_archipelago_geometry(HOANG_SA_COORDS, radius_deg=0.055)
        hs_status = "PATCHED (added explicit island polygons)"
    else:
        combined = hoang_sa_existing if hoang_sa_existing else []
        hs_geom_base = unary_union(combined) if combined else None
        fallback_geom = make_archipelago_geometry(HOANG_SA_COORDS, radius_deg=0.055)
        if hs_geom_base is None or hs_geom_base.area < 0.005:
            hoang_sa_geom = unary_union([g for g in [hs_geom_base, fallback_geom] if g is not None])
            hs_status = "AUGMENTED (ensured H3 res-6 polygon area)"
        else:
            hoang_sa_geom = hs_geom_base
            hs_status = "PRESENT IN SOURCE"

    truong_sa_existing = archipelago_geoms["Quần đảo Trường Sa"]
    if not truong_sa_existing and not bbox_has_coverage(all_geoms, 111.5, 7.5, 116.5, 11.8):
        truong_sa_geom = make_archipelago_geometry(TRUONG_SA_COORDS, radius_deg=0.055)
        ts_status = "PATCHED (added explicit island polygons)"
    else:
        combined = truong_sa_existing if truong_sa_existing else []
        ts_geom_base = unary_union(combined) if combined else None
        fallback_geom = make_archipelago_geometry(TRUONG_SA_COORDS, radius_deg=0.055)
        if ts_geom_base is None or ts_geom_base.area < 0.005:
            truong_sa_geom = unary_union([g for g in [ts_geom_base, fallback_geom] if g is not None])
            ts_status = "AUGMENTED (ensured H3 res-6 polygon area)"
        else:
            truong_sa_geom = ts_geom_base
            ts_status = "PRESENT IN SOURCE"

    features.append(
        {
            "type": "Feature",
            "properties": {
                "province": "Đà Nẵng",
                "region": "Bắc Trung Bộ và Duyên hải miền Trung",
                "is_archipelago": True,
                "archipelago": "Quần đảo Hoàng Sa",
            },
            "geometry": mapping(hoang_sa_geom),
        }
    )
    features.append(
        {
            "type": "Feature",
            "properties": {
                "province": "Khánh Hòa",
                "region": "Bắc Trung Bộ và Duyên hải miền Trung",
                "is_archipelago": True,
                "archipelago": "Quần đảo Trường Sa",
            },
            "geometry": mapping(truong_sa_geom),
        }
    )

    output = {
        "type": "FeatureCollection",
        "metadata": {
            "source": source_used,
            "provinces_count": len(PROVINCE_REGIONS),
            "hoang_sa_status": hs_status,
            "truong_sa_status": ts_status,
        },
        "features": features,
    }
    OUT_PATH.write_text(json.dumps(output, ensure_ascii=False), encoding="utf-8")

    # Verify major offshore islands presence
    island_checks: list[str] = []
    for island_name, lat, lon in MAJOR_ISLANDS_CHECK:
        pt = Point(lon, lat)
        found = any(g.buffer(0.03).contains(pt) for g in all_geoms)
        island_checks.append(f"{island_name}: {'OK' if found else 'MISSING'}")

    region_counts: dict[str, int] = {}
    for region in PROVINCE_REGIONS.values():
        region_counts[region] = region_counts.get(region, 0) + 1

    size_mb = OUT_PATH.stat().st_size / (1024 * 1024)
    print("\n=== Vietnam Boundaries Summary ===")
    print(f"Source           : {source_used}")
    print(f"Unique provinces : {len(PROVINCE_REGIONS)}")
    print(f"Total features   : {len(features)} (63 provinces + 2 archipelagos)")
    print(f"Regions          : {region_counts}")
    print(f"Hoàng Sa         : {hs_status}")
    print(f"Trường Sa        : {ts_status}")
    print(f"Major islands    : {', '.join(island_checks)}")
    print(f"Output saved     : {OUT_PATH} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()

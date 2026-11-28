#!/usr/bin/env python3
"""Build H3 resolution-6 hex grid and province summaries from cached Vietnam boundaries & real OSM data."""

from __future__ import annotations

import csv
import json
import math
import re
from collections import defaultdict
from pathlib import Path
from typing import Any

import h3
import numpy as np
from shapely.geometry import LineString, Point, Polygon, mapping, shape
from shapely.ops import linemerge, unary_union
from shapely.strtree import STRtree

ROOT_DIR = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT_DIR / "pipeline" / "cache"
RAW_DATA_DIR = ROOT_DIR / "pipeline" / "raw_data"
OUT_DIR = ROOT_DIR / "web" / "public" / "data"
HEX_GRID_OUT = OUT_DIR / "vn_hex_grid.json"
PROVINCE_SUMMARY_OUT = OUT_DIR / "provinces_summary.json"
BORDERS_OUT = OUT_DIR / "vn_provinces_borders.geojson"
INFRA_PATHS_OUT = OUT_DIR / "vn_infra_paths.json"
ELEVATIONS_CACHE = CACHE_DIR / "hex_elevations.json"
GSO_CACHE = CACHE_DIR / "gso_provinces.json"
GSO_CSV_OVERRIDE = RAW_DATA_DIR / "gso_provinces.csv"

H3_RESOLUTION = 6

DELTA_PROVINCES = {
    "Hà Nội",
    "Hải Phòng",
    "Vĩnh Phúc",
    "Bắc Ninh",
    "Hải Dương",
    "Hưng Yên",
    "Thái Bình",
    "Hà Nam",
    "Nam Định",
    "Ninh Bình",
    "Long An",
    "Tiền Giang",
    "Bến Tre",
    "Trà Vinh",
    "Vĩnh Long",
    "Đồng Tháp",
    "An Giang",
    "Kiên Giang",
    "Cần Thơ",
    "Hậu Giang",
    "Sóc Trăng",
    "Bạc Liêu",
    "Cà Mau",
}

COASTAL_PROVINCES = {
    "Quảng Ninh",
    "Hải Phòng",
    "Thái Bình",
    "Nam Định",
    "Ninh Bình",
    "Thanh Hóa",
    "Nghệ An",
    "Hà Tĩnh",
    "Quảng Bình",
    "Quảng Trị",
    "Thừa Thiên Huế",
    "Đà Nẵng",
    "Quảng Nam",
    "Quảng Ngãi",
    "Bình Định",
    "Phú Yên",
    "Khánh Hòa",
    "Ninh Thuận",
    "Bình Thuận",
    "Bà Rịa - Vũng Tàu",
    "TP. Hồ Chí Minh",
    "Tiền Giang",
    "Bến Tre",
    "Trà Vinh",
    "Sóc Trăng",
    "Bạc Liêu",
    "Cà Mau",
    "Kiên Giang",
}

CENTRALLY_GOVERNED = {
    "Hà Nội": 1.45,
    "TP. Hồ Chí Minh": 1.60,
    "Hải Phòng": 1.25,
    "Đà Nẵng": 1.25,
    "Cần Thơ": 1.20,
}

RURAL_POP_BASE: dict[str, float] = {
    "Đồng bằng sông Hồng": 5.5,
    "Đông Nam Bộ": 4.5,
    "Đồng bằng sông Cửu Long": 4.0,
    "Bắc Trung Bộ và Duyên hải miền Trung": 2.5,
    "Tây Nguyên": 1.8,
    "Trung du và miền núi phía Bắc": 1.5,
}

FOOD_REGION_BASE: dict[str, float] = {
    "Đồng bằng sông Cửu Long": 86.0,
    "Đồng bằng sông Hồng": 78.0,
    "Tây Nguyên": 68.0,
    "Đông Nam Bộ": 60.0,
    "Bắc Trung Bộ và Duyên hải miền Trung": 54.0,
    "Trung du và miền núi phía Bắc": 42.0,
}

REGION_BASE_ELEV: dict[str, int] = {
    "Đồng bằng sông Cửu Long": 4,
    "Đồng bằng sông Hồng": 8,
    "Đông Nam Bộ": 28,
    "Bắc Trung Bộ và Duyên hải miền Trung": 45,
    "Tây Nguyên": 620,
    "Trung du và miền núi phía Bắc": 420,
}

ANCHOR_POINTS: list[tuple[str, str, str | None, float, float]] = [
    # Major islands
    ("Kiên Giang", "Đồng bằng sông Cửu Long", None, 10.220, 103.960),  # Phú Quốc
    ("Bà Rịa - Vũng Tàu", "Đông Nam Bộ", None, 8.680, 106.600),  # Côn Đảo
    ("Hải Phòng", "Đồng bằng sông Hồng", None, 20.730, 107.040),  # Cát Bà
    ("Quảng Ngãi", "Bắc Trung Bộ và Duyên hải miền Trung", None, 15.380, 109.120),  # Lý Sơn
    # Hoàng Sa (Đà Nẵng)
    ("Đà Nẵng", "Bắc Trung Bộ và Duyên hải miền Trung", "Quần đảo Hoàng Sa", 16.835, 112.338),
    ("Đà Nẵng", "Bắc Trung Bộ và Duyên hải miền Trung", "Quần đảo Hoàng Sa", 16.535, 111.610),
    ("Đà Nẵng", "Bắc Trung Bộ và Duyên hải miền Trung", "Quần đảo Hoàng Sa", 16.500, 112.000),
    ("Đà Nẵng", "Bắc Trung Bộ và Duyên hải miền Trung", "Quần đảo Hoàng Sa", 15.783, 111.205),
    ("Đà Nẵng", "Bắc Trung Bộ và Duyên hải miền Trung", "Quần đảo Hoàng Sa", 16.665, 112.732),
    # Trường Sa (Khánh Hòa)
    ("Khánh Hòa", "Bắc Trung Bộ và Duyên hải miền Trung", "Quần đảo Trường Sa", 8.645, 111.920),
    ("Khánh Hòa", "Bắc Trung Bộ và Duyên hải miền Trung", "Quần đảo Trường Sa", 11.430, 114.331),
    ("Khánh Hòa", "Bắc Trung Bộ và Duyên hải miền Trung", "Quần đảo Trường Sa", 10.180, 114.365),
    ("Khánh Hòa", "Bắc Trung Bộ và Duyên hải miền Trung", "Quần đảo Trường Sa", 9.885, 114.328),
    ("Khánh Hòa", "Bắc Trung Bộ và Duyên hải miền Trung", "Quần đảo Trường Sa", 10.376, 114.477),
    ("Khánh Hòa", "Bắc Trung Bộ và Duyên hải miền Trung", "Quần đảo Trường Sa", 10.000, 114.500),
]


def round_coords(obj: Any, digits: int = 3) -> Any:
    if isinstance(obj, (tuple, list)):
        if obj and isinstance(obj[0], (int, float)):
            return [round(float(x), digits) for x in obj]
        return [round_coords(item, digits) for item in obj]
    return obj


def export_simplified_borders(boundaries: dict[str, Any]) -> None:
    """Export lightweight simplified province borders GeoJSON for Deck.gl overlay."""
    out_features: list[dict[str, Any]] = []
    for feat in boundaries.get("features", []):
        props = feat.get("properties") or {}
        is_arch = bool(props.get("is_archipelago"))
        geom = shape(feat["geometry"])
        tol = 0.005 if is_arch else 0.012
        simplified = geom.simplify(tol, preserve_topology=True)
        if simplified.is_empty:
            continue
        geom_dict = mapping(simplified)
        geom_dict["coordinates"] = round_coords(geom_dict["coordinates"], 3)
        out_features.append(
            {
                "type": "Feature",
                "properties": {
                    "province": props.get("province"),
                    "region": props.get("region"),
                    "is_archipelago": is_arch,
                    "archipelago": props.get("archipelago"),
                },
                "geometry": geom_dict,
            }
        )

    fc = {"type": "FeatureCollection", "features": out_features}
    BORDERS_OUT.write_text(
        json.dumps(fc, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    borders_kb = BORDERS_OUT.stat().st_size / 1024.0
    print(f"Saved {BORDERS_OUT} ({len(out_features)} features, {borders_kb:.1f} KB)")


def _simplify_osm_lines(
    elements: list[dict[str, Any]], tol: float = 0.005, min_len: float = 0.015
) -> list[list[list[float]]]:
    lines: list[LineString] = []
    for el in elements:
        geom_pts = el.get("geometry")
        if isinstance(geom_pts, list) and len(geom_pts) >= 2:
            coords = [(round(float(p["lon"]), 4), round(float(p["lat"]), 4)) for p in geom_pts]
            if len(coords) >= 2:
                lines.append(LineString(coords))
    if not lines:
        return []
    merged = linemerge(unary_union(lines))
    geoms = list(merged.geoms) if hasattr(merged, "geoms") else [merged]
    out: list[list[list[float]]] = []
    for g in geoms:
        if g.length < min_len:
            continue
        simplified = g.simplify(tol, preserve_topology=False)
        pts = [[round(float(x), 3), round(float(y), 3)] for x, y in simplified.coords]
        if len(pts) >= 2:
            out.append(pts)
    return out


def export_infra_paths(osm: dict[str, list[dict[str, Any]]]) -> None:
    """Export simplified real OSM expressway & railway polylines for the frontend."""
    highways = _simplify_osm_lines(osm.get("motorways", []), tol=0.005, min_len=0.015)
    railways = _simplify_osm_lines(osm.get("railways", []), tol=0.005, min_len=0.015)
    payload = {"highways": highways, "railways": railways}
    INFRA_PATHS_OUT.write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    kb = INFRA_PATHS_OUT.stat().st_size / 1024.0
    print(f"Saved {INFRA_PATHS_OUT} ({len(highways)} highways, {len(railways)} railways, {kb:.1f} KB)")


def load_cached_elevations() -> dict[str, int]:
    if not ELEVATIONS_CACHE.exists():
        return {}
    try:
        payload = json.loads(ELEVATIONS_CACHE.read_text(encoding="utf-8"))
        raw = payload.get("elevations", {})
        return {
            str(k): max(0, int(round(float(v))))
            for k, v in raw.items()
            if isinstance(v, (int, float))
        }
    except Exception:
        return {}


def load_gso_density() -> dict[str, float]:
    density: dict[str, float] = {}
    if GSO_CACHE.exists():
        try:
            payload = json.loads(GSO_CACHE.read_text(encoding="utf-8"))
            for prov, info in (payload.get("provinces") or {}).items():
                val = info.get("density_km2")
                if isinstance(val, (int, float)) and val > 0:
                    density[str(prov)] = float(val)
        except Exception:
            pass
    if GSO_CSV_OVERRIDE.exists():
        try:
            with GSO_CSV_OVERRIDE.open("r", encoding="utf-8") as fh:
                for row in csv.DictReader(fh):
                    prov = (row.get("province") or "").strip()
                    raw_d = row.get("density_km2")
                    if prov and raw_d:
                        density[prov] = float(raw_d)
        except Exception:
            pass
    return density


def load_json(path: Path) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def get_el_coords(el: dict[str, Any]) -> tuple[float, float] | None:
    if "lat" in el and "lon" in el:
        return float(el["lat"]), float(el["lon"])
    center = el.get("center")
    if isinstance(center, dict) and "lat" in center and "lon" in center:
        return float(center["lat"]), float(center["lon"])
    geom = el.get("geometry")
    if isinstance(geom, list) and geom:
        mid = geom[len(geom) // 2]
        if "lat" in mid and "lon" in mid:
            return float(mid["lat"]), float(mid["lon"])
    return None


def get_name(tags: dict[str, Any]) -> str | None:
    import unicodedata

    for key in ("name:vi", "name", "official_name", "short_name"):
        val = tags.get(key)
        if isinstance(val, str) and val.strip():
            return unicodedata.normalize("NFC", val.strip())
    return None


def parse_population(raw: Any) -> int | None:
    if raw is None:
        return None
    cleaned = re.sub(r"[^\d]", "", str(raw))
    if not cleaned:
        return None
    val = int(cleaned)
    return val if 100 <= val <= 20_000_000 else None


def parse_power_mw(tags: dict[str, Any]) -> float | None:
    raw = tags.get("plant:output:electricity") or tags.get("generator:output:electricity")
    if not isinstance(raw, str):
        return None
    m = re.search(r"([\d.,]+)\s*(gw|mw|kw)?", raw.lower())
    if not m:
        return None
    try:
        num = float(m.group(1).replace(",", ""))
    except ValueError:
        return None
    unit = m.group(2) or "mw"
    if unit == "gw":
        num *= 1000.0
    elif unit == "kw":
        num /= 1000.0
    return num if num > 0 else None


def diffuse_point(
    scores: dict[str, float],
    valid_cells: set[str],
    origin_cell: str,
    weight: float,
    k: int,
    sigma: float,
) -> None:
    if weight <= 0:
        return
    for dist in range(k + 1):
        decay = math.exp(-dist / sigma)
        contrib = weight * decay
        for cell in h3.grid_ring(origin_cell, dist):
            if cell in valid_cells:
                scores[cell] += contrib


def normalize_log_scores(
    raw_map: dict[str, float],
    valid_cells: list[str],
    baseline_map: dict[str, float] | None = None,
    percentile: float = 99.3,
) -> dict[str, int]:
    combined: dict[str, float] = {}
    vals: list[float] = []
    for cell in valid_cells:
        val = raw_map.get(cell, 0.0)
        if baseline_map is not None:
            val += baseline_map.get(cell, 0.0)
        v_log = math.log1p(max(0.0, val))
        combined[cell] = v_log
        if v_log > 0:
            vals.append(v_log)

    if not vals:
        return {c: 0 for c in valid_cells}

    cap = float(np.percentile(vals, percentile))
    if cap <= 0:
        cap = max(vals) or 1.0

    out: dict[str, int] = {}
    for cell in valid_cells:
        scaled = round(min(100.0, max(0.0, (combined[cell] / cap) * 100.0)))
        out[cell] = int(scaled)
    return out


def build_grid_cells(boundaries: dict[str, Any]) -> dict[str, dict[str, Any]]:
    """Tile all 63 provinces + Hoàng Sa & Trường Sa into unique H3 resolution-6 cells."""
    features = boundaries["features"]
    geom_records: list[dict[str, Any]] = []
    cell_candidates: dict[str, list[int]] = defaultdict(list)

    for idx, feat in enumerate(features):
        props = feat["properties"]
        geom = shape(feat["geometry"])
        is_arch = bool(props.get("is_archipelago"))

        try:
            cells = set(h3.geo_to_cells(feat["geometry"], H3_RESOLUTION))
        except Exception:
            cells = set()

        # Ensure every distinct island polygon gets at least one H3 cell
        polys = list(geom.geoms) if geom.geom_type == "MultiPolygon" else [geom]
        for poly in polys:
            if not isinstance(poly, Polygon) or poly.is_empty:
                continue
            if is_arch or poly.area >= 0.00005:
                rep = poly.representative_point()
                rep_cell = h3.latlng_to_cell(rep.y, rep.x, H3_RESOLUTION)
                if rep_cell not in cells:
                    cells.add(rep_cell)

        geom_records.append(
            {
                "idx": idx,
                "province": props["province"],
                "region": props["region"],
                "is_archipelago": is_arch,
                "archipelago": props.get("archipelago"),
                "geom": geom,
            }
        )
        for c in cells:
            cell_candidates[c].append(idx)

    # Guarantee key offshore island & archipelago anchor cells exist
    anchor_meta: dict[str, dict[str, Any]] = {}
    for province, region, arch, lat, lon in ANCHOR_POINTS:
        c = h3.latlng_to_cell(lat, lon, H3_RESOLUTION)
        if c not in cell_candidates or arch is not None:
            anchor_meta[c] = {
                "province": province,
                "region": region,
                "is_archipelago": arch is not None,
                "archipelago": arch,
            }

    grid_cells: dict[str, dict[str, Any]] = {}
    for cell, cand_idxs in cell_candidates.items():
        if cell in anchor_meta:
            grid_cells[cell] = dict(anchor_meta[cell])
            continue

        lat, lng = h3.cell_to_latlng(cell)
        pt = Point(lng, lat)

        # Prefer archipelago record first if applicable, otherwise exact containment, then nearest
        chosen = None
        for idx in cand_idxs:
            rec = geom_records[idx]
            if rec["is_archipelago"]:
                chosen = rec
                break

        if chosen is None:
            for idx in cand_idxs:
                rec = geom_records[idx]
                if rec["geom"].contains(pt):
                    chosen = rec
                    break

        if chosen is None:
            chosen = min(
                (geom_records[idx] for idx in cand_idxs),
                key=lambda r: r["geom"].distance(pt),
            )

        grid_cells[cell] = {
            "province": chosen["province"],
            "region": chosen["region"],
            "is_archipelago": chosen["is_archipelago"],
            "archipelago": chosen["archipelago"],
        }

    for cell, meta in anchor_meta.items():
        if cell not in grid_cells:
            grid_cells[cell] = dict(meta)

    # Compute coastal flag (land hex in a coastal province that borders ocean/non-grid)
    valid_set = set(grid_cells.keys())
    for cell, meta in grid_cells.items():
        lat, lng = h3.cell_to_latlng(cell)
        meta["lat"] = lat
        meta["lng"] = lng
        if meta["is_archipelago"]:
            meta["is_coastal"] = True
        elif meta["province"] in COASTAL_PROVINCES:
            neighbors = h3.grid_ring(cell, 1)
            meta["is_coastal"] = any(n not in valid_set for n in neighbors)
        else:
            meta["is_coastal"] = False

    # Spatial index fallback for OSM points near borders/coasts
    return grid_cells


def map_cell_or_nearest(
    lat: float,
    lng: float,
    valid_set: set[str],
    max_ring: int = 2,
) -> str | None:
    cell = h3.latlng_to_cell(lat, lng, H3_RESOLUTION)
    if cell in valid_set:
        return cell
    for d in range(1, max_ring + 1):
        for nb in h3.grid_ring(cell, d):
            if nb in valid_set:
                return nb
    return None


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    boundaries = load_json(CACHE_DIR / "vn_provinces.geojson")
    grid_cells = build_grid_cells(boundaries)
    valid_cells = sorted(grid_cells.keys())
    valid_set = set(valid_cells)
    print(f"Built {len(valid_cells)} unique H3 resolution-{H3_RESOLUTION} cells.")

    # Load all 8 cached OSM categories
    osm: dict[str, list[dict[str, Any]]] = {}
    for cat in (
        "places",
        "industrial",
        "airports",
        "ports",
        "motorways",
        "railways",
        "power_plants",
        "border_gates",
    ):
        osm[cat] = load_json(CACHE_DIR / f"osm_{cat}.json").get("elements", [])

    # Accumulators
    raw_pop: dict[str, float] = defaultdict(float)
    raw_prod: dict[str, float] = defaultdict(float)
    raw_energy: dict[str, float] = defaultdict(float)
    raw_trade: dict[str, float] = defaultdict(float)
    local_urban_density: dict[str, float] = defaultdict(float)

    # Track notable named features per cell: (priority, score, name)
    cell_features: dict[str, list[tuple[int, float, str]]] = defaultdict(list)

    # 1. Places -> pop + city features
    for el in osm["places"]:
        coords = get_el_coords(el)
        if not coords:
            continue
        cell = map_cell_or_nearest(coords[0], coords[1], valid_set, max_ring=1)
        if not cell:
            continue
        tags = el.get("tags") or {}
        place_type = tags.get("place", "town")
        pop_val = parse_population(tags.get("population"))
        base = 12.0 if place_type == "city" else 1.8
        if pop_val:
            base = max(base, 4.0 * math.log1p(pop_val / 10000.0) ** 1.35)
        prov = grid_cells[cell]["province"]
        base *= CENTRALLY_GOVERNED.get(prov, 1.0)
        diffuse_point(raw_pop, valid_set, cell, base, k=2, sigma=1.15)
        diffuse_point(local_urban_density, valid_set, cell, base, k=2, sigma=1.1)

        name = get_name(tags)
        if name:
            prio = 6 if place_type == "city" else 7
            cell_features[cell].append((prio, base, name))

    # 2. Industrial -> prod + features
    for el in osm["industrial"]:
        coords = get_el_coords(el)
        if not coords:
            continue
        cell = map_cell_or_nearest(coords[0], coords[1], valid_set, max_ring=1)
        if not cell:
            continue
        tags = el.get("tags") or {}
        name = get_name(tags)
        weight = 4.6 if name else 2.2
        diffuse_point(raw_prod, valid_set, cell, weight, k=3, sigma=1.45)
        diffuse_point(local_urban_density, valid_set, cell, weight * 0.8, k=1, sigma=1.0)
        if name:
            cell_features[cell].append((4, weight, name))

    # 3. Airports -> trade + features
    for el in osm["airports"]:
        coords = get_el_coords(el)
        if not coords:
            continue
        cell = map_cell_or_nearest(coords[0], coords[1], valid_set, max_ring=2)
        if not cell:
            continue
        tags = el.get("tags") or {}
        name = get_name(tags)
        is_major = bool(tags.get("iata") or tags.get("icao"))
        weight = 14.0 if is_major else 6.0
        diffuse_point(raw_trade, valid_set, cell, weight, k=4, sigma=1.65)
        if name:
            cell_features[cell].append((1, weight, name))

    # 4. Ports -> trade + prod + features
    for el in osm["ports"]:
        coords = get_el_coords(el)
        if not coords:
            continue
        cell = map_cell_or_nearest(coords[0], coords[1], valid_set, max_ring=2)
        if not cell:
            continue
        tags = el.get("tags") or {}
        name = get_name(tags)
        weight = 7.5 if name else 3.2
        diffuse_point(raw_trade, valid_set, cell, weight, k=3, sigma=1.45)
        diffuse_point(raw_prod, valid_set, cell, weight * 0.45, k=2, sigma=1.2)
        if name:
            cell_features[cell].append((2, weight, name))

    # 5. Power plants -> energy + features
    for el in osm["power_plants"]:
        coords = get_el_coords(el)
        if not coords:
            continue
        cell = map_cell_or_nearest(coords[0], coords[1], valid_set, max_ring=2)
        if not cell:
            continue
        tags = el.get("tags") or {}
        name = get_name(tags)
        src = str(tags.get("plant:source", "")).lower()
        mw = parse_power_mw(tags)
        if mw is not None:
            weight = 2.0 + 3.2 * math.log1p(mw / 25.0)
        elif any(k in src for k in ("coal", "gas", "oil")):
            weight = 6.5
        elif "hydro" in src:
            weight = 5.5
        elif "wind" in src:
            weight = 3.2
        elif "solar" in src:
            weight = 2.2 if name else 1.0
        else:
            weight = 1.8

        diffuse_point(raw_energy, valid_set, cell, weight, k=4, sigma=1.7)
        if name:
            cell_features[cell].append((3, weight, name))

    # 6. Border gates -> trade + features
    for el in osm["border_gates"]:
        coords = get_el_coords(el)
        if not coords:
            continue
        cell = map_cell_or_nearest(coords[0], coords[1], valid_set, max_ring=2)
        if not cell:
            continue
        tags = el.get("tags") or {}
        name = get_name(tags)
        weight = 6.0 if name else 3.0
        diffuse_point(raw_trade, valid_set, cell, weight, k=3, sigma=1.4)
        if name:
            cell_features[cell].append((5, weight, name))

    # 7. Motorways & Railways -> prod + trade (deduplicated per way per hex)
    for cat, prod_w, trade_w, feat_prio in (
        ("motorways", 1.1, 1.35, 8),
        ("railways", 0.9, 1.0, 9),
    ):
        for el in osm[cat]:
            tags = el.get("tags") or {}
            name = get_name(tags)
            geom_pts = el.get("geometry")
            if isinstance(geom_pts, list) and geom_pts:
                seen_way_cells: set[str] = set()
                for pt in geom_pts:
                    c = h3.latlng_to_cell(float(pt["lat"]), float(pt["lon"]), H3_RESOLUTION)
                    if c in valid_set:
                        seen_way_cells.add(c)
                for c in seen_way_cells:
                    diffuse_point(raw_prod, valid_set, c, prod_w, k=1, sigma=1.1)
                    diffuse_point(raw_trade, valid_set, c, trade_w, k=1, sigma=1.1)
                    if name:
                        cell_features[c].append((feat_prio, 1.0, name))
            else:
                coords = get_el_coords(el)
                if coords:
                    c = map_cell_or_nearest(coords[0], coords[1], valid_set, max_ring=1)
                    if c:
                        diffuse_point(raw_prod, valid_set, c, prod_w, k=1, sigma=1.1)
                        diffuse_point(raw_trade, valid_set, c, trade_w, k=1, sigma=1.1)

    # Normalize pop, prod, energy, trade to 0..100 (blend GSO density when cached)
    gso_density = load_gso_density()
    cached_elevations = load_cached_elevations()
    if gso_density:
        print(f"Loaded GSO density for {len(gso_density)} provinces.")
    if cached_elevations:
        print(f"Loaded real DEM elevations for {len(cached_elevations)}/{len(valid_cells)} cells.")

    pop_baseline: dict[str, float] = {}
    for c in valid_cells:
        meta = grid_cells[c]
        if meta["is_archipelago"]:
            pop_baseline[c] = 2.0
        else:
            base = RURAL_POP_BASE.get(meta["region"], 4.0)
            dens = gso_density.get(meta["province"])
            if dens is not None and dens > 0:
                base = base * 0.45 + (dens / 120.0) * 0.55
            pop_baseline[c] = base
    pop_scores = normalize_log_scores(raw_pop, valid_cells, baseline_map=pop_baseline, percentile=99.85)
    prod_scores = normalize_log_scores(raw_prod, valid_cells, percentile=99.5)
    energy_scores = normalize_log_scores(raw_energy, valid_cells, percentile=99.5)
    trade_scores = normalize_log_scores(raw_trade, valid_cells, percentile=99.5)

    # Compute food scores + terrain + elev + final JSON records
    hex_records: list[dict[str, Any]] = []
    prov_buckets: dict[str, list[dict[str, Any]]] = defaultdict(list)
    prov_mainland_pts: dict[str, list[tuple[float, float]]] = defaultdict(list)
    prov_feature_pool: dict[str, dict[str, tuple[int, float]]] = defaultdict(dict)

    for cell in valid_cells:
        meta = grid_cells[cell]
        prov = meta["province"]
        reg = meta["region"]
        is_arch = meta["is_archipelago"]
        arch = meta["archipelago"]

        p_val = pop_scores[cell]
        pr_val = prod_scores[cell]
        en_val = energy_scores[cell]
        tr_val = trade_scores[cell]

        dem_elev = cached_elevations.get(cell)

        # Food yield: real agricultural delta/highland productivity minus heavy urban/industrial & steep elevation displacement
        if is_arch:
            food_raw = 30.0
        else:
            base_food = FOOD_REGION_BASE.get(reg, 50.0)
            if prov in DELTA_PROVINCES and reg in ("Đồng bằng sông Cửu Long", "Đồng bằng sông Hồng"):
                base_food += 5.0
            urban_penalty = 0.42 * max(0, p_val - 45) + 0.35 * max(0, pr_val - 45)
            rural_bonus = 4.0 if (15 <= p_val <= 55 and pr_val < 40) else 0.0
            coastal_fishery = 5.0 if meta["is_coastal"] else 0.0
            elev_penalty = min(18.0, (dem_elev - 600) * 0.025) if (dem_elev is not None and dem_elev > 600) else 0.0
            food_raw = base_food + rural_bonus + coastal_fishery - urban_penalty - elev_penalty
        food_val = int(round(min(98.0, max(8.0, food_raw))))

        # Terrain classification (refined by real DEM elevation when available)
        if is_arch:
            terrain = "island"
        elif p_val >= 68 or (p_val >= 54 and pr_val >= 56):
            terrain = "urban"
        elif meta["is_coastal"] and reg not in ("Đồng bằng sông Cửu Long", "Đồng bằng sông Hồng"):
            terrain = "coastal"
        elif (
            prov in DELTA_PROVINCES
            and reg in ("Đồng bằng sông Cửu Long", "Đồng bằng sông Hồng")
            and (dem_elev is None or dem_elev <= 40)
        ):
            terrain = "delta"
        elif dem_elev is not None and dem_elev >= 450:
            terrain = "highland" if reg == "Tây Nguyên" else "mountain"
        elif reg == "Tây Nguyên":
            terrain = "highland"
        elif reg == "Trung du và miền núi phía Bắc":
            terrain = "mountain" if (dem_elev is None or dem_elev >= 180) else "plains"
        elif reg == "Bắc Trung Bộ và Duyên hải miền Trung" and not meta["is_coastal"]:
            is_mt = (dem_elev >= 200) if dem_elev is not None else (meta["lng"] < 107.8)
            terrain = "mountain" if is_mt else "plains"
        else:
            terrain = "plains"

        # Real DEM elevation (m) with deterministic fallback
        if dem_elev is not None:
            elev = max(0, dem_elev)
        else:
            base_elev = REGION_BASE_ELEV.get(reg, 25)
            if terrain == "island":
                elev = 12
            elif terrain == "delta":
                elev = 3 if reg == "Đồng bằng sông Cửu Long" else 7
            elif terrain == "coastal":
                elev = 14
            elif terrain == "urban":
                elev = 12 if reg in ("Đồng bằng sông Cửu Long", "Đông Nam Bộ", "Đồng bằng sông Hồng") else 24
            elif terrain == "highland":
                elev = int(round(base_elev + 180 * abs(math.sin(meta["lat"] * 7.3 + meta["lng"] * 3.1))))
            elif terrain == "mountain":
                elev = int(round(base_elev + 520 * abs(math.sin(meta["lat"] * 5.7 + meta["lng"] * 4.3))))
            else:
                elev = int(round(20 + 60 * abs(math.sin(meta["lat"] * 4.1 + meta["lng"] * 2.9))))

        # Top 3 unique notable real features in this hex
        raw_feats = cell_features.get(cell, [])
        raw_feats.sort(key=lambda item: (item[0], -item[1], item[2]))
        features_out: list[str] = []
        seen_names: set[str] = set()
        for prio, wt, fname in raw_feats:
            key = fname.lower()
            if key in seen_names:
                continue
            seen_names.add(key)
            features_out.append(fname)
            # Also track province-wide notable landmarks (skip road/rail unless high priority)
            if prio <= 6:
                prev = prov_feature_pool[prov].get(fname)
                if prev is None or (prio, -wt) < prev:
                    prov_feature_pool[prov][fname] = (prio, -wt)
            if len(features_out) >= 3:
                break

        if is_arch and not features_out and arch:
            features_out = [arch]

        rec: dict[str, Any] = {
            "h3": cell,
            "province": prov,
            "region": reg,
            "terrain": terrain,
            "elev": elev,
            "yields": {
                "pop": p_val,
                "prod": pr_val,
                "food": food_val,
                "energy": en_val,
                "trade": tr_val,
            },
            "features": features_out,
        }
        if arch:
            rec["archipelago"] = arch

        hex_records.append(rec)
        prov_buckets[prov].append(rec)
        if not is_arch:
            prov_mainland_pts[prov].append((meta["lat"], meta["lng"]))

    # Build provinces_summary.json
    summaries: list[dict[str, Any]] = []
    yield_keys = ("pop", "prod", "food", "energy", "trade")

    for prov, recs in sorted(prov_buckets.items()):
        mainland_recs = [r for r in recs if not r.get("archipelago")]
        stat_recs = mainland_recs if mainland_recs else recs
        pts = prov_mainland_pts.get(prov) or [h3.cell_to_latlng(r["h3"]) for r in recs]
        avg_lat = round(sum(p[0] for p in pts) / len(pts), 4)
        avg_lng = round(sum(p[1] for p in pts) / len(pts), 4)

        avg_yields = {
            k: round(sum(r["yields"][k] for r in stat_recs) / len(stat_recs), 1)
            for k in yield_keys
        }
        max_yields = {
            k: max(r["yields"][k] for r in stat_recs)
            for k in yield_keys
        }

        top_feat_items = sorted(
            prov_feature_pool[prov].items(),
            key=lambda kv: (kv[1][0], kv[1][1], kv[0]),
        )
        top_features = [name for name, _ in top_feat_items[:5]]

        summaries.append(
            {
                "province": prov,
                "region": recs[0]["region"],
                "center": [avg_lat, avg_lng],
                "hexCount": len(recs),
                "avgYields": avg_yields,
                "maxYields": max_yields,
                "ranks": {k: 0 for k in yield_keys},
                "topFeatures": top_features,
            }
        )

    # Compute dense national ranks (1..63) per yield using avgYields (tie-break by maxYields)
    for k in yield_keys:
        ordered = sorted(
            summaries,
            key=lambda s: (-s["avgYields"][k], -s["maxYields"][k], s["province"]),
        )
        for rank_idx, item in enumerate(ordered, start=1):
            item["ranks"][k] = rank_idx

    HEX_GRID_OUT.write_text(
        json.dumps(hex_records, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    PROVINCE_SUMMARY_OUT.write_text(
        json.dumps(summaries, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    export_simplified_borders(boundaries)
    export_infra_paths(osm)

    hex_mb = HEX_GRID_OUT.stat().st_size / (1024 * 1024)
    sum_kb = PROVINCE_SUMMARY_OUT.stat().st_size / 1024.0
    print(f"Saved {HEX_GRID_OUT} ({len(hex_records)} hexes, {hex_mb:.2f} MB)")
    print(f"Saved {PROVINCE_SUMMARY_OUT} ({len(summaries)} provinces, {sum_kb:.1f} KB)")


if __name__ == "__main__":
    main()

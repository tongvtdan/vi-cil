#!/usr/bin/env python3
"""Validate integrity, sovereignty coverage, size budget, and data sanity of generated JSONs."""

from __future__ import annotations

import json
import math
import re
import sys
from pathlib import Path

import h3

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "web" / "public" / "data"
HEX_PATH = DATA_DIR / "vn_hex_grid.json"
SUMMARY_PATH = DATA_DIR / "provinces_summary.json"
BORDERS_34_PATH = DATA_DIR / "vn_provinces_borders_34.geojson"

MAX_HEX_JSON_BYTES = 5 * 1024 * 1024
MAX_BORDERS_34_BYTES = 500 * 1024
YIELD_KEYS = ("pop", "prod", "food", "energy", "trade")
EXPECTED_REGIONS_34 = {
    "Trung du và miền núi phía Bắc",
    "Đồng bằng sông Hồng",
    "Bắc Trung Bộ",
    "Duyên hải Nam Trung Bộ và Tây Nguyên",
    "Đông Nam Bộ",
    "Đồng bằng sông Cửu Long",
}


def check_mapping_sync() -> None:
    """The 63->34 mapping lives in both web/src/data/admin2025.ts and 03_build_hex_grid.py."""
    ts = (ROOT_DIR / "web" / "src" / "data" / "admin2025.ts").read_text(encoding="utf-8")
    py = (ROOT_DIR / "pipeline" / "03_build_hex_grid.py").read_text(encoding="utf-8")
    ts_block = ts.split("PROVINCE_63_TO_34: Record<string, AdminMappingEntry> = {", 1)[1].split("\n};", 1)[0]
    py_block = py.split("PROVINCE_63_TO_34: dict[str, tuple[str, str]] = {", 1)[1].split("\n}", 1)[0]
    ts_map = dict(
        (m[0], (m[1], m[2]))
        for m in re.findall(r"'([^']+)':\s*\{\s*province34:\s*'([^']+)',\s*region34:\s*'([^']+)'", ts_block)
    )
    py_map = dict(
        (m[0], (m[1], m[2]))
        for m in re.findall(r'"([^"]+)":\s*\("([^"]+)",\s*"([^"]+)"\)', py_block)
    )
    if not ts_map or not py_map:
        fail("Could not parse PROVINCE_63_TO_34 from admin2025.ts or 03_build_hex_grid.py")
    if ts_map != py_map:
        diff = sorted(k for k in set(ts_map) | set(py_map) if ts_map.get(k) != py_map.get(k))
        fail(f"PROVINCE_63_TO_34 differs between admin2025.ts and 03_build_hex_grid.py: {diff}")


def fail(msg: str) -> None:
    print(f"[FAIL] {msg}")
    sys.exit(1)


def main() -> None:
    check_mapping_sync()
    if not HEX_PATH.exists():
        fail(f"Missing {HEX_PATH}")
    if not SUMMARY_PATH.exists():
        fail(f"Missing {SUMMARY_PATH}")

    hex_bytes = HEX_PATH.stat().st_size
    hex_mb = hex_bytes / (1024 * 1024)
    if hex_bytes >= MAX_HEX_JSON_BYTES:
        fail(f"vn_hex_grid.json exceeds 5MB limit: {hex_mb:.2f} MB")

    tiles = json.loads(HEX_PATH.read_text(encoding="utf-8"))
    summaries = json.loads(SUMMARY_PATH.read_text(encoding="utf-8"))

    if not isinstance(tiles, list) or len(tiles) < 7500:
        fail(f"Expected >= 7500 hex tiles, got {len(tiles) if isinstance(tiles, list) else type(tiles)}")

    seen_h3: set[str] = set()
    provinces_in_tiles: set[str] = set()
    hoang_sa_tiles = 0
    truong_sa_tiles = 0
    tiles_with_features = 0

    for idx, t in enumerate(tiles):
        cell = t.get("h3")
        if not isinstance(cell, str) or not h3.is_valid_cell(cell) or h3.get_resolution(cell) != 6:
            fail(f"Invalid H3 res-6 cell at index {idx}: {cell}")
        if cell in seen_h3:
            fail(f"Duplicate H3 cell: {cell}")
        seen_h3.add(cell)

        prov = t.get("province")
        reg = t.get("region")
        terrain = t.get("terrain")
        elev = t.get("elev")
        if not isinstance(prov, str) or not prov.strip():
            fail(f"Missing province on tile {cell}")
        if not isinstance(reg, str) or not reg.strip():
            fail(f"Missing region on tile {cell}")
        if not isinstance(terrain, str) or not terrain.strip():
            fail(f"Missing terrain on tile {cell}")
        if not isinstance(elev, (int, float)) or not math.isfinite(elev):
            fail(f"Invalid elev on tile {cell}: {elev}")
        provinces_in_tiles.add(prov)

        yields = t.get("yields")
        if not isinstance(yields, dict):
            fail(f"Missing yields dict on tile {cell}")
        for k in YIELD_KEYS:
            v = yields.get(k)
            if not isinstance(v, (int, float)) or not math.isfinite(v) or v < 0 or v > 100:
                fail(f"Invalid yield '{k}' on tile {cell}: {v}")

        feats = t.get("features")
        if not isinstance(feats, list) or len(feats) > 3:
            fail(f"Invalid features list on tile {cell}: {feats}")
        if feats:
            tiles_with_features += 1

        arch = t.get("archipelago")
        if arch == "Quần đảo Hoàng Sa":
            if prov != "Đà Nẵng":
                fail(f"Hoàng Sa tile {cell} has wrong province: {prov}")
            hoang_sa_tiles += 1
        elif arch == "Quần đảo Trường Sa":
            if prov != "Khánh Hòa":
                fail(f"Trường Sa tile {cell} has wrong province: {prov}")
            truong_sa_tiles += 1

    if len(provinces_in_tiles) != 63:
        fail(f"Expected 63 provinces in tiles, got {len(provinces_in_tiles)}")
    if hoang_sa_tiles < 5:
        fail(f"Expected >= 5 Hoàng Sa tiles, got {hoang_sa_tiles}")
    if truong_sa_tiles < 10:
        fail(f"Expected >= 10 Trường Sa tiles, got {truong_sa_tiles}")
    if tiles_with_features < 1000:
        fail(f"Expected >= 1000 tiles with real OSM features, got {tiles_with_features}")

    # Verify offshore island coverage
    island_checks = [
        ("Phú Quốc", 10.22, 103.96),
        ("Côn Đảo", 8.68, 106.60),
        ("Cát Bà", 20.73, 107.04),
        ("Lý Sơn", 15.38, 109.12),
    ]
    for name, lat, lon in island_checks:
        c = h3.latlng_to_cell(lat, lon, 6)
        ring = h3.grid_disk(c, 1)
        if not any(x in seen_h3 for x in ring):
            fail(f"Missing H3 coverage near major island: {name}")

    # Validate provinces_summary.json
    if not isinstance(summaries, list) or len(summaries) != 63:
        fail(f"Expected 63 province summaries, got {len(summaries) if isinstance(summaries, list) else type(summaries)}")

    total_hex_count = 0
    for s in summaries:
        st = s.get("stats") or {}
        urb = st.get("urbanRatePct")
        if urb is not None and not (isinstance(urb, (int, float)) and 1.0 <= urb <= 100.0):
            fail(f"Invalid urbanRatePct for {s.get('province')}: {urb}")
        hdi = st.get("hdi")
        if hdi is not None and not (isinstance(hdi, (int, float)) and 0.3 <= hdi <= 0.99):
            fail(f"Invalid hdi for {s.get('province')}: {hdi}")
        total_hex_count += int(s.get("hexCount", 0))
        center = s.get("center")
        if (
            not isinstance(center, list)
            or len(center) != 2
            or not (8.0 <= center[0] <= 23.6 and 102.0 <= center[1] <= 110.0)
        ):
            fail(f"Invalid mainland center for {s.get('province')}: {center}")

    if total_hex_count != len(tiles):
        fail(f"Sum of province hexCount ({total_hex_count}) != total tiles ({len(tiles)})")

    for k in YIELD_KEYS:
        ranks = sorted(s["ranks"][k] for s in summaries)
        if ranks != list(range(1, 64)):
            fail(f"Ranks for '{k}' do not cover 1..63 cleanly")

    # Validate real GSO stats in provinces_summary.json
    pop_ranks: list[int] = []
    pop_share_sum = 0.0
    for s in summaries:
        st = s.get("stats")
        if not isinstance(st, dict):
            fail(f"Missing real GSO stats on province summary: {s.get('province')}")
        if not (isinstance(st.get("population"), (int, float)) and st["population"] > 0):
            fail(f"Invalid stats.population on {s.get('province')}: {st.get('population')}")
        if not (isinstance(st.get("areaKm2"), (int, float)) and st["areaKm2"] > 0):
            fail(f"Invalid stats.areaKm2 on {s.get('province')}: {st.get('areaKm2')}")
        if not (isinstance(st.get("densityKm2"), (int, float)) and st["densityKm2"] > 0):
            fail(f"Invalid stats.densityKm2 on {s.get('province')}: {st.get('densityKm2')}")
        pop_ranks.append(int(st.get("popRank", 0)))
        pop_share_sum += float(st.get("popSharePct", 0.0))

    if sorted(pop_ranks) != list(range(1, 64)):
        fail("stats.popRank does not cover 1..63 cleanly")
    if not (99.5 <= pop_share_sum <= 100.5):
        fail(f"Sum of stats.popSharePct out of range: {pop_share_sum:.2f}%")

    # Validate vn_provinces_borders_34.geojson
    if not BORDERS_34_PATH.exists():
        fail(f"Missing {BORDERS_34_PATH}")
    borders_34_bytes = BORDERS_34_PATH.stat().st_size
    borders_34_kb = borders_34_bytes / 1024.0
    if borders_34_bytes >= MAX_BORDERS_34_BYTES:
        fail(f"vn_provinces_borders_34.geojson exceeds 500 KB limit: {borders_34_kb:.1f} KB")

    borders_34 = json.loads(BORDERS_34_PATH.read_text(encoding="utf-8"))
    b34_features = borders_34.get("features") if isinstance(borders_34, dict) else None
    if not isinstance(b34_features, list) or len(b34_features) != 36:
        fail(
            f"Expected 36 features in vn_provinces_borders_34.geojson, got {len(b34_features) if isinstance(b34_features, list) else type(b34_features)}"
        )

    mainland_34: set[str] = set()
    regions_34: set[str] = set()
    arch_34: dict[str, str] = {}
    for feat in b34_features:
        props = feat.get("properties") or {}
        prov = props.get("province")
        reg = props.get("region")
        is_arch = bool(props.get("is_archipelago"))
        arch = props.get("archipelago")
        if not isinstance(prov, str) or not prov.strip():
            fail("Missing province in vn_provinces_borders_34.geojson feature")
        if not isinstance(reg, str) or not reg.strip():
            fail(f"Missing region in vn_provinces_borders_34.geojson for {prov}")
        regions_34.add(reg)
        if is_arch:
            if not isinstance(arch, str):
                fail(f"Archipelago feature missing archipelago name: {props}")
            arch_34[arch] = prov
        else:
            mainland_34.add(prov)

    if len(mainland_34) != 34:
        fail(f"Expected 34 unique mainland provinces in vn_provinces_borders_34.geojson, got {len(mainland_34)}")
    if arch_34.get("Quần đảo Hoàng Sa") != "Đà Nẵng":
        fail(f"Hoàng Sa missing or wrong province in 34-border GeoJSON: {arch_34}")
    if arch_34.get("Quần đảo Trường Sa") != "Khánh Hòa":
        fail(f"Trường Sa missing or wrong province in 34-border GeoJSON: {arch_34}")
    if regions_34 != EXPECTED_REGIONS_34:
        fail(f"34-border regions mismatch: {regions_34} vs {EXPECTED_REGIONS_34}")

    print("=== VALIDATION REPORT ===")
    print(f"vn_hex_grid.json          : {len(tiles)} tiles, {hex_mb:.2f} MB (< 5.00 MB OK)")
    print(f"provinces_summary.json    : {len(summaries)} provinces")
    print(f"vn_provinces_borders_34   : {len(b34_features)} features (34 provinces + 2 archipelagos), {borders_34_kb:.1f} KB")
    print(f"Hoàng Sa H3 tiles         : {hoang_sa_tiles}")
    print(f"Trường Sa H3 tiles        : {truong_sa_tiles}")
    print(f"Tiles with OSM labels     : {tiles_with_features}")
    print("\nTop 5 Provinces by Real Population (GSO):")
    top5_pop = sorted(summaries, key=lambda s: s["stats"]["popRank"])[:5]
    print(
        "  "
        + ", ".join(
            f"{s['province']} ({s['stats']['population'] / 1_000_000:.2f}M, {s['stats']['popSharePct']}%)"
            for s in top5_pop
        )
    )
    print("\nTop 5 Provinces per Empire Yield (avgYields):")
    for k in YIELD_KEYS:
        top5 = sorted(summaries, key=lambda s: s["ranks"][k])[:5]
        formatted = ", ".join(f"{s['province']} ({s['avgYields'][k]})" for s in top5)
        print(f"  {k:<6}: {formatted}")
    print("\nPASSED 100%")


if __name__ == "__main__":
    main()

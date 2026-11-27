#!/usr/bin/env python3
"""Validate integrity, sovereignty coverage, size budget, and data sanity of generated JSONs."""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path

import h3

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "web" / "public" / "data"
HEX_PATH = DATA_DIR / "vn_hex_grid.json"
SUMMARY_PATH = DATA_DIR / "provinces_summary.json"

MAX_HEX_JSON_BYTES = 5 * 1024 * 1024
YIELD_KEYS = ("pop", "prod", "food", "energy", "trade")


def fail(msg: str) -> None:
    print(f"[FAIL] {msg}")
    sys.exit(1)


def main() -> None:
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

    print("=== VALIDATION REPORT ===")
    print(f"vn_hex_grid.json      : {len(tiles)} tiles, {hex_mb:.2f} MB (< 5.00 MB OK)")
    print(f"provinces_summary.json: {len(summaries)} provinces")
    print(f"Hoàng Sa H3 tiles     : {hoang_sa_tiles}")
    print(f"Trường Sa H3 tiles    : {truong_sa_tiles}")
    print(f"Tiles with OSM labels : {tiles_with_features}")
    print("\nTop 5 Provinces per Empire Yield (avgYields):")
    for k in YIELD_KEYS:
        top5 = sorted(summaries, key=lambda s: s["ranks"][k])[:5]
        formatted = ", ".join(f"{s['province']} ({s['avgYields'][k]})" for s in top5)
        print(f"  {k:<6}: {formatted}")
    print("\nPASSED 100%")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Fetch real SRTM90m DEM elevation (m) for every H3 res-6 cell via OpenTopoData with Open-Meteo fallback."""

from __future__ import annotations

import argparse
import importlib.util
import json
import time
from pathlib import Path

import requests
from tqdm import tqdm

ROOT_DIR = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT_DIR / "pipeline" / "cache"
BOUNDARIES_PATH = CACHE_DIR / "vn_provinces.geojson"
OUT_PATH = CACHE_DIR / "hex_elevations.json"
BUILD_GRID_PATH = Path(__file__).resolve().parent / "03_build_hex_grid.py"

OPENTOPO_API = "https://api.opentopodata.org/v1/srtm90m"
OPEN_METEO_API = "https://api.open-meteo.com/v1/elevation"
BATCH_SIZE = 100
BATCH_DELAY_SEC = 1.12
RETRY_BACKOFFS = [2, 5, 12]


def load_build_grid_cells():
    spec = importlib.util.spec_from_file_location("build_hex_grid", BUILD_GRID_PATH)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Cannot load {BUILD_GRID_PATH}")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.build_grid_cells


def fetch_batch(lats: list[float], lngs: list[float]) -> list[int]:
    locations = "|".join(f"{lat:.5f},{lng:.5f}" for lat, lng in zip(lats, lngs))
    last_err: Exception | None = None

    # Primary: OpenTopoData SRTM 90m (100 coords/call, 1 req/sec)
    for attempt, wait in enumerate([0] + RETRY_BACKOFFS):
        if wait > 0:
            time.sleep(wait)
        try:
            resp = requests.get(
                OPENTOPO_API,
                params={"locations": locations},
                timeout=(10, 30),
                headers={"User-Agent": "vi-cil-dem-fetcher/1.0"},
            )
            if resp.status_code in (429, 500, 502, 503, 504):
                raise requests.HTTPError(f"HTTP {resp.status_code}", response=resp)
            resp.raise_for_status()
            results = resp.json().get("results")
            if not isinstance(results, list) or len(results) != len(lats):
                raise ValueError("Unexpected OpenTopoData response length")
            return [max(0, int(round(float(r.get("elevation") or 0)))) for r in results]
        except Exception as exc:
            last_err = exc
            print(f"  [opentopodata retry {attempt + 1}/{len(RETRY_BACKOFFS) + 1}] {exc}", flush=True)

    # Fallback: Open-Meteo Elevation GET
    try:
        resp = requests.get(
            OPEN_METEO_API,
            params={
                "latitude": ",".join(f"{x:.5f}" for x in lats),
                "longitude": ",".join(f"{x:.5f}" for x in lngs),
            },
            timeout=(10, 30),
            headers={"User-Agent": "vi-cil-dem-fetcher/1.0"},
        )
        resp.raise_for_status()
        elevs = resp.json().get("elevation", [])
        if len(elevs) != len(lats):
            raise ValueError("Unexpected Open-Meteo length")
        return [max(0, int(round(float(v)))) if v is not None else 0 for v in elevs]
    except Exception as exc:
        raise RuntimeError(f"Both OpenTopoData ({last_err}) and Open-Meteo ({exc}) failed") from exc


def save_cache(elevations: dict[str, int]) -> None:
    payload = {
        "source": "OpenTopoData SRTM90m / Copernicus DEM",
        "count": len(elevations),
        "elevations": elevations,
    }
    OUT_PATH.write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Fetch real DEM elevation for Vietnam H3 grid")
    parser.add_argument("--force", action="store_true", help="Re-fetch all cells ignoring cache")
    args = parser.parse_args()

    if not BOUNDARIES_PATH.exists():
        raise FileNotFoundError(f"Missing {BOUNDARIES_PATH}; run 01_fetch_boundaries.py first.")

    boundaries = json.loads(BOUNDARIES_PATH.read_text(encoding="utf-8"))
    build_grid_cells = load_build_grid_cells()
    grid_cells = build_grid_cells(boundaries)
    all_cells = sorted(grid_cells.keys())

    elevations: dict[str, int] = {}
    if OUT_PATH.exists() and not args.force:
        try:
            cached = json.loads(OUT_PATH.read_text(encoding="utf-8"))
            raw_map = cached.get("elevations")
            if isinstance(raw_map, dict):
                for k, v in raw_map.items():
                    if isinstance(k, str) and isinstance(v, (int, float)):
                        elevations[k] = max(0, int(round(v)))
        except Exception:
            elevations = {}

    missing = [c for c in all_cells if c not in elevations]
    print(f"Total H3 cells: {len(all_cells)} | Cached: {len(elevations)} | To fetch: {len(missing)}")

    if not missing:
        print(f"All {len(all_cells)} cells already cached in {OUT_PATH}.")
        return

    batches = [missing[i : i + BATCH_SIZE] for i in range(0, len(missing), BATCH_SIZE)]
    for idx, batch in enumerate(tqdm(batches, desc="Fetching DEM elevation"), start=1):
        lats = [float(grid_cells[c]["lat"]) for c in batch]
        lngs = [float(grid_cells[c]["lng"]) for c in batch]
        vals = fetch_batch(lats, lngs)
        for cell, val in zip(batch, vals):
            elevations[cell] = val

        if idx % 10 == 0:
            save_cache(elevations)
        if idx < len(batches):
            time.sleep(BATCH_DELAY_SEC)

    save_cache(elevations)
    print(f"Saved {len(elevations)} real DEM elevations to {OUT_PATH}.")


if __name__ == "__main__":
    main()

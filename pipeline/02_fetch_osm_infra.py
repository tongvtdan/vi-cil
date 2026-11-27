#!/usr/bin/env python3
"""Query real Vietnam infrastructure from OpenStreetMap via Overpass API with caching & rate-limit safety."""

from __future__ import annotations

import argparse
import json
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import requests
from tqdm import tqdm

ROOT_DIR = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT_DIR / "pipeline" / "cache"
SUMMARY_PATH = CACHE_DIR / "osm_summary.json"

OVERPASS_ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
]

# Regional bounding boxes: (south, west, north, east)
REGIONAL_BBOXES: list[tuple[str, tuple[float, float, float, float]]] = [
    ("North", (19.5, 102.0, 23.5, 108.5)),
    ("Central", (13.5, 103.5, 19.6, 110.0)),
    ("South", (8.3, 102.8, 13.6, 110.0)),
]

MIN_REQUEST_DELAY_SEC = 5.0
RETRY_BACKOFFS = [10, 25, 45]

CATEGORIES: list[dict[str, Any]] = [
    {
        "name": "industrial",
        "description": "Industrial parks & zones (landuse=industrial)",
        "body_template": 'nwr["landuse"="industrial"]({scope});',
        "out": "out center tags;",
        "fallback_out": None,
    },
    {
        "name": "airports",
        "description": "Airports & aerodromes (aeroway=aerodrome)",
        "body_template": 'nwr["aeroway"="aerodrome"]({scope});',
        "out": "out center tags;",
        "fallback_out": None,
    },
    {
        "name": "ports",
        "description": "Seaports & harbours",
        "body_template": (
            'nwr["harbour"="yes"]({scope});\n'
            '  nwr["industrial"="port"]({scope});\n'
            '  nwr["landuse"="port"]({scope});\n'
            '  nwr["seamark:type"="harbour"]({scope});'
        ),
        "out": "out center tags;",
        "fallback_out": None,
    },
    {
        "name": "motorways",
        "description": "Expressways (highway=motorway)",
        "body_template": 'way["highway"="motorway"]({scope});',
        "out": "out geom tags;",
        "fallback_out": "out center tags;",
    },
    {
        "name": "railways",
        "description": "Main railways (railway=rail)",
        "body_template": 'way["railway"="rail"]["service"!~"."]({scope});',
        "out": "out geom tags;",
        "fallback_out": "out center tags;",
    },
    {
        "name": "power_plants",
        "description": "Power plants (power=plant)",
        "body_template": 'nwr["power"="plant"]({scope});',
        "out": "out center tags;",
        "fallback_out": None,
    },
    {
        "name": "places",
        "description": "Cities & towns (place=city|town)",
        "body_template": 'node["place"~"^(city|town)$"]({scope});',
        "out": "out body;",
        "fallback_out": None,
    },
    {
        "name": "border_gates",
        "description": "Border gates & customs",
        "body_template": (
            'nwr["barrier"="border_control"]({scope});\n'
            '  nwr["amenity"="customs"]({scope});'
        ),
        "out": "out center tags;",
        "fallback_out": None,
    },
]


class OverpassClient:
    def __init__(self) -> None:
        self.last_request_ts = 0.0
        self.endpoint_idx = 0

    def _respect_rate_limit(self) -> None:
        elapsed = time.monotonic() - self.last_request_ts
        if self.last_request_ts > 0 and elapsed < MIN_REQUEST_DELAY_SEC:
            wait = MIN_REQUEST_DELAY_SEC - elapsed
            time.sleep(wait)

    def query(self, ql: str) -> tuple[dict[str, Any], str]:
        last_err: Exception | None = None
        total_attempts = len(RETRY_BACKOFFS) * len(OVERPASS_ENDPOINTS)

        for attempt in range(total_attempts):
            endpoint = OVERPASS_ENDPOINTS[(self.endpoint_idx + attempt) % len(OVERPASS_ENDPOINTS)]
            self._respect_rate_limit()
            self.last_request_ts = time.monotonic()
            try:
                resp = requests.post(
                    endpoint,
                    data={"data": ql},
                    timeout=(10, 95),
                    headers={
                        "User-Agent": "vi-cil-overpass-client/1.0",
                        "Accept": "application/json",
                    },
                )
                if resp.status_code in (406, 429, 502, 503, 504):
                    raise requests.HTTPError(f"HTTP {resp.status_code}", response=resp)
                resp.raise_for_status()

                data = resp.json()
                if not isinstance(data, dict) or not isinstance(data.get("elements"), list):
                    raise ValueError("Overpass response missing 'elements' list")
                if "remark" in data and "timed out" in str(data["remark"]).lower() and not data["elements"]:
                    raise TimeoutError(f"Overpass remark timeout: {data['remark']}")

                self.endpoint_idx = OVERPASS_ENDPOINTS.index(endpoint)
                return data, endpoint
            except Exception as exc:
                last_err = exc
                wait = RETRY_BACKOFFS[min(attempt // len(OVERPASS_ENDPOINTS), len(RETRY_BACKOFFS) - 1)]
                print(
                    f"  [retry {attempt + 1}/{total_attempts}] {endpoint} failed ({exc}); sleeping {wait}s...",
                    flush=True,
                )
                time.sleep(wait)

        raise RuntimeError(f"All Overpass endpoints failed: {last_err}")


def build_country_ql(body_template: str, out_stmt: str) -> str:
    body = body_template.format(scope="area.vn")
    return (
        "[out:json][timeout:90];\n"
        'area["ISO3166-1"="VN"][admin_level=2]->.vn;\n'
        "(\n"
        f"  {body}\n"
        ");\n"
        f"{out_stmt}"
    )


def build_bbox_ql(body_template: str, out_stmt: str, bbox: tuple[float, float, float, float]) -> str:
    scope = f"{bbox[0]},{bbox[1]},{bbox[2]},{bbox[3]}"
    body = body_template.format(scope=scope)
    return (
        "[out:json][timeout:90];\n"
        "(\n"
        f"  {body}\n"
        ");\n"
        f"{out_stmt}"
    )


def fetch_category(client: OverpassClient, cat: dict[str, Any]) -> tuple[dict[str, Any], str]:
    body_template = cat["body_template"]
    out_stmt = cat["out"]
    fallback_out = cat["fallback_out"]

    # 1. Try nationwide query first
    try:
        ql = build_country_ql(body_template, out_stmt)
        data, endpoint = client.query(ql)
        if data.get("elements"):
            return data, endpoint
    except Exception as exc:
        print(f"  Nationwide query failed for {cat['name']} ({exc}); falling back to regional bboxes...")

    # 2. Fallback to regional bounding boxes
    for out_mode in [out_stmt] + ([fallback_out] if fallback_out else []):
        try:
            merged: dict[tuple[str, int], dict[str, Any]] = {}
            used_endpoint = OVERPASS_ENDPOINTS[0]
            for region_name, bbox in REGIONAL_BBOXES:
                print(f"  Querying {cat['name']} [{region_name}] ({out_mode})...")
                ql = build_bbox_ql(body_template, out_mode, bbox)
                chunk, used_endpoint = client.query(ql)
                for el in chunk.get("elements", []):
                    key = (str(el.get("type", "")), int(el.get("id", 0)))
                    merged[key] = el
            elements = list(merged.values())
            if elements:
                return {"version": 0.6, "generator": "vi-cil-overpass", "elements": elements}, used_endpoint
        except Exception as exc:
            print(f"  Regional query failed ({out_mode}): {exc}")

    raise RuntimeError(f"Failed to fetch category '{cat['name']}' from Overpass API")


def count_named(elements: list[dict[str, Any]]) -> int:
    count = 0
    for el in elements:
        tags = el.get("tags") or {}
        if tags.get("name:vi") or tags.get("name"):
            count += 1
    return count


def main() -> None:
    parser = argparse.ArgumentParser(description="Fetch real Vietnam OSM infrastructure via Overpass API")
    parser.add_argument("--force", action="store_true", help="Re-query Overpass API even if cache exists")
    args = parser.parse_args()

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    client = OverpassClient()
    summary_categories: dict[str, dict[str, Any]] = {}

    for cat in tqdm(CATEGORIES, desc="Fetching OSM infrastructure"):
        name = cat["name"]
        cache_path = CACHE_DIR / f"osm_{name}.json"

        if cache_path.exists() and not args.force:
            try:
                cached = json.loads(cache_path.read_text(encoding="utf-8"))
                elements = cached.get("elements")
                if isinstance(elements, list) and len(elements) > 0:
                    summary_categories[name] = {
                        "description": cat["description"],
                        "count": len(elements),
                        "named_count": count_named(elements),
                        "source": "cache",
                    }
                    continue
            except Exception:
                pass

        print(f"\nFetching category '{name}': {cat['description']}")
        data, endpoint = fetch_category(client, cat)
        elements = data.get("elements", [])
        cache_path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")

        summary_categories[name] = {
            "description": cat["description"],
            "count": len(elements),
            "named_count": count_named(elements),
            "source": endpoint,
        }

    summary = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "categories": summary_categories,
    }
    SUMMARY_PATH.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")

    print("\n=== Vietnam OSM Infrastructure Summary ===")
    print(f"{'Category':<15} | {'Count':>7} | {'Named':>7} | Source")
    print("-" * 72)
    total = 0
    for name, info in summary_categories.items():
        total += info["count"]
        print(f"{name:<15} | {info['count']:>7} | {info['named_count']:>7} | {info['source']}")
    print("-" * 72)
    print(f"{'TOTAL':<15} | {total:>7} |")


if __name__ == "__main__":
    main()

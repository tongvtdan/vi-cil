import { cellToLatLng } from 'h3-js';
import type {
  HexTile,
  HexYields,
  InfraPathsData,
  ProvinceBordersGeoJson,
  ProvinceSummary,
} from '../types/hex';
import { stripVi } from './mapMeta';

export interface MapDataBundle {
  tiles: HexTile[];
  provinces: ProvinceSummary[];
  borders63: ProvinceBordersGeoJson | null;
  borders34: ProvinceBordersGeoJson | null;
  infraPaths: InfraPathsData | null;
}

export interface FeatureIndexItem {
  name: string;
  province: string;
  tile: HexTile;
  norm: string;
}

async function fetchRequired<T>(url: string, label: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status} ${label}`);
  return (await r.json()) as T;
}

async function fetchOptional<T>(url: string): Promise<T | null> {
  try {
    const r = await fetch(url);
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
}

/** Loads the static datasets. Hex grid and province summary are required; the rest degrade to null. */
export async function loadMapData(base: string): Promise<MapDataBundle> {
  const [tiles, provinces, borders63, borders34, infraPaths] = await Promise.all([
    fetchRequired<HexTile[]>(`${base}data/vn_hex_grid.json`, 'vn_hex_grid.json'),
    fetchRequired<ProvinceSummary[]>(`${base}data/provinces_summary.json`, 'provinces_summary.json'),
    fetchOptional<ProvinceBordersGeoJson>(`${base}data/vn_provinces_borders.geojson`),
    fetchOptional<ProvinceBordersGeoJson>(`${base}data/vn_provinces_borders_34.geojson`),
    fetchOptional<InfraPathsData>(`${base}data/vn_infra_paths.json`),
  ]);
  return { tiles, provinces, borders63, borders34, infraPaths };
}

export function computeNationalAverage(provinces: ProvinceSummary[]): HexYields {
  if (provinces.length === 0) return { pop: 0, prod: 0, food: 0, energy: 0, trade: 0 };
  const sum = { pop: 0, prod: 0, food: 0, energy: 0, trade: 0 };
  for (const p of provinces) {
    sum.pop += p.avgYields.pop;
    sum.prod += p.avgYields.prod;
    sum.food += p.avgYields.food;
    sum.energy += p.avgYields.energy;
    sum.trade += p.avgYields.trade;
  }
  const n = provinces.length;
  return {
    pop: Math.round(sum.pop / n),
    prod: Math.round(sum.prod / n),
    food: Math.round(sum.food / n),
    energy: Math.round(sum.energy / n),
    trade: Math.round(sum.trade / n),
  };
}

export function buildTileCoords(tiles: HexTile[]): Map<string, [number, number]> {
  const map = new Map<string, [number, number]>();
  for (const t of tiles) {
    const [lat, lng] = cellToLatLng(t.h3);
    map.set(t.h3, [lat, lng]);
  }
  return map;
}

export function buildFeatureIndex(tiles: HexTile[]): FeatureIndexItem[] {
  const seen = new Set<string>();
  const list: FeatureIndexItem[] = [];
  for (const tile of tiles) {
    for (const feat of tile.features) {
      const key = `${feat}::${tile.province}`;
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({ name: feat, province: tile.province, tile, norm: stripVi(feat) });
    }
  }
  return list;
}

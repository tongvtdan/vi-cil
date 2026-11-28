import type {
  AdminMode,
  HexTile,
  HexYields,
  ProvinceBordersGeoJson,
  ProvinceRealStats,
  ProvinceSummary,
  YieldKey,
} from '../types/hex';

interface AdminMappingEntry {
  province34: string;
  region34: string;
}

const YIELD_LIST: YieldKey[] = ['pop', 'prod', 'food', 'energy', 'trade'];

/**
 * Ánh xạ toàn bộ 63 tỉnh/thành (trước 07/2025) sang 34 đơn vị hành chính cấp tỉnh
 * (Nghị quyết 202/2025/QH15) và 6 vùng kinh tế - xã hội mới (Nghị quyết 306/NQ-CP & Thông tư 17/2025/TT-BGDĐT).
 */
export const PROVINCE_63_TO_34: Record<string, AdminMappingEntry> = {
  // 1. Trung du và miền núi phía Bắc (9)
  'Hà Giang': { province34: 'Tuyên Quang', region34: 'Trung du và miền núi phía Bắc' },
  'Tuyên Quang': { province34: 'Tuyên Quang', region34: 'Trung du và miền núi phía Bắc' },
  'Cao Bằng': { province34: 'Cao Bằng', region34: 'Trung du và miền núi phía Bắc' },
  'Lai Châu': { province34: 'Lai Châu', region34: 'Trung du và miền núi phía Bắc' },
  'Lào Cai': { province34: 'Lào Cai', region34: 'Trung du và miền núi phía Bắc' },
  'Yên Bái': { province34: 'Lào Cai', region34: 'Trung du và miền núi phía Bắc' },
  'Bắc Kạn': { province34: 'Thái Nguyên', region34: 'Trung du và miền núi phía Bắc' },
  'Thái Nguyên': { province34: 'Thái Nguyên', region34: 'Trung du và miền núi phía Bắc' },
  'Điện Biên': { province34: 'Điện Biên', region34: 'Trung du và miền núi phía Bắc' },
  'Lạng Sơn': { province34: 'Lạng Sơn', region34: 'Trung du và miền núi phía Bắc' },
  'Sơn La': { province34: 'Sơn La', region34: 'Trung du và miền núi phía Bắc' },
  'Hòa Bình': { province34: 'Phú Thọ', region34: 'Trung du và miền núi phía Bắc' },
  'Vĩnh Phúc': { province34: 'Phú Thọ', region34: 'Trung du và miền núi phía Bắc' },
  'Phú Thọ': { province34: 'Phú Thọ', region34: 'Trung du và miền núi phía Bắc' },

  // 2. Đồng bằng sông Hồng (6)
  'Hà Nội': { province34: 'Hà Nội', region34: 'Đồng bằng sông Hồng' },
  'Hải Dương': { province34: 'Hải Phòng', region34: 'Đồng bằng sông Hồng' },
  'Hải Phòng': { province34: 'Hải Phòng', region34: 'Đồng bằng sông Hồng' },
  'Bắc Giang': { province34: 'Bắc Ninh', region34: 'Đồng bằng sông Hồng' },
  'Bắc Ninh': { province34: 'Bắc Ninh', region34: 'Đồng bằng sông Hồng' },
  'Quảng Ninh': { province34: 'Quảng Ninh', region34: 'Đồng bằng sông Hồng' },
  'Thái Bình': { province34: 'Hưng Yên', region34: 'Đồng bằng sông Hồng' },
  'Hưng Yên': { province34: 'Hưng Yên', region34: 'Đồng bằng sông Hồng' },
  'Hà Nam': { province34: 'Ninh Bình', region34: 'Đồng bằng sông Hồng' },
  'Nam Định': { province34: 'Ninh Bình', region34: 'Đồng bằng sông Hồng' },
  'Ninh Bình': { province34: 'Ninh Bình', region34: 'Đồng bằng sông Hồng' },

  // 3. Bắc Trung Bộ (5)
  'Thanh Hóa': { province34: 'Thanh Hóa', region34: 'Bắc Trung Bộ' },
  'Nghệ An': { province34: 'Nghệ An', region34: 'Bắc Trung Bộ' },
  'Hà Tĩnh': { province34: 'Hà Tĩnh', region34: 'Bắc Trung Bộ' },
  'Quảng Bình': { province34: 'Quảng Trị', region34: 'Bắc Trung Bộ' },
  'Quảng Trị': { province34: 'Quảng Trị', region34: 'Bắc Trung Bộ' },
  'Thừa Thiên Huế': { province34: 'TP. Huế', region34: 'Bắc Trung Bộ' },

  // 4. Duyên hải Nam Trung Bộ và Tây Nguyên (6)
  'Quảng Nam': { province34: 'Đà Nẵng', region34: 'Duyên hải Nam Trung Bộ và Tây Nguyên' },
  'Đà Nẵng': { province34: 'Đà Nẵng', region34: 'Duyên hải Nam Trung Bộ và Tây Nguyên' },
  'Kon Tum': { province34: 'Quảng Ngãi', region34: 'Duyên hải Nam Trung Bộ và Tây Nguyên' },
  'Quảng Ngãi': { province34: 'Quảng Ngãi', region34: 'Duyên hải Nam Trung Bộ và Tây Nguyên' },
  'Bình Định': { province34: 'Gia Lai', region34: 'Duyên hải Nam Trung Bộ và Tây Nguyên' },
  'Gia Lai': { province34: 'Gia Lai', region34: 'Duyên hải Nam Trung Bộ và Tây Nguyên' },
  'Phú Yên': { province34: 'Đắk Lắk', region34: 'Duyên hải Nam Trung Bộ và Tây Nguyên' },
  'Đắk Lắk': { province34: 'Đắk Lắk', region34: 'Duyên hải Nam Trung Bộ và Tây Nguyên' },
  'Ninh Thuận': { province34: 'Khánh Hòa', region34: 'Duyên hải Nam Trung Bộ và Tây Nguyên' },
  'Khánh Hòa': { province34: 'Khánh Hòa', region34: 'Duyên hải Nam Trung Bộ và Tây Nguyên' },
  'Đắk Nông': { province34: 'Lâm Đồng', region34: 'Duyên hải Nam Trung Bộ và Tây Nguyên' },
  'Bình Thuận': { province34: 'Lâm Đồng', region34: 'Duyên hải Nam Trung Bộ và Tây Nguyên' },
  'Lâm Đồng': { province34: 'Lâm Đồng', region34: 'Duyên hải Nam Trung Bộ và Tây Nguyên' },

  // 5. Đông Nam Bộ (3)
  'Bình Phước': { province34: 'Đồng Nai', region34: 'Đông Nam Bộ' },
  'Đồng Nai': { province34: 'Đồng Nai', region34: 'Đông Nam Bộ' },
  'Long An': { province34: 'Tây Ninh', region34: 'Đông Nam Bộ' },
  'Tây Ninh': { province34: 'Tây Ninh', region34: 'Đông Nam Bộ' },
  'Bình Dương': { province34: 'TP. Hồ Chí Minh', region34: 'Đông Nam Bộ' },
  'Bà Rịa - Vũng Tàu': { province34: 'TP. Hồ Chí Minh', region34: 'Đông Nam Bộ' },
  'TP. Hồ Chí Minh': { province34: 'TP. Hồ Chí Minh', region34: 'Đông Nam Bộ' },

  // 6. Đồng bằng sông Cửu Long (5)
  'Tiền Giang': { province34: 'Đồng Tháp', region34: 'Đồng bằng sông Cửu Long' },
  'Đồng Tháp': { province34: 'Đồng Tháp', region34: 'Đồng bằng sông Cửu Long' },
  'Kiên Giang': { province34: 'An Giang', region34: 'Đồng bằng sông Cửu Long' },
  'An Giang': { province34: 'An Giang', region34: 'Đồng bằng sông Cửu Long' },
  'Bến Tre': { province34: 'Vĩnh Long', region34: 'Đồng bằng sông Cửu Long' },
  'Trà Vinh': { province34: 'Vĩnh Long', region34: 'Đồng bằng sông Cửu Long' },
  'Vĩnh Long': { province34: 'Vĩnh Long', region34: 'Đồng bằng sông Cửu Long' },
  'Sóc Trăng': { province34: 'Cần Thơ', region34: 'Đồng bằng sông Cửu Long' },
  'Hậu Giang': { province34: 'Cần Thơ', region34: 'Đồng bằng sông Cửu Long' },
  'Cần Thơ': { province34: 'Cần Thơ', region34: 'Đồng bằng sông Cửu Long' },
  'Bạc Liêu': { province34: 'Cà Mau', region34: 'Đồng bằng sông Cửu Long' },
  'Cà Mau': { province34: 'Cà Mau', region34: 'Đồng bằng sông Cửu Long' },
};

const MERGED_FROM_MAP: Record<string, string[]> = {};
for (const [oldProv, info] of Object.entries(PROVINCE_63_TO_34)) {
  if (!MERGED_FROM_MAP[info.province34]) {
    MERGED_FROM_MAP[info.province34] = [];
  }
  MERGED_FROM_MAP[info.province34].push(oldProv);
}

export function mapProvinceTo2025(oldProvince: string): { province: string; region: string } {
  const hit = PROVINCE_63_TO_34[oldProvince];
  if (hit) {
    return { province: hit.province34, region: hit.region34 };
  }
  return { province: oldProvince, region: 'Việt Nam' };
}

export function getMergedFrom(province34: string): string[] {
  return MERGED_FROM_MAP[province34] ?? [province34];
}

export function resolveProvinceNameForMode(province: string, mode: AdminMode): string {
  if (mode === '34') {
    return mapProvinceTo2025(province).province;
  }
  if (PROVINCE_63_TO_34[province]) return province;
  // Chuyển ngược từ tên 34 tỉnh (vd TP. Huế) về tên 63 tỉnh đầu tiên
  const list = MERGED_FROM_MAP[province];
  if (list && list.length > 0) {
    return list[list.length - 1];
  }
  return province;
}

export function transformTilesForAdminMode(tiles: HexTile[], mode: AdminMode): HexTile[] {
  if (mode === '63') return tiles;
  return tiles.map((tile) => {
    const mapped = PROVINCE_63_TO_34[tile.province];
    if (!mapped) return tile;
    return {
      ...tile,
      oldProvince: tile.province,
      oldRegion: tile.region,
      province: mapped.province34,
      region: mapped.region34,
    };
  });
}

function computeAvgElevByProvince(tiles: HexTile[]): Record<string, number> {
  const sums = new Map<string, { sum: number; count: number }>();
  for (const t of tiles) {
    // Archipelago tiles (Hoàng Sa, Trường Sa) have elev=0 and would dilute the mainland average.
    if (t.archipelago) continue;
    const cur = sums.get(t.province) ?? { sum: 0, count: 0 };
    cur.sum += t.elev;
    cur.count += 1;
    sums.set(t.province, cur);
  }
  const out: Record<string, number> = {};
  for (const [prov, v] of sums.entries()) {
    out[prov] = v.count > 0 ? Math.round(v.sum / v.count) : 0;
  }
  return out;
}

export function aggregateProvincesForAdminMode(
  provinces63: ProvinceSummary[],
  effectiveTiles: HexTile[],
  mode: AdminMode,
): ProvinceSummary[] {
  const elevMap = computeAvgElevByProvince(effectiveTiles);

  if (mode === '63') {
    return provinces63.map((p) => ({
      ...p,
      avgElev: elevMap[p.province] ?? 0,
    }));
  }

  const groups = new Map<string, { region: string; items: ProvinceSummary[] }>();
  for (const p of provinces63) {
    const mapped = mapProvinceTo2025(p.province);
    const existing = groups.get(mapped.province);
    if (existing) {
      existing.items.push(p);
    } else {
      groups.set(mapped.province, { region: mapped.region, items: [p] });
    }
  }

  const merged: ProvinceSummary[] = [];
  for (const [provName, { region, items }] of groups.entries()) {
    const totalHex = items.reduce((s, x) => s + x.hexCount, 0) || 1;
    const avgYields: HexYields = { pop: 0, prod: 0, food: 0, energy: 0, trade: 0 };
    const maxYields: HexYields = { pop: 0, prod: 0, food: 0, energy: 0, trade: 0 };

    for (const k of YIELD_LIST) {
      const weighted = items.reduce((s, x) => s + x.avgYields[k] * x.hexCount, 0);
      avgYields[k] = Math.round((weighted / totalHex) * 10) / 10;
      maxYields[k] = Math.max(...items.map((x) => x.maxYields[k]));
    }

    const lat = items.reduce((s, x) => s + x.center[0] * x.hexCount, 0) / totalHex;
    const lng = items.reduce((s, x) => s + x.center[1] * x.hexCount, 0) / totalHex;

    const featSet = new Set<string>();
    for (const item of items) {
      for (const f of item.topFeatures) {
        featSet.add(f);
        if (featSet.size >= 6) break;
      }
      if (featSet.size >= 6) break;
    }

    let mergedStats: ProvinceRealStats | undefined;
    const statsItems = items.map((x) => x.stats).filter((s): s is ProvinceRealStats => Boolean(s));
    if (statsItems.length === items.length && statsItems.length > 0) {
      const population = statsItems.reduce((s, x) => s + x.population, 0);
      const areaKm2 = Math.round(statsItems.reduce((s, x) => s + x.areaKm2, 0) * 10) / 10;
      const densityKm2 = areaKm2 > 0 ? Math.round((population / areaKm2) * 10) / 10 : 0;

      mergedStats = {
        population,
        popSharePct: 0,
        areaKm2,
        areaSharePct: 0,
        densityKm2,
        popRank: 1,
        areaRank: 1,
      };

      if (statsItems.every((x) => x.grdpBillionUsd !== undefined)) {
        const grdpBillionUsd =
          Math.round(statsItems.reduce((s, x) => s + (x.grdpBillionUsd ?? 0), 0) * 100) / 100;
        mergedStats.grdpBillionUsd = grdpBillionUsd;
        mergedStats.grdpSharePct = 0;
        if (population > 0) {
          mergedStats.grdpPerCapitaUsd = Math.round((grdpBillionUsd * 1_000_000_000) / population);
        }
      }
      if (statsItems.every((x) => x.grdpPerCapitaMvnd !== undefined) && population > 0) {
        const totalMvnd = statsItems.reduce(
          (s, x) => s + (x.grdpPerCapitaMvnd ?? 0) * x.population,
          0,
        );
        mergedStats.grdpPerCapitaMvnd = Math.round((totalMvnd / population) * 10) / 10;
      }
      if (statsItems.every((x) => x.hdi !== undefined) && population > 0) {
        const weightedHdi = statsItems.reduce((s, x) => s + (x.hdi ?? 0) * x.population, 0);
        mergedStats.hdi = Math.round((weightedHdi / population) * 1000) / 1000;
      }
      if (statsItems.every((x) => x.urbanRatePct !== undefined) && population > 0) {
        const weightedUrban = statsItems.reduce(
          (s, x) => s + (x.urbanRatePct ?? 0) * x.population,
          0,
        );
        mergedStats.urbanRatePct = Math.round((weightedUrban / population) * 10) / 10;
      }
    }

    merged.push({
      province: provName,
      region,
      center: [lat, lng],
      hexCount: totalHex,
      avgYields,
      maxYields,
      ranks: { pop: 1, prod: 1, food: 1, energy: 1, trade: 1 },
      topFeatures: Array.from(featSet),
      avgElev: elevMap[provName] ?? 0,
      mergedFrom: items.map((x) => x.province),
      stats: mergedStats,
    });
  }

  // Re-rank all 34 provinces across 5 yields
  for (const k of YIELD_LIST) {
    const sorted = [...merged].sort(
      (a, b) =>
        b.avgYields[k] - a.avgYields[k] ||
        b.maxYields[k] - a.maxYields[k] ||
        a.province.localeCompare(b.province, 'vi'),
    );
    sorted.forEach((p, idx) => {
      p.ranks[k] = idx + 1;
    });
  }

  // Recompute national shares and real-stat ranks across all 34 provinces
  const withStats = merged.filter((p): p is ProvinceSummary & { stats: ProvinceRealStats } =>
    Boolean(p.stats),
  );
  if (withStats.length > 0) {
    const totalPop = withStats.reduce((s, p) => s + p.stats.population, 0) || 1;
    const totalArea = withStats.reduce((s, p) => s + p.stats.areaKm2, 0) || 1;
    const totalGrdp = withStats.reduce((s, p) => s + (p.stats.grdpBillionUsd ?? 0), 0);

    for (const p of withStats) {
      p.stats.popSharePct = Math.round((p.stats.population / totalPop) * 10000) / 100;
      p.stats.areaSharePct = Math.round((p.stats.areaKm2 / totalArea) * 10000) / 100;
      if (totalGrdp > 0 && p.stats.grdpBillionUsd !== undefined) {
        p.stats.grdpSharePct = Math.round((p.stats.grdpBillionUsd / totalGrdp) * 10000) / 100;
      }
    }

    [...withStats]
      .sort((a, b) => b.stats.population - a.stats.population)
      .forEach((p, idx) => {
        p.stats.popRank = idx + 1;
      });
    [...withStats]
      .sort((a, b) => b.stats.areaKm2 - a.stats.areaKm2)
      .forEach((p, idx) => {
        p.stats.areaRank = idx + 1;
      });
    if (withStats.every((p) => p.stats.grdpPerCapitaUsd !== undefined)) {
      [...withStats]
        .sort((a, b) => (b.stats.grdpPerCapitaUsd ?? 0) - (a.stats.grdpPerCapitaUsd ?? 0))
        .forEach((p, idx) => {
          p.stats.grdpPerCapitaRank = idx + 1;
        });
    }
    if (withStats.every((p) => p.stats.hdi !== undefined)) {
      [...withStats]
        .sort((a, b) => (b.stats.hdi ?? 0) - (a.stats.hdi ?? 0))
        .forEach((p, idx) => {
          p.stats.hdiRank = idx + 1;
        });
    }
  }

  return merged;
}

export function transformBordersForAdminMode(
  borders: ProvinceBordersGeoJson | null,
  mode: AdminMode,
): ProvinceBordersGeoJson | null {
  if (!borders || mode === '63') return borders;
  return {
    ...borders,
    features: borders.features.map((feat) => {
      const mapped = PROVINCE_63_TO_34[feat.properties.province];
      if (!mapped) return feat;
      return {
        ...feat,
        properties: {
          ...feat.properties,
          province: mapped.province34,
          region: mapped.region34,
        },
      };
    }),
  };
}

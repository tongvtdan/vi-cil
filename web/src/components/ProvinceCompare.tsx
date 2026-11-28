import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Globe2,
  Home,
  Navigation,
  Scale,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  AdminMode,
  AppMode,
  HexTile,
  HexYields,
  ProvinceSummary,
  YieldKey,
} from '../types/hex';
import { REGION_PROFILES } from '../data/regionProfiles';
import {
  LAYER_META,
  STUDENT_YIELD_LABELS,
  YIELD_KEYS,
  formatAreaVi,
  formatDensityVi,
  formatPopulationVi,
} from '../utils/mapMeta';

interface ProvinceCompareProps {
  open: boolean;
  onClose: () => void;
  provinces: ProvinceSummary[];
  tiles: HexTile[];
  appMode: AppMode;
  adminMode: AdminMode;
  homeProvince: string | null;
  initialProvinceA?: string | null;
  initialProvinceB?: string | null;
  onFlyProvince: (province: string) => void;
}

interface RegionAggregate {
  region: string;
  provinceCount: number;
  hexCount: number;
  avgElev: number;
  avgYields: HexYields;
  population?: number;
  popSharePct?: number;
  areaKm2?: number;
  areaSharePct?: number;
  densityKm2?: number;
}

export function ProvinceCompare({
  open,
  onClose,
  provinces,
  tiles,
  appMode,
  adminMode,
  homeProvince,
  initialProvinceA,
  initialProvinceB,
  onFlyProvince,
}: ProvinceCompareProps) {
  const [compareTab, setCompareTab] = useState<'provinces' | 'regions'>('provinces');

  const sortedProvinces = useMemo(
    () => [...provinces].sort((a, b) => a.province.localeCompare(b.province, 'vi')),
    [provinces],
  );

  const regionAggregates = useMemo<RegionAggregate[]>(() => {
    const groups = new Map<string, ProvinceSummary[]>();
    for (const p of provinces) {
      const list = groups.get(p.region) ?? [];
      list.push(p);
      groups.set(p.region, list);
    }
    const elevByRegion = new Map<string, { sum: number; count: number }>();
    for (const t of tiles) {
      if (t.archipelago) continue; // elev=0 offshore tiles would dilute the regional average
      const cur = elevByRegion.get(t.region) ?? { sum: 0, count: 0 };
      cur.sum += t.elev;
      cur.count += 1;
      elevByRegion.set(t.region, cur);
    }

    const nationalPop = provinces.reduce((s, p) => s + (p.stats?.population ?? 0), 0);
    const nationalArea = provinces.reduce((s, p) => s + (p.stats?.areaKm2 ?? 0), 0);

    return Array.from(groups.entries()).map(([region, items]) => {
      const totalHex = items.reduce((s, x) => s + x.hexCount, 0) || 1;
      const avgYields: HexYields = { pop: 0, prod: 0, food: 0, energy: 0, trade: 0 };
      for (const k of YIELD_KEYS) {
        const weighted = items.reduce((s, x) => s + x.avgYields[k] * x.hexCount, 0);
        avgYields[k] = Math.round((weighted / totalHex) * 10) / 10;
      }
      const elevStats = elevByRegion.get(region);
      const avgElev = elevStats && elevStats.count > 0 ? Math.round(elevStats.sum / elevStats.count) : 0;
      const hasStats = items.every((x) => x.stats);
      const population = hasStats
        ? items.reduce((s, x) => s + (x.stats?.population ?? 0), 0)
        : undefined;
      const areaKm2 = hasStats
        ? Math.round(items.reduce((s, x) => s + (x.stats?.areaKm2 ?? 0), 0) * 10) / 10
        : undefined;
      return {
        region,
        provinceCount: items.length,
        hexCount: totalHex,
        avgElev,
        avgYields,
        population,
        popSharePct:
          population !== undefined && nationalPop > 0
            ? Math.round((population / nationalPop) * 1000) / 10
            : undefined,
        areaKm2,
        areaSharePct:
          areaKm2 !== undefined && nationalArea > 0
            ? Math.round((areaKm2 / nationalArea) * 1000) / 10
            : undefined,
        densityKm2:
          population !== undefined && areaKm2 && areaKm2 > 0
            ? Math.round((population / areaKm2) * 10) / 10
            : undefined,
      };
    });
  }, [provinces, tiles]);

  const [provAName, setProvAName] = useState<string>('Hà Nội');
  const [provBName, setProvBName] = useState<string>('TP. Hồ Chí Minh');
  const [regAName, setRegAName] = useState<string>('Đồng bằng sông Hồng');
  const [regBName, setRegBName] = useState<string>('Đồng bằng sông Cửu Long');

  useEffect(() => {
    if (!open || sortedProvinces.length === 0) return;
    if (initialProvinceA && sortedProvinces.some((p) => p.province === initialProvinceA)) {
      setProvAName(initialProvinceA);
    } else if (!sortedProvinces.some((p) => p.province === provAName)) {
      setProvAName(sortedProvinces[0].province);
    }

    if (initialProvinceB && sortedProvinces.some((p) => p.province === initialProvinceB)) {
      setProvBName(initialProvinceB);
    } else if (!sortedProvinces.some((p) => p.province === provBName)) {
      const alt = sortedProvinces.find((p) => p.province !== (initialProvinceA ?? sortedProvinces[0].province));
      setProvBName((alt ?? sortedProvinces[0]).province);
    } else if (
      initialProvinceA &&
      initialProvinceA === provBName &&
      sortedProvinces.length > 1
    ) {
      const alt = sortedProvinces.find((p) => p.province !== initialProvinceA);
      if (alt) setProvBName(alt.province);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialProvinceA, initialProvinceB, sortedProvinces]);

  useEffect(() => {
    if (regionAggregates.length === 0) return;
    if (!regionAggregates.some((r) => r.region === regAName)) {
      setRegAName(regionAggregates[0].region);
    }
    if (!regionAggregates.some((r) => r.region === regBName)) {
      setRegBName((regionAggregates[1] ?? regionAggregates[0]).region);
    }
  }, [regionAggregates, regAName, regBName]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || sortedProvinces.length === 0) return null;

  const provA =
    sortedProvinces.find((p) => p.province === provAName) ?? sortedProvinces[0];
  const provB =
    sortedProvinces.find((p) => p.province === provBName) ??
    sortedProvinces[1] ??
    sortedProvinces[0];

  const aWins = YIELD_KEYS.filter((k) => provA.avgYields[k] > provB.avgYields[k]).length;
  const bWins = YIELD_KEYS.filter((k) => provB.avgYields[k] > provA.avgYields[k]).length;

  const regA = regionAggregates.find((r) => r.region === regAName) ?? regionAggregates[0];
  const regB =
    regionAggregates.find((r) => r.region === regBName) ??
    regionAggregates[1] ??
    regionAggregates[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="So sánh Địa phương & Vùng kinh tế"
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#070d14]/75 backdrop-blur-sm p-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl border border-[#d4af37]/60 bg-[#141d24] shadow-2xl overflow-hidden"
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#8b6b1c] via-[#d4af37] to-[#8b6b1c]" />

        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#d4af37]/25 px-4 py-3">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-[#d4af37]" />
            <h2 className="font-display text-sm sm:text-base font-bold tracking-wider text-[#f3dca0]">
              SO SÁNH ĐỊA PHƯƠNG &amp; VÙNG ({adminMode === '34' ? '34 TỈNH' : '63 TỈNH'})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ so sánh"
            className="rounded-md border border-slate-700 bg-[#1a242d] p-1 text-slate-300 hover:border-[#d4af37] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center gap-1.5 border-b border-slate-800 bg-[#0b1116]/60 px-4 py-2">
          <button
            type="button"
            onClick={() => setCompareTab('provinces')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              compareTab === 'provinces'
                ? 'border-[#d4af37] bg-[#1a242d] text-[#f6e3a1]'
                : 'border-transparent text-slate-300 hover:bg-[#1a242d]/60 hover:text-white'
            }`}
          >
            <Scale className="h-3.5 w-3.5 text-[#d4af37]" />
            <span>So sánh Tỉnh/Thành</span>
          </button>
          <button
            type="button"
            onClick={() => setCompareTab('regions')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              compareTab === 'regions'
                ? 'border-[#d4af37] bg-[#1a242d] text-[#f6e3a1]'
                : 'border-transparent text-slate-300 hover:bg-[#1a242d]/60 hover:text-white'
            }`}
          >
            <Globe2 className="h-3.5 w-3.5 text-[#d4af37]" />
            <span>So sánh 2 Vùng kinh tế</span>
          </button>
        </div>

        <div className="civ-scroll overflow-y-auto p-4 space-y-4">
          {compareTab === 'provinces' ? (
            <>
              {homeProvince && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/30 px-3 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-emerald-200">
                    <Home className="h-3.5 w-3.5 text-emerald-400" />
                    Địa phương em đã ghim: <strong>{homeProvince}</strong>
                  </span>
                  {provA.province !== homeProvince && (
                    <button
                      type="button"
                      onClick={() => setProvAName(homeProvince)}
                      className="rounded border border-emerald-400/50 bg-[#0b1116] px-2 py-0.5 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-950/70 cursor-pointer"
                    >
                      Đặt làm Tỉnh 1
                    </button>
                  )}
                </div>
              )}

              {/* Selectors */}
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <select
                  aria-label="Chọn tỉnh thứ nhất"
                  value={provA.province}
                  onChange={(e) => setProvAName(e.target.value)}
                  className="w-full rounded-lg border border-[#d4af37]/45 bg-[#0b1116] px-2.5 py-2 text-xs font-semibold text-[#f6e3a1] focus:border-[#d4af37] focus:outline-none"
                >
                  {sortedProvinces.map((p) => (
                    <option key={p.province} value={p.province}>
                      {p.province}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setProvAName(provB.province);
                    setProvBName(provA.province);
                  }}
                  aria-label="Đổi vị trí 2 tỉnh"
                  className="rounded-lg border border-[#d4af37]/40 bg-[#1a242d] p-2 text-[#d4af37] hover:border-[#d4af37] cursor-pointer"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                </button>

                <select
                  aria-label="Chọn tỉnh thứ hai"
                  value={provB.province}
                  onChange={(e) => setProvBName(e.target.value)}
                  className="w-full rounded-lg border border-[#d4af37]/45 bg-[#0b1116] px-2.5 py-2 text-xs font-semibold text-[#f6e3a1] focus:border-[#d4af37] focus:outline-none"
                >
                  {sortedProvinces.map((p) => (
                    <option key={p.province} value={p.province}>
                      {p.province}
                    </option>
                  ))}
                </select>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-2 gap-3">
                {[provA, provB].map((prov, idx) => (
                  <div
                    key={`${prov.province}-${idx}`}
                    className="rounded-lg border border-slate-700/80 bg-[#1a242d]/85 p-3 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[#f6e3a1]">{prov.province}</div>
                        <div className="text-[11px] text-slate-400">{prov.region}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onFlyProvince(prov.province);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 rounded border border-[#d4af37]/40 bg-[#0b1116] px-2 py-1 text-[10px] text-[#f3dca0] hover:border-[#d4af37] cursor-pointer shrink-0"
                      >
                        <Navigation className="h-3 w-3 text-[#d4af37]" />
                        <span>Xem bản đồ</span>
                      </button>
                    </div>
                    <div className="text-[11px] text-slate-300">
                      {prov.stats ? (
                        <>
                          Dân số: <strong className="text-amber-300">{formatPopulationVi(prov.stats.population)}</strong> ({prov.stats.popSharePct}% VN)
                          <br />
                          Diện tích: <strong>{formatAreaVi(prov.stats.areaKm2)}</strong> ({prov.stats.areaSharePct}% VN) · Cao TB: <strong>{prov.avgElev ?? 0} m</strong>
                        </>
                      ) : (
                        <>
                          Quy mô: <strong>{prov.hexCount}</strong> ô bản đồ (~
                          {(prov.hexCount * 36).toLocaleString('vi-VN')} km²) · Cao TB:{' '}
                          <strong>{prov.avgElev ?? 0} m</strong>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Real GSO Stats Head-to-Head */}
              {provA.stats && provB.stats && (
                <div className="rounded-lg border border-[#d4af37]/35 bg-[#0b1116]/75 p-3 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#f3dca0]">
                    Số liệu Thực tế (GSO)
                  </p>
                  <div className="divide-y divide-slate-800/80 text-xs">
                    {[
                      {
                        label: 'Dân số (% cả nước)',
                        aVal: provA.stats.population,
                        bVal: provB.stats.population,
                        aText: `${formatPopulationVi(provA.stats.population)} (${provA.stats.popSharePct}%)`,
                        bText: `${formatPopulationVi(provB.stats.population)} (${provB.stats.popSharePct}%)`,
                      },
                      {
                        label: 'Diện tích (% cả nước)',
                        aVal: provA.stats.areaKm2,
                        bVal: provB.stats.areaKm2,
                        aText: `${formatAreaVi(provA.stats.areaKm2)} (${provA.stats.areaSharePct}%)`,
                        bText: `${formatAreaVi(provB.stats.areaKm2)} (${provB.stats.areaSharePct}%)`,
                      },
                      {
                        label: 'Mật độ dân số',
                        aVal: provA.stats.densityKm2,
                        bVal: provB.stats.densityKm2,
                        aText: formatDensityVi(provA.stats.densityKm2),
                        bText: formatDensityVi(provB.stats.densityKm2),
                      },
                      ...(provA.stats.grdpPerCapitaUsd !== undefined &&
                      provB.stats.grdpPerCapitaUsd !== undefined
                        ? [
                            {
                              label: 'Thu nhập bình quân – GRDP/người (năm)',
                              aVal: provA.stats.grdpPerCapitaUsd,
                              bVal: provB.stats.grdpPerCapitaUsd,
                              aText: `$${provA.stats.grdpPerCapitaUsd.toLocaleString('en-US')}`,
                              bText: `$${provB.stats.grdpPerCapitaUsd.toLocaleString('en-US')}`,
                            },
                          ]
                        : []),
                      ...(provA.stats.urbanRatePct !== undefined &&
                      provB.stats.urbanRatePct !== undefined
                        ? [
                            {
                              label: 'Tỷ lệ đô thị hóa',
                              aVal: provA.stats.urbanRatePct,
                              bVal: provB.stats.urbanRatePct,
                              aText: `${provA.stats.urbanRatePct}%`,
                              bText: `${provB.stats.urbanRatePct}%`,
                            },
                          ]
                        : []),
                      ...(provA.stats.hdi !== undefined && provB.stats.hdi !== undefined
                        ? [
                            {
                              label: 'Chỉ số HDI',
                              aVal: provA.stats.hdi,
                              bVal: provB.stats.hdi,
                              aText: provA.stats.hdi.toFixed(3),
                              bText: provB.stats.hdi.toFixed(3),
                            },
                          ]
                        : []),
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-1.5"
                      >
                        <span
                          className={`font-semibold tabular-nums ${
                            row.aVal > row.bVal ? 'text-[#f6e3a1]' : 'text-slate-300'
                          }`}
                        >
                          {row.aText}
                        </span>
                        <span className="text-[11px] text-slate-400 text-center">{row.label}</span>
                        <span
                          className={`font-semibold tabular-nums text-right ${
                            row.bVal > row.aVal ? 'text-[#f6e3a1]' : 'text-slate-300'
                          }`}
                        >
                          {row.bText}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5 Yield Bars Comparison */}
              <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0b1116]/65 p-3">
                <p className="text-[10px] uppercase tracking-wider text-slate-400">
                  So sánh điểm các chỉ số (0–100)
                </p>
                {YIELD_KEYS.map((key: YieldKey) => {
                  const meta = LAYER_META[key];
                  const label =
                    appMode === 'explorer' ? STUDENT_YIELD_LABELS[key].label : meta.label;
                  const valA = Math.round(provA.avgYields[key]);
                  const valB = Math.round(provB.avgYields[key]);
                  const winA = valA > valB;
                  const winB = valB > valA;

                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span
                          className={`font-bold tabular-nums ${
                            winA ? 'text-[#f6e3a1]' : 'text-slate-300'
                          }`}
                        >
                          {valA}{' '}
                          <span className="text-[10px] font-normal text-slate-400">
                            (#{provA.ranks[key]}/{provinces.length})
                          </span>
                        </span>
                        <span className="text-[11px] font-medium text-slate-200">{label}</span>
                        <span
                          className={`font-bold tabular-nums ${
                            winB ? 'text-[#f6e3a1]' : 'text-slate-300'
                          }`}
                        >
                          <span className="text-[10px] font-normal text-slate-400">
                            (#{provB.ranks[key]}/{provinces.length})
                          </span>{' '}
                          {valB}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        <div className="flex justify-end h-2 rounded-l-full bg-[#141d24] overflow-hidden">
                          <div
                            className="h-full rounded-l-full transition-all duration-300"
                            style={{
                              width: `${valA}%`,
                              backgroundColor: meta.accent,
                              opacity: winB ? 0.5 : 1,
                            }}
                          />
                        </div>
                        <div className="flex justify-start h-2 rounded-r-full bg-[#141d24] overflow-hidden">
                          <div
                            className="h-full rounded-r-full transition-all duration-300"
                            style={{
                              width: `${valB}%`,
                              backgroundColor: meta.accent,
                              opacity: winA ? 0.5 : 1,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Notable Features */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[provA, provB].map((prov, idx) => (
                  <div
                    key={`${prov.province}-feats-${idx}`}
                    className="rounded-lg border border-slate-800 bg-[#1a242d]/60 p-2.5"
                  >
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      Công trình tiêu biểu · {prov.province}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {prov.topFeatures.slice(0, 4).map((feat) => (
                        <span
                          key={feat}
                          className="rounded border border-slate-700 bg-[#0b1116]/85 px-1.5 py-0.5 text-[10px] text-slate-200"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Insight */}
              <div className="rounded-lg border border-[#d4af37]/35 bg-[#d4af37]/10 px-3 py-2 text-xs text-[#f3dca0]">
                {provA.province === provB.province ? (
                  <>
                    Bạn đang chọn cùng một địa phương (<strong>{provA.province}</strong>) — hãy
                    chọn tỉnh/thành thứ 2 khác để đối chiếu.
                  </>
                ) : aWins === bWins ? (
                  <>
                    Nhận xét nhanh: <strong>{provA.province}</strong> và{' '}
                    <strong>{provB.province}</strong> cân bằng khi mỗi địa phương nhỉnh hơn ở{' '}
                    <strong>{aWins}/5</strong> chỉ số, thể hiện thế mạnh bổ trợ lẫn nhau giữa hai vùng.
                  </>
                ) : (
                  <>
                    Nhận xét nhanh: <strong>{provA.province}</strong> nhỉnh hơn ở{' '}
                    <strong>{aWins}/5</strong> chỉ số, còn <strong>{provB.province}</strong> nhỉnh
                    hơn ở <strong>{bWins}/5</strong> chỉ số — phản ánh thế mạnh địa lý và hạ tầng
                    đặc thù của từng vùng.
                  </>
                )}
              </div>
            </>
          ) : (
            regA &&
            regB && (
              <>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <select
                    aria-label="Chọn vùng thứ nhất"
                    value={regA.region}
                    onChange={(e) => setRegAName(e.target.value)}
                    className="w-full rounded-lg border border-[#d4af37]/45 bg-[#0b1116] px-2.5 py-2 text-xs font-semibold text-[#f6e3a1] focus:border-[#d4af37] focus:outline-none"
                  >
                    {regionAggregates.map((r) => (
                      <option key={r.region} value={r.region}>
                        {r.region}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => {
                      setRegAName(regB.region);
                      setRegBName(regA.region);
                    }}
                    aria-label="Đổi vị trí 2 vùng"
                    className="rounded-lg border border-[#d4af37]/40 bg-[#1a242d] p-2 text-[#d4af37] hover:border-[#d4af37] cursor-pointer"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                  </button>

                  <select
                    aria-label="Chọn vùng thứ hai"
                    value={regB.region}
                    onChange={(e) => setRegBName(e.target.value)}
                    className="w-full rounded-lg border border-[#d4af37]/45 bg-[#0b1116] px-2.5 py-2 text-xs font-semibold text-[#f6e3a1] focus:border-[#d4af37] focus:outline-none"
                  >
                    {regionAggregates.map((r) => (
                      <option key={r.region} value={r.region}>
                        {r.region}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Region Summary Cards */}
                <div className="grid grid-cols-2 gap-3">
                  {[regA, regB].map((reg, idx) => (
                    <div
                      key={`${reg.region}-${idx}`}
                      className="rounded-lg border border-slate-700/80 bg-[#1a242d]/85 p-3 space-y-1"
                    >
                      <div className="text-xs font-bold text-[#f6e3a1]">{reg.region}</div>
                      <div className="text-[11px] text-slate-300">
                        <strong>{reg.provinceCount}</strong> tỉnh/thành ·{' '}
                        <strong>{reg.hexCount.toLocaleString('vi-VN')}</strong> ô bản đồ
                      </div>
                      {reg.population !== undefined && reg.areaKm2 !== undefined && (
                        <div className="text-[11px] text-slate-200 space-y-0.5">
                          <div>
                            Dân số: <strong className="text-amber-300">{formatPopulationVi(reg.population)}</strong>
                            {reg.popSharePct !== undefined ? ` (${reg.popSharePct}% VN)` : ''}
                          </div>
                          <div>
                            Diện tích: <strong>{formatAreaVi(reg.areaKm2)}</strong>
                            {reg.areaSharePct !== undefined ? ` (${reg.areaSharePct}% VN)` : ''}
                            {reg.densityKm2 !== undefined ? ` · ${formatDensityVi(reg.densityKm2)}` : ''}
                          </div>
                        </div>
                      )}
                      <div className="text-[11px] text-emerald-300">
                        Độ cao trung bình: <strong>{reg.avgElev} m</strong>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 5 Yield Bars for Regions */}
                <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0b1116]/65 p-3">
                  {YIELD_KEYS.map((key: YieldKey) => {
                    const meta = LAYER_META[key];
                    const label =
                      appMode === 'explorer' ? STUDENT_YIELD_LABELS[key].label : meta.label;
                    const valA = Math.round(regA.avgYields[key]);
                    const valB = Math.round(regB.avgYields[key]);
                    const winA = valA > valB;
                    const winB = valB > valA;

                    return (
                      <div key={key} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span
                            className={`font-bold tabular-nums ${
                              winA ? 'text-[#f6e3a1]' : 'text-slate-300'
                            }`}
                          >
                            {valA}
                          </span>
                          <span className="text-[11px] font-medium text-slate-200">{label}</span>
                          <span
                            className={`font-bold tabular-nums ${
                              winB ? 'text-[#f6e3a1]' : 'text-slate-300'
                            }`}
                          >
                            {valB}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <div className="flex justify-end h-2 rounded-l-full bg-[#141d24] overflow-hidden">
                            <div
                              className="h-full rounded-l-full transition-all duration-300"
                              style={{
                                width: `${valA}%`,
                                backgroundColor: meta.accent,
                                opacity: winB ? 0.5 : 1,
                              }}
                            />
                          </div>
                          <div className="flex justify-start h-2 rounded-r-full bg-[#141d24] overflow-hidden">
                            <div
                              className="h-full rounded-r-full transition-all duration-300"
                              style={{
                                width: `${valB}%`,
                                backgroundColor: meta.accent,
                                opacity: winA ? 0.5 : 1,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Strengths & Challenges (Địa lí 9 & 12) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[regA, regB].map((reg, idx) => {
                    const profile = REGION_PROFILES[reg.region];
                    if (!profile) return null;
                    return (
                      <div
                        key={`${reg.region}-profile-${idx}`}
                        className="rounded-lg border border-slate-700/80 bg-[#1a242d]/70 p-3 space-y-2"
                      >
                        <h4 className="text-xs font-bold text-[#f6e3a1]">{reg.region}</h4>
                        <p className="text-[11px] leading-relaxed text-slate-300">
                          {profile.summary}
                        </p>
                        <div className="space-y-1">
                          <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-300">
                            <Sparkles className="h-3 w-3" />
                            Thế mạnh nổi bật
                          </p>
                          <ul className="list-disc pl-4 space-y-0.5 text-[10px] text-slate-200">
                            {profile.strengths.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="space-y-1">
                          <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-amber-300">
                            <AlertTriangle className="h-3 w-3" />
                            Hạn chế &amp; Thiên tai
                          </p>
                          <ul className="list-disc pl-4 space-y-0.5 text-[10px] text-slate-300">
                            {profile.challenges.map((c) => (
                              <li key={c}>{c}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}

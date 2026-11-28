import { useEffect, useRef } from 'react';
import {
  ArrowRight,
  Clock,
  Compass,
  Heart,
  Home,
  Landmark,
  Lightbulb,
  LocateFixed,
  MapPin,
  Mountain,
  Plane,
  Route,
  Scale,
  X,
} from 'lucide-react';
import type {
  AdminMode,
  AppMode,
  FlightRoutePlan,
  HexTile,
  HexYields,
  HistoricalSite,
  ProvinceSummary,
  VietnamAirport,
  YieldKey,
} from '../types/hex';
import { CATEGORY_LABELS_VI, ERA_META, HISTORICAL_SITES } from '../data/historySites';
import { VIETNAM_AIRPORTS, formatFlightDurationVi } from '../data/airports';
import { mapProvinceTo2025 } from '../data/admin2025';
import {
  LAYER_META,
  STUDENT_YIELD_LABELS,
  TERRAIN_LABELS_VI,
  YIELD_KEYS,
  formatAreaVi,
  formatDensityVi,
  formatPopulationVi,
} from '../utils/mapMeta';

interface TileInspectorProps {
  tile: HexTile | null;
  provinceSummary: ProvinceSummary | null;
  selectedSite: HistoricalSite | null;
  homeProvince: string | null;
  totalProvinces: number;
  adminMode: AdminMode;
  nationalAvg: HexYields;
  appMode: AppMode;
  flightPlan: FlightRoutePlan | null;
  flightOverlayOpen: boolean;
  flightTargetLabel: string;
  onToggleFlightPlan: () => void;
  onChangeFlightOrigin: (iata: string) => void;
  onZoomToAirport: (airport: VietnamAirport) => void;
  onFitFlightCorridor: () => void;
  onCompareProvince: (province: string) => void;
  onCompareWithHome: (province: string) => void;
  onToggleHomeProvince: (province: string) => void;
  onSelectSite: (site: HistoricalSite) => void;
  onClose: () => void;
}

function buildCausalReasons(
  tile: HexTile | null,
  provinceSummary: ProvinceSummary | null,
  yields: HexYields,
  regionName: string,
): string[] {
  const reasons: string[] = [];
  const allFeatures = [
    ...(tile?.features ?? []),
    ...(provinceSummary?.topFeatures ?? []),
  ].join(' ').toLowerCase();

  if (tile?.archipelago) {
    reasons.push(
      `${tile.archipelago} là vùng biển đảo tiền tiêu trên Biển Đông, có giá trị chiến lược về giao thương hàng hải và ngư trường.`,
    );
  }
  if (yields.food >= 70) {
    reasons.push(
      `Điểm Lúa gạo cao (${yields.food}/100) nhờ địa hình ${regionName} nhiều phù sa màu mỡ, đất bằng phẳng và mạng lưới sông ngòi–kênh rạch dày đặc.`,
    );
  }
  if (yields.energy >= 55) {
    if (allFeatures.includes('thủy điện') || allFeatures.includes('thuỷ điện')) {
      reasons.push(
        `Điểm Điện lực đạt ${yields.energy}/100 nhờ địa hình dốc kết hợp sông lớn thuận lợi xây dựng nhà máy thủy điện.`,
      );
    } else if (allFeatures.includes('mặt trời') || allFeatures.includes('gió')) {
      reasons.push(
        `Điểm Điện lực đạt ${yields.energy}/100 nhờ bức xạ nắng và gió ven biển mạnh, tập trung các trang trại điện mặt trời & điện gió.`,
      );
    } else {
      reasons.push(
        `Điểm Điện lực đạt ${yields.energy}/100 nhờ có nguồn phát điện và lưới truyền tải công suất lớn trong khu vực.`,
      );
    }
  }
  if (yields.prod >= 55) {
    reasons.push(
      `Điểm Nhà máy & KCN cao (${yields.prod}/100) do tập trung nhiều khu công nghiệp, cụm sản xuất và trục giao thông hàng hóa.`,
    );
  }
  if (yields.trade >= 45) {
    reasons.push(
      `Điểm Cảng & Sân bay đạt ${yields.trade}/100 nhờ kết nối gần cảng biển, sân bay, cửa khẩu hoặc cao tốc liên vùng.`,
    );
  }
  if (yields.pop >= 65) {
    reasons.push(
      `Mật độ Dân cư cao (${yields.pop}/100) phản ánh vùng đô thị hóa nhanh hoặc vùng đồng bằng đông đúc dân sinh sống.`,
    );
  }

  if (reasons.length === 0) {
    const terrainLabel = tile ? (TERRAIN_LABELS_VI[tile.terrain] ?? tile.terrain) : regionName;
    reasons.push(
      `Vùng có địa hình ${terrainLabel.toLowerCase()} tại ${regionName}, mật độ công trình hạ tầng công nghiệp còn thưa nên giữ cảnh quan tự nhiên.`,
    );
  }
  return reasons.slice(0, 3);
}

export function TileInspector({
  tile,
  provinceSummary,
  selectedSite,
  homeProvince,
  totalProvinces,
  adminMode,
  nationalAvg,
  appMode,
  flightPlan,
  flightOverlayOpen,
  flightTargetLabel,
  onToggleFlightPlan,
  onChangeFlightOrigin,
  onZoomToAirport,
  onFitFlightCorridor,
  onCompareProvince,
  onCompareWithHome,
  onToggleHomeProvince,
  onSelectSite,
  onClose,
}: TileInspectorProps) {
  const flightCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (flightOverlayOpen && flightCardRef.current) {
      flightCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [flightOverlayOpen]);

  if (!tile && !provinceSummary && !selectedSite) return null;

  const rawProvince = selectedSite?.province ?? tile?.province ?? provinceSummary?.province ?? '';
  const provinceName =
    adminMode === '34' && provinceSummary
      ? provinceSummary.province
      : adminMode === '34'
        ? mapProvinceTo2025(rawProvince).province
        : rawProvince;
  const regionName = tile?.region ?? provinceSummary?.region ?? '';
  const isHome = Boolean(provinceName && homeProvince === provinceName);
  const provinceSites = HISTORICAL_SITES.filter((s) =>
    adminMode === '34'
      ? mapProvinceTo2025(s.province).province === provinceName
      : s.province === provinceName,
  );
  const displayYields: HexYields = tile
    ? tile.yields
    : provinceSummary
      ? {
          pop: Math.round(provinceSummary.avgYields.pop),
          prod: Math.round(provinceSummary.avgYields.prod),
          food: Math.round(provinceSummary.avgYields.food),
          energy: Math.round(provinceSummary.avgYields.energy),
          trade: Math.round(provinceSummary.avgYields.trade),
        }
      : { pop: 0, prod: 0, food: 0, energy: 0, trade: 0 };

  return (
    <aside className="civ-scroll fixed right-0 top-[42px] bottom-0 z-20 w-full sm:w-[344px] overflow-y-auto border-l border-[#8e7645] bg-[#121a24]/97 shadow-2xl backdrop-blur-md">
      {/* Top brass accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-[#8b6b1c] via-[#d4af37] to-[#8b6b1c]" />

      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#d4af37]">
              {selectedSite
                ? 'Di tích Lịch sử & Văn hóa'
                : tile
                  ? 'Thông tin ô lục giác'
                  : 'Tổng quan Tỉnh/Thành'}
            </p>
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="font-display text-lg font-bold text-[#f6e3a1] leading-snug">
                {provinceName}
              </h2>
              {isHome && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/60 bg-emerald-950/70 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <Home className="h-2.5 w-2.5" />
                  Địa phương em
                </span>
              )}
            </div>
            {regionName && <p className="text-xs text-slate-300">{regionName}</p>}
            {provinceSummary?.mergedFrom && provinceSummary.mergedFrom.length > 1 && (
              <p className="text-[11px] text-amber-200/85 mt-0.5">
                Hợp nhất (NQ 202/2025): {provinceSummary.mergedFrom.join(' + ')}
              </p>
            )}
            {tile?.oldProvince && tile.oldProvince !== provinceName && (
              <p className="text-[11px] text-slate-400 mt-0.5">
                Địa bàn trước 2025: {tile.oldProvince}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {provinceName && (
              <button
                type="button"
                onClick={() => onToggleHomeProvince(provinceName)}
                title={
                  isHome
                    ? `Bỏ ghim ${provinceName} khỏi Địa phương em`
                    : `Đặt ${provinceName} làm Địa phương em (Lớp 4 / GD địa phương)`
                }
                aria-pressed={isHome}
                className={`rounded-md border p-1.5 transition-colors cursor-pointer ${
                  isHome
                    ? 'border-emerald-400/75 bg-emerald-950/80 text-emerald-300'
                    : 'border-slate-700 bg-[#1a242d] text-slate-300 hover:border-emerald-400/60 hover:text-emerald-300'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isHome ? 'fill-emerald-400' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-700 bg-[#1a242d] p-1 text-slate-300 hover:border-[#d4af37] hover:text-white cursor-pointer"
              aria-label="Đóng bảng chi tiết"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Selected Historical Site Card */}
        {selectedSite && (
          <div className="rounded-lg border border-[#d4af37]/65 bg-gradient-to-b from-[#231d12]/95 to-[#161b22]/95 p-3 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Landmark className="h-4 w-4 text-[#f6e3a1] shrink-0" />
                <h3 className="text-xs font-bold text-[#f6e3a1] leading-snug">
                  {selectedSite.name}
                </h3>
              </div>
              <span className="rounded bg-[#d4af37]/20 px-1.5 py-0.5 text-[11px] font-bold text-[#f6e3a1] shrink-0">
                {selectedSite.yearLabel}
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              <span
                className="rounded px-1.5 py-0.5 text-[11px] font-semibold bg-[#0b1116]"
                style={{ color: ERA_META[selectedSite.era].accent }}
              >
                {ERA_META[selectedSite.era].shortLabel}
              </span>
              <span className="rounded bg-[#0b1116] px-1.5 py-0.5 text-[11px] text-slate-300">
                {CATEGORY_LABELS_VI[selectedSite.category]}
              </span>
              <span className="rounded border border-emerald-500/35 bg-emerald-950/60 px-1.5 py-0.5 text-[11px] text-emerald-300">
                {selectedSite.curriculumTag}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-slate-200">{selectedSite.summary}</p>

            <div className="rounded border border-amber-500/35 bg-[#0b1116]/75 px-2.5 py-1.5 text-[11px] leading-relaxed text-amber-200">
              <span className="font-semibold inline-flex items-center gap-1 text-[#f6e3a1]">
                <Compass className="h-3 w-3 text-[#d4af37]" />
                Góc nhìn Địa lí – Lịch sử:
              </span>{' '}
              {selectedSite.geoConnection}
            </div>
          </div>
        )}

        {/* Archipelago Sovereignty Badge */}
        {(tile?.archipelago || selectedSite?.archipelago) && (
          <div className="rounded-lg border border-[#d4af37]/60 bg-[#d4af37]/12 px-3 py-2 text-xs text-[#f6e3a1]">
            Chủ quyền biển đảo Việt Nam:{' '}
            <strong>{tile?.archipelago ?? selectedSite?.archipelago}</strong> ({provinceName})
          </div>
        )}

        {/* Real GSO Provincial Demographics & Economy */}
        {provinceSummary?.stats && (
          <div className="rounded-lg border border-[#d4af37]/45 bg-gradient-to-b from-[#1a242d] to-[#131b23] p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#f3dca0]">
                Số liệu Thực tế (GSO)
              </p>
              <span className="text-[11px] text-slate-400">
                {provinceSummary.province} · {adminMode === '34' ? '34 tỉnh' : '63 tỉnh'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-md border border-slate-700/70 bg-[#0b1116]/75 px-2.5 py-2">
                <span className="text-[11px] text-slate-400 block">Dân số</span>
                <span className="text-sm font-bold text-amber-300 tabular-nums">
                  {formatPopulationVi(provinceSummary.stats.population)}
                </span>
                <span className="block text-[11px] text-slate-300 tabular-nums mt-0.5">
                  {provinceSummary.stats.popSharePct}% cả nước · hạng {provinceSummary.stats.popRank}/{totalProvinces}
                </span>
              </div>

              <div className="rounded-md border border-slate-700/70 bg-[#0b1116]/75 px-2.5 py-2">
                <span className="text-[11px] text-slate-400 block">Diện tích</span>
                <span className="text-sm font-bold text-emerald-300 tabular-nums">
                  {formatAreaVi(provinceSummary.stats.areaKm2)}
                </span>
                <span className="block text-[11px] text-slate-300 tabular-nums mt-0.5">
                  {provinceSummary.stats.areaSharePct}% cả nước · hạng {provinceSummary.stats.areaRank}/{totalProvinces}
                </span>
              </div>

              <div className="rounded-md border border-slate-700/70 bg-[#0b1116]/75 px-2.5 py-1.5">
                <span className="text-[11px] text-slate-400 block">Mật độ dân số</span>
                <span className="font-semibold text-slate-100 tabular-nums">
                  {formatDensityVi(provinceSummary.stats.densityKm2)}
                </span>
              </div>

              {provinceSummary.stats.urbanRatePct !== undefined && (
                <div className="rounded-md border border-slate-700/70 bg-[#0b1116]/75 px-2.5 py-1.5">
                  <span className="text-[11px] text-slate-400 block">Tỷ lệ đô thị hóa</span>
                  <span className="font-semibold text-cyan-300 tabular-nums">
                    {provinceSummary.stats.urbanRatePct}% dân thành thị
                  </span>
                </div>
              )}

              {provinceSummary.stats.grdpPerCapitaUsd !== undefined && (
                <div className="rounded-md border border-slate-700/70 bg-[#0b1116]/75 px-2.5 py-1.5">
                  <span className="text-[11px] text-slate-400 block">Thu nhập bình quân (GRDP/người)</span>
                  <span className="font-semibold text-[#f6e3a1] tabular-nums">
                    ${provinceSummary.stats.grdpPerCapitaUsd.toLocaleString('en-US')}/năm
                  </span>
                  {provinceSummary.stats.grdpSharePct !== undefined && (
                    <span className="block text-[11px] text-slate-400 tabular-nums">
                      Chiếm {provinceSummary.stats.grdpSharePct}% tổng GRDP cả nước
                      {provinceSummary.stats.grdpPerCapitaRank
                        ? ` · hạng ${provinceSummary.stats.grdpPerCapitaRank}`
                        : ''}
                    </span>
                  )}
                </div>
              )}

              {provinceSummary.stats.hdi !== undefined && (
                <div className="rounded-md border border-slate-700/70 bg-[#0b1116]/75 px-2.5 py-1.5">
                  <span className="text-[11px] text-slate-400 block">Phát triển con người (HDI)</span>
                  <span className="font-semibold text-violet-300 tabular-nums">
                    {provinceSummary.stats.hdi.toFixed(3)}
                    {provinceSummary.stats.hdiRank ? ` (#${provinceSummary.stats.hdiRank}/${totalProvinces})` : ''}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Terrain / Tile Metadata */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          {tile ? (
            <>
              <div className="rounded-lg border border-slate-700/70 bg-[#1a242d] px-2.5 py-2">
                <span className="text-[11px] uppercase text-slate-400 block">Địa hình</span>
                <span className="font-medium text-slate-100">
                  {TERRAIN_LABELS_VI[tile.terrain] ?? tile.terrain}
                </span>
              </div>
              <div className="rounded-lg border border-slate-700/70 bg-[#1a242d] px-2.5 py-2">
                <span className="text-[11px] uppercase text-slate-400 block">Độ cao</span>
                <span className="inline-flex items-center gap-1 font-medium text-slate-100">
                  <Mountain className="h-3 w-3 text-[#d4af37]" />
                  {tile.elev} m
                </span>
              </div>
            </>
          ) : (
            provinceSummary && (
              <>
                <div className="rounded-lg border border-slate-700/70 bg-[#1a242d] px-2.5 py-2">
                  <span className="text-[11px] uppercase text-slate-400 block">Phạm vi trên bản đồ</span>
                  <span className="font-medium text-slate-100">
                    khoảng {(provinceSummary.hexCount * 36).toLocaleString('vi-VN')} km²
                  </span>
                </div>
                <div className="rounded-lg border border-slate-700/70 bg-[#1a242d] px-2.5 py-2">
                  <span className="text-[11px] uppercase text-slate-400 block">Tọa độ trung tâm</span>
                  <span className="font-mono text-xs text-slate-200">
                    {provinceSummary.center[0].toFixed(2)}°N, {provinceSummary.center[1].toFixed(2)}°E
                  </span>
                </div>
              </>
            )
          )}
        </div>

        {/* 5-Column Civ Yield Grid with National Rank */}
        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-0.5">
            Điểm theo từng chỉ số (0–100) {provinceSummary ? '· Thứ hạng cả nước' : ''}
          </p>
          <p className="text-[11px] text-slate-400 mb-2">
            Điểm càng gần 100 thì chỉ số càng nổi bật so với cả nước. ▲▼ là chênh lệch so với mức trung bình cả nước. Đây là điểm tương đối để tô màu bản đồ, không phải số liệu tuyệt đối.
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {YIELD_KEYS.map((key: YieldKey) => {
              const meta = LAYER_META[key];
              const shortLabel =
                appMode === 'explorer' ? STUDENT_YIELD_LABELS[key].shortLabel : meta.shortLabel;
              const val = displayYields[key];
              const delta = Math.round(val - nationalAvg[key]);
              const rank = provinceSummary?.ranks[key];
              return (
                <div
                  key={key}
                  className="rounded-lg border border-slate-700/80 bg-[#1a242d] px-1 py-2 text-center"
                >
                  <div className="text-[11px] leading-tight text-slate-300 min-h-[1.75rem] flex items-center justify-center break-words">{shortLabel}</div>
                  <div
                    className="text-sm font-bold tabular-nums mt-0.5"
                    style={{ color: meta.accent }}
                  >
                    {val}
                  </div>
                  <div
                    title="So với mức trung bình cả nước"
                    className={`text-[11px] tabular-nums ${
                      delta >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {delta >= 0 ? `▲+${delta}` : `▼${delta}`}
                  </div>
                  {rank !== undefined && (
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      hạng {rank}/{totalProvinces}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Horizontal Yield Bars */}
        <div className="space-y-2">
          {YIELD_KEYS.map((key: YieldKey) => {
            const meta = LAYER_META[key];
            const barLabel =
              appMode === 'explorer' ? STUDENT_YIELD_LABELS[key].label : meta.label;
            const val = displayYields[key];
            return (
              <div key={key}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-200">{barLabel}</span>
                  <span className="font-semibold tabular-nums" style={{ color: meta.accent }}>
                    {val}/100
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#0b1116] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${val}%`, backgroundColor: meta.accent }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Explorer Mode Causal Explanation */}
        {appMode === 'explorer' && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/25 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <Lightbulb className="h-3.5 w-3.5 text-[#d4af37] shrink-0" />
              <span>Vì sao vùng này đạt điểm này?</span>
            </div>
            <ul className="space-y-1 text-xs leading-relaxed text-slate-200">
              {buildCausalReasons(tile, provinceSummary, displayYields, regionName).map(
                (reason, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-[#d4af37] mt-0.5">•</span>
                    <span>{reason}</span>
                  </li>
                ),
              )}
            </ul>
          </div>
        )}

        {/* Real infrastructure features in tile */}
        {tile && (
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
              Hạ tầng thực tế trong ô lục giác
            </p>
            {tile.features.length > 0 ? (
              <ul className="space-y-1">
                {tile.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-center gap-1.5 rounded-md border border-[#d4af37]/30 bg-[#1a242d] px-2.5 py-1.5 text-xs text-slate-100"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#d4af37] shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-400 italic">
                Chưa có công trình gắn tên nổi bật trong ô này.
              </p>
            )}
          </div>
        )}

        {/* Province Notable Features */}
        {provinceSummary && provinceSummary.topFeatures.length > 0 && (
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
              Công trình tiêu biểu tại {provinceName}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {provinceSummary.topFeatures.map((feat) => (
                <span
                  key={feat}
                  className="rounded-md border border-slate-700 bg-[#0b1116]/80 px-2 py-1 text-xs text-slate-200"
                >
                  {feat}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Historical Sites in Province */}
        {provinceSites.length > 0 && (
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
              Di tích lịch sử tại {provinceName}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {provinceSites.map((site) => {
                const active = selectedSite?.id === site.id;
                return (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() => onSelectSite(site)}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs transition-colors cursor-pointer ${
                      active
                        ? 'border-[#f6e3a1] bg-[#d4af37]/20 text-[#f6e3a1]'
                        : 'border-[#d4af37]/35 bg-[#1a242d] text-amber-200 hover:border-[#d4af37]'
                    }`}
                  >
                    <Landmark className="h-3 w-3 text-[#d4af37] shrink-0" />
                    <span>{site.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Flight Route & Nearest Airport Card */}
        {flightOverlayOpen && flightPlan && (
          <div
            ref={flightCardRef}
            className="rounded-lg border border-sky-400/55 bg-gradient-to-b from-[#132234]/95 to-[#111923]/98 p-3 space-y-3 shadow-lg"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1">
                  <Plane className="h-3 w-3 shrink-0" />
                  <span>Đề xuất Bay tới {flightPlan.targetName}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleFlightPlan}
                className="text-[11px] text-slate-400 hover:text-white cursor-pointer shrink-0"
              >
                Ẩn
              </button>
            </div>

            {/* Nearest Airport */}
            <div className="rounded-md border border-[#d4af37]/45 bg-[#0b1116]/85 p-2.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                    Sân bay gần nhất
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                    <span className="rounded bg-[#d4af37] px-1.5 py-0.5 text-[11px] font-extrabold text-[#111822] tracking-wider">
                      {flightPlan.destination.iata}
                    </span>
                    <span className="text-xs font-bold text-[#f6e3a1]">
                      {flightPlan.destination.name}
                    </span>
                  </div>
                </div>
                <span
                  className={`rounded px-1.5 py-0.5 text-[11px] font-semibold shrink-0 ${
                    flightPlan.destination.international
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}
                >
                  {flightPlan.destination.international ? 'Quốc tế' : 'Nội địa'}
                </span>
              </div>

              <p className="text-xs text-slate-300">
                {flightPlan.lastMileKm < 15
                  ? 'Nằm ngay tại khu vực điểm đến'
                  : `Cách điểm đến ~${flightPlan.lastMileKm.toLocaleString('vi-VN')} km · hướng ${flightPlan.lastMileBearingVi}`}
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onZoomToAirport(flightPlan.destination)}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-[#d4af37]/45 bg-[#17212d] px-2 py-1 text-[11px] font-semibold text-[#f3dca0] hover:border-[#d4af37] hover:text-white cursor-pointer"
                >
                  <LocateFixed className="h-3 w-3 text-[#d4af37]" />
                  <span>Phóng tới sân bay</span>
                </button>
                <button
                  type="button"
                  onClick={onFitFlightCorridor}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-sky-400/45 bg-sky-950/50 px-2 py-1 text-[11px] font-semibold text-sky-200 hover:border-sky-300 hover:text-white cursor-pointer"
                >
                  <Route className="h-3 w-3 text-sky-300" />
                  <span>Toàn tuyến bay</span>
                </button>
              </div>
            </div>

            {/* Archipelago Sovereignty Note */}
            {flightPlan.archipelagoNote && (
              <div className="rounded-md border border-amber-400/45 bg-amber-950/35 px-2.5 py-2 text-xs leading-relaxed text-amber-200">
                {flightPlan.archipelagoNote}
              </div>
            )}

            {/* Suggested Origins */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Đề xuất hướng bay (Chọn điểm xuất phát)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {flightPlan.suggestedOrigins.map((ap) => {
                  const active = ap.iata === flightPlan.origin.iata;
                  return (
                    <button
                      key={ap.iata}
                      type="button"
                      onClick={() => onChangeFlightOrigin(ap.iata)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-sky-300 bg-sky-500/25 text-white'
                          : 'border-slate-700 bg-[#0b1116]/80 text-slate-300 hover:border-sky-400/60 hover:text-sky-200'
                      }`}
                    >
                      <span className="font-mono font-bold text-sky-300">{ap.iata}</span>
                      <span>{ap.shortName}</span>
                      {ap.isHomeOrigin && (
                        <span className="rounded bg-emerald-500/20 px-1 text-[11px] text-emerald-300 border border-emerald-400/35">
                          Địa phương em
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <select
                aria-label="Chọn sân bay xuất phát"
                value={flightPlan.origin.iata}
                onChange={(e) => onChangeFlightOrigin(e.target.value)}
                className="w-full rounded-md border border-slate-700 bg-[#0b1116] px-2 py-1.5 text-xs text-slate-200 focus:border-sky-400 focus:outline-none"
              >
                {VIETNAM_AIRPORTS.filter((ap) => ap.iata !== flightPlan.destination.iata).map(
                  (ap) => (
                    <option key={ap.iata} value={ap.iata}>
                      {ap.iata} · {ap.shortName} ({ap.province63})
                    </option>
                  ),
                )}
              </select>
            </div>

            {/* Primary Flight Leg Details */}
            <div className="rounded-md border border-slate-700/80 bg-[#0b1116]/85 p-2.5 space-y-2">
              <div className="flex items-center justify-center gap-2 text-xs font-bold">
                <span className="rounded bg-sky-500/20 border border-sky-400/45 px-2 py-0.5 font-mono text-sky-200">
                  {flightPlan.primaryRoute.origin.iata}
                </span>
                <span className="flex items-center gap-1 text-sky-300">
                  <span className="h-px w-4 bg-sky-400/60" />
                  <Plane className="h-3.5 w-3.5" />
                  <ArrowRight className="h-3 w-3 text-[#d4af37]" />
                </span>
                <span className="rounded bg-[#d4af37]/20 border border-[#d4af37]/60 px-2 py-0.5 font-mono text-[#f6e3a1]">
                  {flightPlan.primaryRoute.destination.iata}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded border border-slate-800 bg-[#141d26] px-1.5 py-1.5">
                  <span className="text-[11px] uppercase text-slate-400 block">Khoảng cách</span>
                  <span className="text-xs font-bold text-slate-100 tabular-nums">
                    {flightPlan.primaryRoute.distanceKm.toLocaleString('vi-VN')} km
                  </span>
                </div>
                <div className="rounded border border-slate-800 bg-[#141d26] px-1.5 py-1.5">
                  <span className="text-[11px] uppercase text-slate-400 flex items-center justify-center gap-0.5">
                    <Clock className="h-2.5 w-2.5 text-sky-300" />
                    Bay ước tính
                  </span>
                  <span className="text-xs font-bold text-sky-200 tabular-nums">
                    ~{formatFlightDurationVi(flightPlan.primaryRoute.estimatedMinutes)}
                  </span>
                </div>
                <div className="rounded border border-slate-800 bg-[#141d26] px-1.5 py-1.5">
                  <span className="text-[11px] uppercase text-slate-400 block">Hướng bay</span>
                  <span className="text-[11px] font-bold text-[#f3dca0] tabular-nums">
                    {flightPlan.primaryRoute.bearingVi} ({flightPlan.primaryRoute.bearingDeg}°)
                  </span>
                </div>
              </div>

              {flightPlan.lastMileKm >= 15 && (
                <p className="text-[11px] leading-relaxed text-amber-200/90">
                  Hạ cánh tại {flightPlan.destination.shortName}, di chuyển tiếp ~
                  {flightPlan.lastMileKm.toLocaleString('vi-VN')} km hướng{' '}
                  {flightPlan.lastMileBearingVi} tới {flightPlan.targetName}.
                </p>
              )}

              <p className="text-[11px] text-slate-400">
                Tọa độ sân bay từ OpenStreetMap; thời gian bay ước tính theo đường chim bay.
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        {(provinceSummary || tile || selectedSite) && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleFlightPlan}
                title="Tìm sân bay gần nhất & gợi ý đường bay trên bản đồ"
                className={`flex flex-1 min-w-0 items-center justify-center gap-1.5 rounded border px-3 py-2 text-xs font-bold uppercase tracking-wider shadow cursor-pointer transition-all ${
                  flightOverlayOpen
                    ? 'border-sky-300 bg-gradient-to-b from-sky-500/35 to-[#17283b] text-sky-100 hover:border-sky-200'
                    : 'border-[#e2c26d] bg-gradient-to-b from-[#c49f4c] to-[#8c6c28] text-[#111822] hover:brightness-110'
                }`}
              >
                <Plane
                  className={`h-3.5 w-3.5 shrink-0 ${
                    flightOverlayOpen ? 'text-sky-300' : 'text-[#111822]'
                  }`}
                />
                <span className="truncate">
                  {flightOverlayOpen
                    ? 'Đang hiện đường bay · Tắt'
                    : `Bay tới ${flightTargetLabel || provinceName}`}
                </span>
              </button>
              {provinceSummary && (
                <button
                  type="button"
                  onClick={() => onCompareProvince(provinceSummary.province)}
                  title={`So sánh ${provinceSummary.province} với tỉnh/thành khác`}
                  className="inline-flex items-center justify-center gap-1.5 rounded border border-[#7a6439] bg-[#17212d] px-3 py-2 text-xs font-semibold text-[#f3dca0] hover:border-[#d4af37] hover:text-white cursor-pointer shrink-0"
                >
                  <Scale className="h-3.5 w-3.5 text-[#d4af37]" />
                  <span>So sánh</span>
                </button>
              )}
            </div>
            {provinceSummary && homeProvince && homeProvince !== provinceSummary.province && (
              <button
                type="button"
                onClick={() => onCompareWithHome(provinceSummary.province)}
                className="flex w-full items-center justify-center gap-1.5 rounded border border-emerald-500/45 bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:border-emerald-400 hover:bg-emerald-950/65 cursor-pointer"
              >
                <Home className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>Đối chiếu với Địa phương em ({homeProvince})</span>
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

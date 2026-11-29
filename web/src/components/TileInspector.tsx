import { useState } from 'react';
import {
  Heart,
  Home,
  Landmark,
  MapPin,
  Mountain,
  Plane,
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
} from '../types/hex';
import {
  HISTORICAL_SITES,
} from '../data/historySites';
import {
  mapProvinceTo2025,
} from '../data/admin2025';
import { SiteCard } from './inspector/SiteCard';
import { ProvinceStatsCard } from './inspector/ProvinceStatsCard';
import { YieldScores } from './inspector/YieldScores';
import { FlightCard } from './inspector/FlightCard';
import {
  TERRAIN_LABELS_VI,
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
  const [mobileFlightCollapsed, setMobileFlightCollapsed] = useState(false);
  const collapsed = Boolean(flightOverlayOpen && flightPlan && mobileFlightCollapsed);
  const handleToggleFlightPlan = () => {
    setMobileFlightCollapsed(true);
    onToggleFlightPlan();
  };
  const handleFitFlightCorridor = () => {
    setMobileFlightCollapsed(true);
    onFitFlightCorridor();
  };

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
    <aside className={`civ-scroll fixed right-0 bottom-0 z-[26] sm:z-20 w-full sm:w-[344px] overflow-y-auto border-l border-[#8e7645] bg-[#121a24]/97 shadow-2xl backdrop-blur-md ${collapsed ? 'top-auto sm:top-[42px]' : 'top-[42px]'}`}>
      {/* Top brass accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-[#8b6b1c] via-[#d4af37] to-[#8b6b1c]" />

      {collapsed && flightPlan && (
        <div className="sm:hidden p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-xs font-semibold text-sky-200">
              {flightPlan.origin.iata} → {flightPlan.destination.iata} · {flightPlan.targetName}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng tuyến bay và bảng chi tiết"
              className="shrink-0 rounded border border-slate-700 p-1 text-slate-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMobileFlightCollapsed(false)}
              className="flex-1 rounded border border-[#8e7645] bg-[#1a242d] px-3 py-2 text-xs font-semibold text-[#f3dca0]"
            >
              Chi tiết tuyến bay
            </button>
            <button
              type="button"
              onClick={handleFitFlightCorridor}
              className="flex-1 rounded border border-sky-400/45 bg-sky-950/50 px-3 py-2 text-xs font-semibold text-sky-200"
            >
              Toàn tuyến bay
            </button>
          </div>
        </div>
      )}

      <div className={`p-4 space-y-4 ${collapsed ? 'hidden sm:block' : ''}`}>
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
        <SiteCard selectedSite={selectedSite} />

        {/* Archipelago Sovereignty Badge */}
        {(tile?.archipelago || selectedSite?.archipelago) && (
          <div className="rounded-lg border border-[#d4af37]/60 bg-[#d4af37]/12 px-3 py-2 text-xs text-[#f6e3a1]">
            Chủ quyền biển đảo Việt Nam:{' '}
            <strong>{tile?.archipelago ?? selectedSite?.archipelago}</strong> ({provinceName})
          </div>
        )}

        {/* Real GSO Provincial Demographics & Economy */}
        <ProvinceStatsCard provinceSummary={provinceSummary} adminMode={adminMode} totalProvinces={totalProvinces} />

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
        <YieldScores
          tile={tile}
          provinceSummary={provinceSummary}
          displayYields={displayYields}
          nationalAvg={nationalAvg}
          totalProvinces={totalProvinces}
          appMode={appMode}
          regionName={regionName}
        />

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
          <FlightCard
            flightPlan={flightPlan}
            visible={!collapsed}
            onToggleFlightPlan={handleToggleFlightPlan}
            onChangeFlightOrigin={(iata) => {
              setMobileFlightCollapsed(true);
              onChangeFlightOrigin(iata);
            }}
            onZoomToAirport={(airport) => {
              setMobileFlightCollapsed(true);
              onZoomToAirport(airport);
            }}
            onFitFlightCorridor={handleFitFlightCorridor}
          />
        )}

        {/* Actions */}
        {(provinceSummary || tile || selectedSite) && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleFlightPlan}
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

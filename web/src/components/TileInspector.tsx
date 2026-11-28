import { Lightbulb, MapPin, Mountain, Navigation, Scale, X } from 'lucide-react';
import type { AppMode, HexTile, HexYields, ProvinceSummary, YieldKey } from '../types/hex';
import { LAYER_META, STUDENT_YIELD_LABELS, TERRAIN_LABELS_VI, YIELD_KEYS } from '../utils/mapMeta';

interface TileInspectorProps {
  tile: HexTile | null;
  provinceSummary: ProvinceSummary | null;
  nationalAvg: HexYields;
  appMode: AppMode;
  onFlyProvince: (province: string) => void;
  onCompareProvince: (province: string) => void;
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
  nationalAvg,
  appMode,
  onFlyProvince,
  onCompareProvince,
  onClose,
}: TileInspectorProps) {
  if (!tile && !provinceSummary) return null;

  const provinceName = tile?.province ?? provinceSummary?.province ?? '';
  const regionName = tile?.region ?? provinceSummary?.region ?? '';
  const displayYields: HexYields = tile
    ? tile.yields
    : {
        pop: Math.round(provinceSummary!.avgYields.pop),
        prod: Math.round(provinceSummary!.avgYields.prod),
        food: Math.round(provinceSummary!.avgYields.food),
        energy: Math.round(provinceSummary!.avgYields.energy),
        trade: Math.round(provinceSummary!.avgYields.trade),
      };

  return (
    <aside className="civ-scroll fixed right-0 top-[42px] bottom-0 z-20 w-full sm:w-[344px] overflow-y-auto border-l border-[#8e7645] bg-[#121a24]/97 shadow-2xl backdrop-blur-md">
      {/* Top brass accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-[#8b6b1c] via-[#d4af37] to-[#8b6b1c]" />

      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#d4af37]">
              {tile ? 'Thông tin ô lục giác' : 'Tổng quan Tỉnh/Thành'}
            </p>
            <h2 className="font-display text-lg font-bold text-[#f6e3a1] leading-snug">
              {provinceName}
            </h2>
            <p className="text-xs text-slate-300">{regionName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-700 bg-[#1a242d] p-1 text-slate-300 hover:border-[#d4af37] hover:text-white cursor-pointer"
            aria-label="Đóng bảng chi tiết"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Archipelago Sovereignty Badge */}
        {tile?.archipelago && (
          <div className="rounded-lg border border-[#d4af37]/60 bg-[#d4af37]/12 px-3 py-2 text-xs text-[#f6e3a1]">
            Chủ quyền biển đảo Việt Nam: <strong>{tile.archipelago}</strong> ({provinceName})
          </div>
        )}

        {/* Terrain / Tile Metadata */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          {tile ? (
            <>
              <div className="rounded-lg border border-slate-700/70 bg-[#1a242d] px-2.5 py-2">
                <span className="text-[10px] uppercase text-slate-400 block">Địa hình</span>
                <span className="font-medium text-slate-100">
                  {TERRAIN_LABELS_VI[tile.terrain] ?? tile.terrain}
                </span>
              </div>
              <div className="rounded-lg border border-slate-700/70 bg-[#1a242d] px-2.5 py-2">
                <span className="text-[10px] uppercase text-slate-400 block">Độ cao & H3</span>
                <span className="inline-flex items-center gap-1 font-medium text-slate-100">
                  <Mountain className="h-3 w-3 text-[#d4af37]" />
                  {tile.elev} m
                </span>
                <span className="block text-[10px] text-slate-400 font-mono truncate">{tile.h3}</span>
              </div>
            </>
          ) : (
            provinceSummary && (
              <>
                <div className="rounded-lg border border-slate-700/70 bg-[#1a242d] px-2.5 py-2">
                  <span className="text-[10px] uppercase text-slate-400 block">Quy mô lưới</span>
                  <span className="font-medium text-slate-100">
                    {provinceSummary.hexCount} ô H3 (~{provinceSummary.hexCount * 36} km²)
                  </span>
                </div>
                <div className="rounded-lg border border-slate-700/70 bg-[#1a242d] px-2.5 py-2">
                  <span className="text-[10px] uppercase text-slate-400 block">Tọa độ trung tâm</span>
                  <span className="font-mono text-[11px] text-slate-200">
                    {provinceSummary.center[0].toFixed(2)}°N, {provinceSummary.center[1].toFixed(2)}°E
                  </span>
                </div>
              </>
            )
          )}
        </div>

        {/* 5-Column Civ Yield Grid with National Rank */}
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-2">
            5 Chỉ số Đế chế {provinceSummary ? '· Thứ hạng tỉnh toàn quốc' : ''}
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
                  <div className="text-[10px] text-slate-300 truncate">{shortLabel}</div>
                  <div
                    className="text-sm font-bold tabular-nums mt-0.5"
                    style={{ color: meta.accent }}
                  >
                    {val}
                  </div>
                  <div
                    className={`text-[9px] tabular-nums ${
                      delta >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {delta >= 0 ? `▲+${delta}` : `▼${delta}`}
                  </div>
                  {rank !== undefined && (
                    <div className="text-[9px] text-slate-400 mt-0.5">#{rank}/63</div>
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
                <div className="flex justify-between text-[11px] mb-1">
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
            <ul className="space-y-1 text-[11px] leading-relaxed text-slate-200">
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

        {/* Real OSM Features in Tile */}
        {tile && (
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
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
            <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
              Công trình tiêu biểu tại {provinceName}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {provinceSummary.topFeatures.map((feat) => (
                <span
                  key={feat}
                  className="rounded-md border border-slate-700 bg-[#0b1116]/80 px-2 py-1 text-[11px] text-slate-200"
                >
                  {feat}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        {provinceSummary && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onFlyProvince(provinceSummary.province)}
              className="flex flex-1 min-w-0 items-center justify-center gap-1.5 rounded border border-[#e2c26d] bg-gradient-to-b from-[#c49f4c] to-[#8c6c28] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#111822] shadow hover:brightness-110 cursor-pointer"
            >
              <Navigation className="h-3.5 w-3.5 text-[#111822] shrink-0" />
              <span className="truncate">Bay tới {provinceSummary.province}</span>
            </button>
            <button
              type="button"
              onClick={() => onCompareProvince(provinceSummary.province)}
              title={`So sánh ${provinceSummary.province} với tỉnh/thành khác`}
              className="inline-flex items-center justify-center gap-1.5 rounded border border-[#7a6439] bg-[#17212d] px-3 py-2 text-xs font-semibold text-[#f3dca0] hover:border-[#d4af37] hover:text-white cursor-pointer shrink-0"
            >
              <Scale className="h-3.5 w-3.5 text-[#d4af37]" />
              <span>So sánh</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

import { useMemo } from 'react';
import { ChevronUp, RotateCcw, Trophy } from 'lucide-react';
import type { ProvinceSummary, YieldLayerKey } from '../types/hex';
import { LAYER_META, getProvinceLayerScore } from '../utils/mapMeta';

interface LeaderboardProps {
  provinces: ProvinceSummary[];
  activeLayer: YieldLayerKey;
  selectedProvince: string | null;
  onSelectProvince: (province: string) => void;
  onClearProvince?: () => void;
  open: boolean;
  onToggleOpen: () => void;
}

function getRankBadgeClass(idx: number): string {
  if (idx === 0) return 'border-[#d4af37]/80 bg-[#d4af37]/20 text-[#f6e3a1]';
  if (idx === 1) return 'border-slate-300/60 bg-slate-300/15 text-slate-200';
  if (idx === 2) return 'border-amber-600/70 bg-amber-700/20 text-amber-300';
  return 'border-slate-700/80 bg-[#0b1116]/70 text-slate-400';
}

export function Leaderboard({
  provinces,
  activeLayer,
  selectedProvince,
  onSelectProvince,
  onClearProvince,
  open,
  onToggleOpen,
}: LeaderboardProps) {
  const layerMeta = LAYER_META[activeLayer];

  const topTen = useMemo(() => {
    const sorted = [...provinces].sort((a, b) => {
      if (activeLayer === 'overview') {
        return getProvinceLayerScore(b, 'overview') - getProvinceLayerScore(a, 'overview');
      }
      return a.ranks[activeLayer] - b.ranks[activeLayer];
    });
    return sorted.slice(0, 10);
  }, [provinces, activeLayer]);

  if (!open) {
    return (
      <div className="fixed left-3 top-16 z-20">
        <button
          type="button"
          onClick={onToggleOpen}
          className="inline-flex items-center gap-2 rounded-xl border border-[#d4af37]/55 bg-[#141d24]/94 px-3 py-1.5 text-xs font-semibold text-[#f3dca0] shadow-xl backdrop-blur-md hover:border-[#f6e3a1] cursor-pointer"
          aria-label="Mở bảng xếp hạng Top 10"
        >
          <Trophy className="h-3.5 w-3.5 text-[#d4af37]" />
          <span>Top 10</span>
          <span
            className="rounded px-1.5 py-0.5 text-[10px] font-semibold bg-[#0b1116]/85"
            style={{ color: layerMeta.accent }}
          >
            {layerMeta.shortLabel}
          </span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Bảng xếp hạng Đế chế"
      className="fixed left-3 top-16 z-20 w-[calc(100vw-1.5rem)] max-w-[272px] rounded-xl border border-[#d4af37]/50 bg-[#141d24]/94 shadow-2xl backdrop-blur-md overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#d4af37]/25 px-3 py-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Trophy className="h-3.5 w-3.5 text-[#d4af37] shrink-0" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#f3dca0] truncate">
            Bảng xếp hạng
          </span>
          <span
            className="rounded px-1.5 py-0.5 text-[10px] font-semibold bg-[#0b1116]/85 shrink-0"
            style={{ color: layerMeta.accent }}
          >
            {layerMeta.shortLabel}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {selectedProvince && onClearProvince && (
            <button
              type="button"
              onClick={onClearProvince}
              title="Bỏ chọn tỉnh đang lọc"
              aria-label="Bỏ chọn tỉnh"
              className="rounded p-1 text-slate-300 hover:bg-[#1a242d] hover:text-[#f6e3a1] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggleOpen}
            aria-label="Thu gọn bảng xếp hạng"
            className="rounded p-1 text-slate-300 hover:bg-[#1a242d] hover:text-white cursor-pointer"
          >
            <ChevronUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="civ-scroll max-h-[42vh] md:max-h-[calc(100vh-23rem)] overflow-y-auto p-1.5 space-y-1">
        {topTen.map((prov, idx) => {
          const score = getProvinceLayerScore(prov, activeLayer);
          const isSelected = selectedProvince === prov.province;
          return (
            <button
              key={prov.province}
              type="button"
              onClick={() => onSelectProvince(prov.province)}
              className={`group w-full rounded-lg border px-2 py-1.5 text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#d4af37] bg-[#1a242d]'
                  : 'border-slate-800/80 bg-[#0b1116]/55 hover:border-[#d4af37]/50 hover:bg-[#1a242d]/80'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`inline-flex h-5 w-6 items-center justify-center rounded border text-[10px] font-bold tabular-nums shrink-0 ${getRankBadgeClass(
                      idx,
                    )}`}
                  >
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-medium truncate ${
                        isSelected ? 'text-[#f6e3a1]' : 'text-slate-100 group-hover:text-[#f3dca0]'
                      }`}
                    >
                      {prov.province}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">{prov.region}</div>
                  </div>
                </div>
                <span
                  className="text-xs font-bold tabular-nums shrink-0"
                  style={{ color: layerMeta.accent }}
                >
                  {score.toFixed(1)}
                </span>
              </div>

              <div className="mt-1.5 h-1 w-full rounded-full bg-[#0b1116] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.max(0, score))}%`,
                    backgroundColor: layerMeta.accent,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}

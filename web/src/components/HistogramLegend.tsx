import { useEffect, useMemo, useState } from 'react';
import { BarChart3, ChevronDown, X } from 'lucide-react';
import type { HexTile, YieldLayerKey } from '../types/hex';
import {
  LAYER_META,
  getLayerScoreColor,
  getTileScore,
  scoreToElevationLabel,
} from '../utils/mapMeta';

interface HistogramLegendProps {
  tiles: HexTile[];
  totalFeatures: number;
  activeLayer: YieldLayerKey;
  lockedRange: [number, number] | null;
  hoveredRange: [number, number] | null;
  onLockedRangeChange: (range: [number, number] | null) => void;
  onHoveredRangeChange: (range: [number, number] | null) => void;
  open: boolean;
  onToggleOpen: () => void;
  isInspectorOpen?: boolean;
}

const BIN_COUNT = 20;
const BIN_SIZE = 100 / BIN_COUNT;

export function HistogramLegend({
  tiles,
  totalFeatures,
  activeLayer,
  lockedRange,
  hoveredRange,
  onLockedRangeChange,
  onHoveredRangeChange,
  open,
  onToggleOpen,
  isInspectorOpen = false,
}: HistogramLegendProps) {
  const [dragStartBin, setDragStartBin] = useState<number | null>(null);
  const [dragCurrentBin, setDragCurrentBin] = useState<number | null>(null);

  const layerMeta = LAYER_META[activeLayer];

  const { bins, maxCount } = useMemo(() => {
    const counts = new Array<number>(BIN_COUNT).fill(0);
    for (const tile of tiles) {
      const score = getTileScore(tile, activeLayer);
      const bin = Math.min(BIN_COUNT - 1, Math.max(0, Math.floor(score / BIN_SIZE)));
      counts[bin] += 1;
    }
    const maxVal = counts.reduce((acc, c) => (c > acc ? c : acc), 1);
    return { bins: counts, maxCount: maxVal };
  }, [tiles, activeLayer]);

  const previewRange = useMemo<[number, number] | null>(() => {
    if (dragStartBin !== null && dragCurrentBin !== null) {
      const lo = Math.min(dragStartBin, dragCurrentBin);
      const hi = Math.max(dragStartBin, dragCurrentBin);
      return [lo * BIN_SIZE, (hi + 1) * BIN_SIZE];
    }
    return lockedRange ?? hoveredRange;
  }, [dragStartBin, dragCurrentBin, lockedRange, hoveredRange]);

  const matchedStats = useMemo(() => {
    if (!previewRange) return null;
    let count = 0;
    for (const tile of tiles) {
      const score = getTileScore(tile, activeLayer);
      if (score >= previewRange[0] && score <= previewRange[1]) {
        count += 1;
      }
    }
    const pct = tiles.length > 0 ? ((count / tiles.length) * 100).toFixed(1) : '0.0';
    return { count, pct };
  }, [tiles, activeLayer, previewRange]);

  const highlandPct = useMemo(() => {
    // Share of mainland/island land tiles above 200 m; offshore archipelago tiles are excluded.
    const land = tiles.filter((t) => !t.archipelago);
    if (land.length === 0) return '0';
    const hills = land.filter((t) => t.elev > 200).length;
    return ((hills / land.length) * 100).toFixed(1);
  }, [tiles]);

  useEffect(() => {
    if (dragStartBin === null) return;
    const handlePointerUp = () => {
      const current = dragCurrentBin ?? dragStartBin;
      const lo = Math.min(dragStartBin, current);
      const hi = Math.max(dragStartBin, current);
      const nextMin = lo * BIN_SIZE;
      const nextMax = (hi + 1) * BIN_SIZE;

      if (lockedRange && lockedRange[0] === nextMin && lockedRange[1] === nextMax) {
        onLockedRangeChange(null);
      } else {
        onLockedRangeChange([nextMin, nextMax]);
      }

      setDragStartBin(null);
      setDragCurrentBin(null);
      onHoveredRangeChange(null);
    };

    window.addEventListener('pointerup', handlePointerUp);
    return () => window.removeEventListener('pointerup', handlePointerUp);
  }, [dragStartBin, dragCurrentBin, lockedRange, onLockedRangeChange, onHoveredRangeChange]);

  const visibilityClass = isInspectorOpen ? 'hidden md:block' : 'block';
  const rightAnchorClass = isInspectorOpen ? 'md:right-[356px]' : 'md:right-3';

  if (!open) {
    return (
      <div className={`${visibilityClass} fixed right-3 ${rightAnchorClass} bottom-[58px] z-20 transition-[right] duration-200`}>
        <button
          type="button"
          onClick={onToggleOpen}
          className="inline-flex items-center gap-2 rounded-md border border-[#8e7645] bg-[#121a24]/95 px-2.5 py-1 text-[11px] font-semibold text-[#f3dca0] shadow-xl backdrop-blur-md hover:border-[#f6e3a1] cursor-pointer"
          aria-label="Mở chú giải phân bố điểm"
        >
          <BarChart3 className="h-3.5 w-3.5 text-[#d4af37]" />
          <span>Phân bố</span>
          {lockedRange && (
            <span className="rounded bg-[#d4af37]/20 px-1.5 py-0.5 text-[11px] text-[#f6e3a1] tabular-nums">
              {activeLayer === 'elevation'
                ? `${scoreToElevationLabel(lockedRange[0])}–${scoreToElevationLabel(lockedRange[1])}`
                : `${lockedRange[0]}–${lockedRange[1]}`}
            </span>
          )}
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Chú giải phân bố chỉ số"
      className={`${visibilityClass} fixed right-3 ${rightAnchorClass} bottom-[58px] z-20 w-[calc(100vw-1.5rem)] max-w-[280px] rounded-md border border-[#8e7645] bg-[#121a24]/96 shadow-2xl backdrop-blur-md overflow-hidden transition-[right] duration-200`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#d4af37]/25 px-3 py-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <BarChart3 className="h-3.5 w-3.5 text-[#d4af37] shrink-0" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#f3dca0] truncate">
            Phân bố {layerMeta.shortLabel}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {lockedRange && (
            <button
              type="button"
              onClick={() => onLockedRangeChange(null)}
              className="inline-flex items-center gap-0.5 rounded border border-[#d4af37]/40 bg-[#0b1116]/80 px-1.5 py-0.5 text-[11px] text-[#f6e3a1] hover:border-[#d4af37] cursor-pointer"
            >
              <X className="h-2.5 w-2.5" />
              <span>Xóa lọc</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleOpen}
            aria-label="Thu gọn chú giải"
            className="rounded p-1 text-slate-300 hover:bg-[#1a242d] hover:text-white cursor-pointer"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="px-3 pt-2 pb-2.5 space-y-2">
        {/* Live range readout */}
        <div className="flex items-center justify-between text-[11px] min-h-[16px]">
          {previewRange && matchedStats ? (
            <>
              <span className="font-medium text-[#f6e3a1] tabular-nums">
                {activeLayer === 'elevation'
                  ? `Độ cao ${scoreToElevationLabel(previewRange[0])}–${scoreToElevationLabel(previewRange[1])}`
                  : `Điểm ${previewRange[0]}–${previewRange[1]}`}
              </span>
              <span className="text-slate-300 tabular-nums">
                {matchedStats.count.toLocaleString('vi-VN')} ô ({matchedStats.pct}%)
              </span>
            </>
          ) : (
            <span className="text-[11px] text-slate-400">
              {activeLayer === 'elevation'
                ? 'Rê chuột hoặc kéo chọn đai độ cao để lọc'
                : 'Rê chuột hoặc kéo chọn khoảng điểm để lọc'}
            </span>
          )}
        </div>

        {/* Interactive 20-bin Histogram */}
        <div
          className="flex h-16 items-end gap-[2px] rounded-lg border border-slate-800 bg-[#0b1116]/75 px-1.5 pt-2 pb-1 select-none touch-none"
          onPointerLeave={() => {
            if (dragStartBin === null) {
              onHoveredRangeChange(null);
            }
          }}
        >
          {bins.map((count, idx) => {
            const binStart = idx * BIN_SIZE;
            const binEnd = (idx + 1) * BIN_SIZE;
            const heightPct = count > 0 ? Math.max(8, Math.round((count / maxCount) * 100)) : 3;
            const isInRange =
              !previewRange || (binEnd > previewRange[0] && binStart < previewRange[1]);
            const barColor = getLayerScoreColor(activeLayer, binStart + BIN_SIZE / 2);

            return (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                aria-label={
                  activeLayer === 'elevation'
                    ? `Đai độ cao ${scoreToElevationLabel(binStart)} đến ${scoreToElevationLabel(binEnd)}: ${count} ô`
                    : `Khoảng điểm ${binStart} đến ${binEnd}: ${count} ô`
                }
                onPointerDown={(e) => {
                  e.preventDefault();
                  setDragStartBin(idx);
                  setDragCurrentBin(idx);
                  onHoveredRangeChange([binStart, binEnd]);
                }}
                onPointerEnter={() => {
                  if (dragStartBin !== null) {
                    setDragCurrentBin(idx);
                    const lo = Math.min(dragStartBin, idx);
                    const hi = Math.max(dragStartBin, idx);
                    onHoveredRangeChange([lo * BIN_SIZE, (hi + 1) * BIN_SIZE]);
                  } else if (!lockedRange) {
                    onHoveredRangeChange([binStart, binEnd]);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (lockedRange && lockedRange[0] === binStart && lockedRange[1] === binEnd) {
                      onLockedRangeChange(null);
                    } else {
                      onLockedRangeChange([binStart, binEnd]);
                    }
                  }
                }}
                className="flex h-full flex-1 items-end cursor-crosshair"
              >
                <div
                  className={`w-full rounded-t-[2px] transition-opacity duration-150 ${
                    isInRange ? 'opacity-100' : 'opacity-25'
                  } ${previewRange && isInRange ? 'ring-1 ring-[#f6e3a1]/70' : ''}`}
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: barColor,
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Scale ticks */}
        {activeLayer === 'elevation' ? (
          <div
            className="relative h-4 text-[11px] text-slate-400 tabular-nums"
            aria-hidden="true"
          >
            {/* Ticks sit at the score breakpoints of elevationToScore, so they match the bars. */}
            {[0, 20, 40, 60, 80].map((score) => (
              <span
                key={score}
                className="absolute top-0 whitespace-nowrap"
                style={{
                  left: `${score}%`,
                  transform: score === 0 ? 'none' : 'translateX(-50%)',
                }}
              >
                {scoreToElevationLabel(score)}
              </span>
            ))}
          </div>
        ) : (
          <div className="flex justify-between text-[11px] text-slate-400 tabular-nums px-0.5">
            <span>0</span>
            <span>25</span>
            <span>50</span>
            <span>75</span>
            <span>100</span>
          </div>
        )}

        {/* Quick National Stats */}
        <div className="grid grid-cols-2 gap-1.5 border-t border-[#d4af37]/20 pt-2 text-[11px]">
          <div className="rounded-md bg-[#0b1116]/70 px-2 py-1">
            <span className="text-slate-400 block">
              {activeLayer === 'elevation' ? 'Địa hình > 200 m' : 'Tổng ô lục giác'}
            </span>
            <span className="font-semibold text-[#f3dca0] tabular-nums">
              {activeLayer === 'elevation'
                ? `${highlandPct.replace('.', ',')}% ô đất liền`
                : `${tiles.length.toLocaleString('vi-VN')} ô bản đồ`}
            </span>
          </div>
          <div className="rounded-md bg-[#0b1116]/70 px-2 py-1">
            <span className="text-slate-400 block">Hạ tầng lập chỉ mục</span>
            <span className="font-semibold text-[#f3dca0] tabular-nums">
              {totalFeatures.toLocaleString('vi-VN')} công trình
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}

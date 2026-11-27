import { useEffect, useRef, useState } from 'react';
import { Check, Layers } from 'lucide-react';
import type { BasemapStyle } from '../types/hex';
import { BASEMAP_OPTIONS, HEX_OPACITY_PRESETS } from '../utils/mapMeta';

interface BasemapSwitcherProps {
  basemap: BasemapStyle;
  hexOpacity: number;
  onSelectBasemap: (style: BasemapStyle) => void;
  onChangeHexOpacity: (opacity: number) => void;
}

export function BasemapSwitcher({
  basemap,
  hexOpacity,
  onSelectBasemap,
  onChangeHexOpacity,
}: BasemapSwitcherProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const activeOption = BASEMAP_OPTIONS.find((opt) => opt.key === basemap) ?? BASEMAP_OPTIONS[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        title="Chuyển kiểu bản đồ nền"
        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
          open || basemap !== 'dark'
            ? 'border-[#d4af37] bg-[#1a242d] text-[#f6e3a1]'
            : 'border-[#d4af37]/40 bg-[#0b1116]/90 text-slate-200 hover:border-[#d4af37]'
        }`}
      >
        <Layers className="h-3.5 w-3.5 text-[#d4af37] shrink-0" />
        <span className="hidden sm:inline whitespace-nowrap">{activeOption.shortLabel}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Chọn kiểu bản đồ nền"
          className="absolute right-0 mt-1.5 z-40 w-72 rounded-xl border border-[#d4af37]/55 bg-[#141d24]/96 p-3 shadow-2xl backdrop-blur-md space-y-3"
        >
          {/* Section 1: Basemap style 2x2 grid */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#f3dca0] mb-2">
              Kiểu bản đồ nền
            </p>
            <div className="grid grid-cols-2 gap-2">
              {BASEMAP_OPTIONS.map((opt) => {
                const isActive = basemap === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onSelectBasemap(opt.key)}
                    className={`group relative rounded-lg border p-2 text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#d4af37] bg-[#1a242d]'
                        : 'border-slate-700/80 bg-[#0b1116]/75 hover:border-[#d4af37]/55 hover:bg-[#1a242d]/70'
                    }`}
                  >
                    <div
                      className="h-8 w-full rounded border border-white/10 mb-1.5 relative overflow-hidden"
                      style={{ background: opt.swatchStyle }}
                    >
                      {isActive && (
                        <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#d4af37] text-[#0b1116]">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-xs font-semibold leading-tight ${
                        isActive ? 'text-[#f6e3a1]' : 'text-slate-100'
                      }`}
                    >
                      {opt.shortLabel}
                    </div>
                    <div className="text-[10px] text-slate-400 leading-tight mt-0.5 line-clamp-2">
                      {opt.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Hex Grid Opacity */}
          <div className="border-t border-[#d4af37]/25 pt-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#f3dca0] mb-1.5">
              Lớp lưới lục giác H3
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {HEX_OPACITY_PRESETS.map((preset) => {
                const isSelected = Math.abs(hexOpacity - preset.value) < 0.05;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onChangeHexOpacity(preset.value)}
                    className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#d4af37] bg-[#d4af37]/20 text-[#f6e3a1]'
                        : 'border-slate-700/80 bg-[#0b1116]/75 text-slate-300 hover:border-[#d4af37]/50 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-[10px] text-slate-400 border-t border-slate-800 pt-2">
            Nguồn nền: Esri ArcGIS (không nhãn ngoại lai)
          </p>
        </div>
      )}
    </div>
  );
}

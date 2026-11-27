import { useMemo, useState, type RefObject } from 'react';
import { Anchor, Compass, Search, X } from 'lucide-react';
import type {
  BasemapStyle,
  HexTile,
  HexYields,
  ProvinceSummary,
  YieldKey,
  YieldLayerKey,
} from '../types/hex';
import { LAYER_META, YIELD_KEYS } from '../utils/mapMeta';
import { BasemapSwitcher } from './BasemapSwitcher';

interface FeatureSearchItem {
  name: string;
  province: string;
  tile: HexTile;
  norm: string;
}

interface TopEmpireBarProps {
  provinces: ProvinceSummary[];
  nationalAvg: HexYields;
  activeLayer: YieldLayerKey;
  onSelectLayer: (layer: YieldLayerKey) => void;
  basemap: BasemapStyle;
  hexOpacity: number;
  onSelectBasemap: (style: BasemapStyle) => void;
  onChangeHexOpacity: (opacity: number) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  featureIndex: FeatureSearchItem[];
  onJumpProvince: (province: string) => void;
  onJumpTile: (tile: HexTile) => void;
  onJumpView: (lng: number, lat: number, zoom: number) => void;
}

function stripVi(str: string): string {
  return str
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function TopEmpireBar({
  provinces,
  nationalAvg,
  activeLayer,
  onSelectLayer,
  basemap,
  hexOpacity,
  onSelectBasemap,
  onChangeHexOpacity,
  searchInputRef,
  featureIndex,
  onJumpProvince,
  onJumpTile,
  onJumpView,
}: TopEmpireBarProps) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const results = useMemo(() => {
    const q = stripVi(query.trim());
    if (!q) return { provs: [] as ProvinceSummary[], feats: [] as FeatureSearchItem[] };
    const provs = provinces
      .filter((p) => stripVi(p.province).includes(q) || stripVi(p.region).includes(q))
      .slice(0, 5);
    const feats = featureIndex.filter((f) => f.norm.includes(q)).slice(0, 5);
    return { provs, feats };
  }, [query, provinces, featureIndex]);

  const showDropdown = focused && query.trim().length > 0;

  return (
    <header className="fixed top-0 inset-x-0 z-30 border-b border-[#d4af37]/40 bg-[#141d24]/92 backdrop-blur-md">
      <div className="mx-auto flex flex-nowrap items-center justify-between gap-2 px-3 py-2 sm:px-4">
        {/* Brand + National Yield Pills */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onJumpView(108.2, 15.8, 5.1)}
            className="flex items-center gap-2 shrink-0 cursor-pointer group"
            title="Quay về toàn cảnh Việt Nam"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[#d4af37]/70 bg-[#1a242d] text-[#d4af37] group-hover:bg-[#d4af37]/15">
              <Compass className="h-4 w-4" />
            </span>
            <span className="font-display text-xs sm:text-base font-bold tracking-wider text-[#f3dca0] whitespace-nowrap">
              VIETNAM CIV
            </span>
          </button>

          <div className="hidden xl:flex items-center gap-1">
            {YIELD_KEYS.map((key: YieldKey) => {
              const meta = LAYER_META[key];
              const isActive = activeLayer === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectLayer(key)}
                  className={`flex items-center gap-1 rounded-md border px-1.5 py-1 text-[11px] whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#1a242d] border-[#d4af37] text-white'
                      : 'bg-[#0b1116]/60 border-slate-700/70 text-slate-300 hover:border-[#d4af37]/50'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: meta.accent }}
                  />
                  <span>{meta.shortLabel}</span>
                  <span className="font-semibold tabular-nums" style={{ color: meta.accent }}>
                    {nationalAvg[key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Sovereignty Jumps + Search */}
        <div className="flex items-center gap-1.5 flex-1 sm:flex-initial justify-end min-w-0">
          <div className="hidden md:flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onJumpView(112.0, 16.5, 7.6)}
              className="inline-flex items-center gap-1 rounded-md border border-[#d4af37]/40 bg-[#1a242d] px-2 py-1 text-[11px] whitespace-nowrap text-[#f3dca0] hover:border-[#d4af37] cursor-pointer"
              title="Bay tới Quần đảo Hoàng Sa (Đà Nẵng)"
            >
              <Anchor className="h-3 w-3 text-[#d4af37] shrink-0" />
              <span>Hoàng Sa</span>
            </button>
            <button
              type="button"
              onClick={() => onJumpView(114.0, 10.0, 6.7)}
              className="inline-flex items-center gap-1 rounded-md border border-[#d4af37]/40 bg-[#1a242d] px-2 py-1 text-[11px] whitespace-nowrap text-[#f3dca0] hover:border-[#d4af37] cursor-pointer"
              title="Bay tới Quần đảo Trường Sa (Khánh Hòa)"
            >
              <Anchor className="h-3 w-3 text-[#d4af37] shrink-0" />
              <span>Trường Sa</span>
            </button>
          </div>

          <div className="relative w-full max-w-[240px] sm:w-52 lg:w-56">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 160)}
              placeholder="Tìm tỉnh, sân bay, KCN... (/)"
              className="w-full rounded-md border border-[#d4af37]/40 bg-[#0b1116]/90 py-1.5 pl-8 pr-7 text-xs text-slate-100 placeholder:text-slate-400 focus:border-[#d4af37] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                aria-label="Xóa tìm kiếm"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            {showDropdown && (
              <div className="civ-scroll absolute right-0 mt-1.5 max-h-72 w-72 overflow-y-auto rounded-lg border border-[#d4af37]/50 bg-[#141d24] p-1.5 shadow-2xl">
                {results.provs.length === 0 && results.feats.length === 0 ? (
                  <p className="px-2 py-2 text-xs text-slate-400">Không tìm thấy địa danh phù hợp.</p>
                ) : (
                  <>
                    {results.provs.map((p) => (
                      <button
                        key={p.province}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          onJumpProvince(p.province);
                          setQuery('');
                          setFocused(false);
                        }}
                        className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs hover:bg-[#1a242d] cursor-pointer"
                      >
                        <span className="font-medium text-[#f3dca0]">{p.province}</span>
                        <span className="text-[10px] text-slate-400">Tỉnh/Thành</span>
                      </button>
                    ))}
                    {results.feats.map((f, idx) => (
                      <button
                        key={`${f.tile.h3}-${idx}`}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          onJumpTile(f.tile);
                          setQuery('');
                          setFocused(false);
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-left text-xs hover:bg-[#1a242d] cursor-pointer"
                      >
                        <span className="truncate text-slate-100">{f.name}</span>
                        <span className="shrink-0 text-[10px] text-slate-400">{f.province}</span>
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>

          <BasemapSwitcher
            basemap={basemap}
            hexOpacity={hexOpacity}
            onSelectBasemap={onSelectBasemap}
            onChangeHexOpacity={onChangeHexOpacity}
          />
        </div>
      </div>
    </header>
  );
}

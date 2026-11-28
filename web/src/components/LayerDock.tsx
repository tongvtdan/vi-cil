import { useEffect, useRef, useState, type ComponentType } from 'react';
import {
  Anchor,
  Box,
  Building2,
  Compass,
  Factory,
  Gem,
  Map as MapIcon,
  Mountain,
  ScrollText,
  Ship,
  Users,
  Wheat,
  Zap,
} from 'lucide-react';
import type { YieldLayerKey } from '../types/hex';
import { LAYER_META } from '../utils/mapMeta';

interface LayerDockProps {
  activeLayer: YieldLayerKey;
  onSelectLayer: (layer: YieldLayerKey) => void;
  is3D: boolean;
  onToggle3D: () => void;
  showBanners: boolean;
  onToggleBanners: () => void;
  showInfra: boolean;
  onToggleInfra: () => void;
  showHistory: boolean;
  onToggleHistory: () => void;
  inspectorOpen: boolean;
  onJumpView: (lng: number, lat: number, zoom: number) => void;
}

const LAYER_ICONS: Record<YieldLayerKey, ComponentType<{ className?: string }>> = {
  overview: Compass,
  elevation: Mountain,
  pop: Users,
  prod: Factory,
  food: Wheat,
  energy: Zap,
  trade: Ship,
};

const LAYER_ORDER: YieldLayerKey[] = [
  'overview',
  'elevation',
  'pop',
  'prod',
  'food',
  'energy',
  'trade',
];

const DOCK_LABELS: Record<YieldLayerKey, string> = {
  overview: 'Tổng quan',
  elevation: 'Độ cao',
  pop: 'Dân số',
  prod: 'Công nghiệp',
  food: 'Nông nghiệp',
  energy: 'Năng lượng',
  trade: 'Giao thương',
};

export function LayerDock({
  activeLayer,
  onSelectLayer,
  is3D,
  onToggle3D,
  showBanners,
  onToggleBanners,
  showInfra,
  onToggleInfra,
  showHistory,
  onToggleHistory,
  inspectorOpen,
  onJumpView,
}: LayerDockProps) {
  const [mapMenuOpen, setMapMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mapMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setMapMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMapMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mapMenuOpen]);

  const activeMapCount =
    (showBanners ? 1 : 0) + (is3D ? 1 : 0) + (showInfra ? 1 : 0) + (showHistory ? 1 : 0);

  return (
    <nav
      aria-label="Lớp dữ liệu bản đồ"
      className={`fixed bottom-3 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 z-[25] max-w-[calc(100vw-1rem)] transition-[right] duration-200 ${
        inspectorOpen
          ? 'md:right-[356px] md:max-w-[calc(100vw-548px)]'
          : 'md:right-3 md:max-w-[calc(100vw-204px)]'
      }`}
    >
      {mapMenuOpen && (
        <div
          ref={popoverRef}
          className="absolute bottom-full left-0 mb-2 z-40 w-56 rounded-md border border-[#8e7645] bg-[#121a24]/98 p-2.5 shadow-2xl backdrop-blur-md space-y-2.5"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#f3dca0]">
            Lớp hiển thị
          </p>
          <div className="space-y-1.5 text-xs">
            <button
              type="button"
              onClick={onToggleBanners}
              className="flex w-full items-center justify-between rounded px-2 py-1.5 hover:bg-[#1a242d] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-slate-200">
                <Building2 className="h-3.5 w-3.5 text-[#d4af37]" />
                Nhãn đô thị
              </span>
              <span
                className={`h-4 w-7 rounded-full p-0.5 transition-colors ${
                  showBanners ? 'bg-[#c9a44c]' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`block h-3 w-3 rounded-full bg-[#0b1116] transition-transform ${
                    showBanners ? 'translate-x-3' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={onToggle3D}
              className="flex w-full items-center justify-between rounded px-2 py-1.5 hover:bg-[#1a242d] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-slate-200">
                <Box className="h-3.5 w-3.5 text-[#d4af37]" />
                Nâng khối 3D
              </span>
              <span
                className={`h-4 w-7 rounded-full p-0.5 transition-colors ${
                  is3D ? 'bg-[#c9a44c]' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`block h-3 w-3 rounded-full bg-[#0b1116] transition-transform ${
                    is3D ? 'translate-x-3' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleHistory}
              className="flex w-full items-center justify-between rounded px-2 py-1.5 hover:bg-[#1a242d] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-slate-200">
                <ScrollText className="h-3.5 w-3.5 text-[#d4af37]" />
                Di tích Lịch sử
              </span>
              <span
                className={`h-4 w-7 rounded-full p-0.5 transition-colors ${
                  showHistory ? 'bg-[#c9a44c]' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`block h-3 w-3 rounded-full bg-[#0b1116] transition-transform ${
                    showHistory ? 'translate-x-3' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>
          </div>

          <div className="border-t border-[#8e7645]/35 pt-2 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#f3dca0] mb-1">
              Định vị nhanh
            </p>
            <button
              type="button"
              onClick={() => {
                onJumpView(112.0, 16.5, 7.6);
                setMapMenuOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded px-2 py-1 text-left text-[11px] text-slate-200 hover:bg-[#1a242d] hover:text-[#f6e3a1] cursor-pointer"
            >
              <Anchor className="h-3 w-3 text-[#d4af37]" />
              Quần đảo Hoàng Sa (Đà Nẵng)
            </button>
            <button
              type="button"
              onClick={() => {
                onJumpView(114.0, 10.0, 6.7);
                setMapMenuOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded px-2 py-1 text-left text-[11px] text-slate-200 hover:bg-[#1a242d] hover:text-[#f6e3a1] cursor-pointer"
            >
              <Anchor className="h-3 w-3 text-[#d4af37]" />
              Quần đảo Trường Sa (Khánh Hòa)
            </button>
            <button
              type="button"
              onClick={() => {
                onJumpView(108.2, 15.8, 5.1);
                setMapMenuOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded px-2 py-1 text-left text-[11px] text-slate-200 hover:bg-[#1a242d] hover:text-[#f6e3a1] cursor-pointer"
            >
              <Compass className="h-3 w-3 text-[#d4af37]" />
              Toàn cảnh Việt Nam
            </button>
          </div>
        </div>
      )}

      <div
        style={{
          background:
            'linear-gradient(to right,#121a24 30%,transparent) left center/24px 100% no-repeat local, linear-gradient(to left,#121a24 30%,transparent) right center/24px 100% no-repeat local, linear-gradient(to right,rgba(212,175,55,.6),transparent) left center/10px 100% no-repeat scroll, linear-gradient(to left,rgba(212,175,55,.6),transparent) right center/10px 100% no-repeat scroll, rgba(18,26,36,.95)',
        }}
        className="relative flex items-center gap-1 rounded-md border border-[#8e7645] p-1 shadow-[0_6px_24px_rgba(0,0,0,0.68)] backdrop-blur-md overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* Resources / Infra toggle */}
        <button
          type="button"
          onClick={onToggleInfra}
          aria-pressed={showInfra}
          title="Bật/tắt đường cao tốc & biểu tượng hạ tầng"
          className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
            showInfra
              ? 'border-[#9c8048] bg-[#1d2836] text-[#f3dca0]'
              : 'border-transparent text-slate-300 hover:bg-[#1a242d] hover:text-white'
          }`}
        >
          <Gem className="h-3.5 w-3.5 text-[#d4af37]" />
          <span className={inspectorOpen ? 'hidden 2xl:inline' : 'hidden xl:inline'}>Hạ tầng</span>
        </button>

        {/* Historical Sites toggle */}
        <button
          type="button"
          onClick={onToggleHistory}
          aria-pressed={showHistory}
          title="Bật/tắt lớp Di tích Lịch sử & Chủ quyền Biển đảo"
          className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
            showHistory
              ? 'border-[#e2c26d] bg-gradient-to-b from-[#6f5525] to-[#463414] text-[#fff6dc]'
              : 'border-transparent text-slate-300 hover:bg-[#1a242d] hover:text-white'
          }`}
        >
          <ScrollText className="h-3.5 w-3.5 text-[#d4af37]" />
          <span className={inspectorOpen ? 'hidden 2xl:inline' : 'hidden xl:inline'}>Lịch sử</span>
        </button>

        {/* Map Layers Popover Trigger */}
        <div ref={triggerRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMapMenuOpen((v) => !v)}
            aria-expanded={mapMenuOpen}
            title="Lớp phủ bản đồ & nhảy nhanh Hoàng Sa / Trường Sa"
            className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
              mapMenuOpen
                ? 'border-[#d4af37] bg-[#1e2a38] text-[#f6e3a1]'
                : 'border-[#6e5b37]/70 bg-[#17212d] text-[#f3dca0] hover:border-[#d4af37]'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5 text-[#d4af37]" />
            <span className={inspectorOpen ? 'hidden 2xl:inline' : 'hidden xl:inline'}>Bản đồ</span>
            <span className="rounded-full bg-[#c9a44c] px-1.5 text-[11px] font-bold text-[#111822] tabular-nums">
              {activeMapCount}
            </span>
          </button>
        </div>

        <div className="mx-0.5 h-5 w-px bg-[#8e7645]/45 shrink-0" />

        {/* 7 Lens Buttons with Gold-Bronze Active Fill */}
        {LAYER_ORDER.map((key) => {
          const meta = LAYER_META[key];
          const Icon = LAYER_ICONS[key];
          const isActive = activeLayer === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectLayer(key)}
              title={meta.description}
              aria-label={DOCK_LABELS[key]}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'border-[#e2c26d] bg-gradient-to-b from-[#7b622f] to-[#4f3d1c] text-[#fff6dc] shadow-inner'
                  : 'border-transparent text-slate-200/90 hover:bg-[#1a242d] hover:text-white'
              }`}
            >
              <span style={{ color: isActive ? '#fff6dc' : meta.accent }}>
                <Icon className="h-3.5 w-3.5" />
              </span>
              <span
                className={
                  inspectorOpen
                    ? isActive
                      ? 'hidden sm:inline'
                      : 'hidden 2xl:inline'
                    : isActive
                      ? 'inline'
                      : 'inline md:hidden xl:inline'
                }
              >
                {DOCK_LABELS[key]}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

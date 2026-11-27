import { Box, Building2, Compass, Factory, MapPin, Ship, Users, Wheat, Zap } from 'lucide-react';
import type { ComponentType } from 'react';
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
}

const LAYER_ICONS: Record<YieldLayerKey, ComponentType<{ className?: string }>> = {
  overview: Compass,
  pop: Users,
  prod: Factory,
  food: Wheat,
  energy: Zap,
  trade: Ship,
};

const LAYER_ORDER: YieldLayerKey[] = ['overview', 'pop', 'prod', 'food', 'energy', 'trade'];

export function LayerDock({
  activeLayer,
  onSelectLayer,
  is3D,
  onToggle3D,
  showBanners,
  onToggleBanners,
  showInfra,
  onToggleInfra,
}: LayerDockProps) {
  return (
    <nav
      aria-label="Lớp dữ liệu bản đồ"
      className="fixed bottom-3 left-1/2 z-20 -translate-x-1/2 max-w-[calc(100vw-1rem)]"
    >
      <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-xl border border-[#d4af37]/50 bg-[#141d24]/94 px-2 py-1.5 shadow-2xl backdrop-blur-md">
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
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#1a242d] border-[#d4af37] text-[#f6e3a1] shadow-inner'
                  : 'border-transparent text-slate-300 hover:bg-[#1a242d]/70 hover:text-white'
              }`}
            >
              <span style={{ color: isActive ? meta.accent : undefined }}>
                <Icon className="h-3.5 w-3.5" />
              </span>
              <span>{meta.shortLabel}</span>
            </button>
          );
        })}

        <div className="mx-1 h-5 w-px bg-[#d4af37]/30 shrink-0" />

        <button
          type="button"
          onClick={onToggle3D}
          aria-pressed={is3D}
          title="Bật/tắt chế độ nâng khối 3D theo chỉ số"
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            is3D
              ? 'bg-[#d4af37]/20 border-[#d4af37] text-[#f6e3a1]'
              : 'border-slate-700/70 bg-[#0b1116]/60 text-slate-300 hover:border-[#d4af37]/50'
          }`}
        >
          <Box className="h-3.5 w-3.5" />
          <span>3D</span>
        </button>

        <button
          type="button"
          onClick={onToggleBanners}
          aria-pressed={showBanners}
          title="Bật/tắt nhãn đô thị"
          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs whitespace-nowrap transition-colors cursor-pointer ${
            showBanners
              ? 'bg-[#1a242d] border-[#d4af37]/60 text-[#f3dca0]'
              : 'border-slate-700/70 bg-[#0b1116]/60 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Building2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Đô thị</span>
        </button>

        <button
          type="button"
          onClick={onToggleInfra}
          aria-pressed={showInfra}
          title="Bật/tắt điểm hạ tầng thực tế"
          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs whitespace-nowrap transition-colors cursor-pointer ${
            showInfra
              ? 'bg-[#1a242d] border-[#d4af37]/60 text-[#f3dca0]'
              : 'border-slate-700/70 bg-[#0b1116]/60 text-slate-400 hover:text-slate-200'
          }`}
        >
          <MapPin className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Hạ tầng</span>
        </button>
      </div>
    </nav>
  );
}

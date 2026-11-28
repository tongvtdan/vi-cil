import { Compass, Landmark } from 'lucide-react';
import type { HistoricalSite } from '../../types/hex';
import { CATEGORY_LABELS_VI, ERA_META } from '../../data/historySites';

interface SiteCardProps {
  selectedSite: HistoricalSite | null;
}

export function SiteCard({ selectedSite }: SiteCardProps) {
  return (
    <>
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
    </>
  );
}

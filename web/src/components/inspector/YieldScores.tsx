import { Lightbulb } from 'lucide-react';
import type { AppMode, HexTile, HexYields, ProvinceSummary, YieldKey } from '../../types/hex';
import { LAYER_META, STUDENT_YIELD_LABELS, YIELD_KEYS } from '../../utils/mapMeta';
import { buildCausalReasons } from './causalReasons';

interface YieldScoresProps {
  tile: HexTile | null;
  provinceSummary: ProvinceSummary | null;
  displayYields: HexYields;
  nationalAvg: HexYields;
  totalProvinces: number;
  appMode: AppMode;
  regionName: string;
}

export function YieldScores({ tile, provinceSummary, displayYields, nationalAvg, totalProvinces, appMode, regionName }: YieldScoresProps) {
  return (
    <>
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
    </>
  );
}

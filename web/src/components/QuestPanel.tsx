import { useState } from 'react';
import { Award, CheckCircle2, HelpCircle, RotateCcw, Sparkles, X } from 'lucide-react';
import type { QuestDefinition } from '../types/hex';
import { DISCOVERY_QUESTS } from '../data/quests';
import { LAYER_META } from '../utils/mapMeta';

export interface QuestFeedback {
  type: 'success' | 'retry';
  message: string;
  takeaway?: string;
}

interface QuestPanelProps {
  open: boolean;
  onClose: () => void;
  activeQuestId: string;
  completedIds: string[];
  feedback: QuestFeedback | null;
  onSelectQuest: (questId: string) => void;
  onUseHint: (quest: QuestDefinition) => void;
  onResetProgress: () => void;
}

export function QuestPanel({
  open,
  onClose,
  activeQuestId,
  completedIds,
  feedback,
  onSelectQuest,
  onUseHint,
  onResetProgress,
}: QuestPanelProps) {
  const [revealedHintForId, setRevealedHintForId] = useState<string | null>(null);

  if (!open) return null;

  const activeQuest =
    DISCOVERY_QUESTS.find((q) => q.id === activeQuestId) ?? DISCOVERY_QUESTS[0];
  const activeIdx = DISCOVERY_QUESTS.findIndex((q) => q.id === activeQuest.id);
  const nextQuest =
    DISCOVERY_QUESTS.find((q) => q.id !== activeQuest.id && !completedIds.includes(q.id)) ??
    DISCOVERY_QUESTS[(activeIdx + 1) % DISCOVERY_QUESTS.length];
  const pct = Math.round((completedIds.length / DISCOVERY_QUESTS.length) * 100);
  const showHintText = revealedHintForId === activeQuest.id;

  return (
    <aside
      aria-label="Nhiệm vụ Khám phá Địa lý"
      className="fixed left-3 top-[6.25rem] z-20 w-[calc(100vw-1.5rem)] max-w-[300px] rounded-xl border border-[#d4af37]/55 bg-[#141d24]/95 shadow-2xl backdrop-blur-md overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#d4af37]/25 px-3 py-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Award className="h-3.5 w-3.5 text-[#d4af37] shrink-0" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#f3dca0] truncate">
            Nhiệm vụ Khám phá
          </span>
          <span className="rounded bg-[#d4af37]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#f6e3a1] tabular-nums shrink-0">
            {completedIds.length}/{DISCOVERY_QUESTS.length}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {completedIds.length > 0 && (
            <button
              type="button"
              onClick={onResetProgress}
              title="Làm lại toàn bộ nhiệm vụ"
              aria-label="Đặt lại tiến độ nhiệm vụ"
              className="rounded p-1 text-slate-300 hover:bg-[#1a242d] hover:text-[#f6e3a1] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng nhiệm vụ"
            className="rounded p-1 text-slate-300 hover:bg-[#1a242d] hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 w-full bg-[#0b1116]">
        <div
          className="h-full bg-gradient-to-r from-[#d4af37] to-emerald-400 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="civ-scroll max-h-[45vh] md:max-h-[calc(100vh-25rem)] overflow-y-auto p-2.5 space-y-2.5">
        {/* Active Quest Card */}
        <div className="rounded-lg border border-[#d4af37]/45 bg-[#1a242d]/90 p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#d4af37]">
              Thử thách #{activeIdx + 1}
            </span>
            <span
              className="rounded px-1.5 py-0.5 text-[10px] font-medium bg-[#0b1116]/85"
              style={{ color: LAYER_META[activeQuest.layer].accent }}
            >
              Lớp: {LAYER_META[activeQuest.layer].shortLabel}
            </span>
          </div>

          <h3 className="text-xs font-bold text-[#f6e3a1] leading-snug">
            {activeQuest.title}
          </h3>
          <p className="text-[11px] leading-relaxed text-slate-200">{activeQuest.prompt}</p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setRevealedHintForId(activeQuest.id);
                onUseHint(activeQuest);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-[#d4af37]/50 bg-[#0b1116]/85 px-2.5 py-1 text-[11px] font-semibold text-[#f3dca0] hover:border-[#d4af37] hover:bg-[#d4af37]/15 cursor-pointer"
            >
              <HelpCircle className="h-3 w-3 text-[#d4af37]" />
              <span>Gợi ý</span>
            </button>
            <span className="text-[10px] text-slate-400">
              Bấm ô hoặc tìm tỉnh trên bản đồ
            </span>
          </div>

          {showHintText && (
            <div className="rounded-md border border-[#d4af37]/30 bg-[#0b1116]/80 px-2.5 py-1.5 text-[11px] text-amber-200">
              {activeQuest.hint}
            </div>
          )}

          {feedback && (
            <div
              className={`rounded-md border px-2.5 py-2 text-[11px] space-y-1.5 ${
                feedback.type === 'success'
                  ? 'border-emerald-500/55 bg-emerald-950/35 text-emerald-200'
                  : 'border-amber-500/45 bg-amber-950/30 text-amber-200'
              }`}
            >
              <div className="font-semibold flex items-center gap-1">
                {feedback.type === 'success' && (
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
              {feedback.takeaway && (
                <p className="text-[10px] leading-relaxed text-slate-200">
                  <strong>Bạn có biết?</strong> {feedback.takeaway}
                </p>
              )}
              {feedback.type === 'success' && nextQuest && (
                <button
                  type="button"
                  onClick={() => {
                    setRevealedHintForId(null);
                    onSelectQuest(nextQuest.id);
                  }}
                  className="mt-1 inline-flex items-center gap-1 rounded border border-emerald-400/50 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
                >
                  Nhiệm vụ tiếp theo →
                </button>
              )}
            </div>
          )}
        </div>

        {/* Quest List */}
        <div className="space-y-1">
          <p className="text-[10px] uppercase tracking-wider text-slate-400 px-0.5">
            Danh sách thử thách
          </p>
          {DISCOVERY_QUESTS.map((q, idx) => {
            const done = completedIds.includes(q.id);
            const isCurrent = q.id === activeQuest.id;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setRevealedHintForId(null);
                  onSelectQuest(q.id);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2 py-1.5 text-left text-[11px] transition-colors cursor-pointer ${
                  isCurrent
                    ? 'border-[#d4af37] bg-[#1a242d] text-[#f6e3a1]'
                    : 'border-slate-800/80 bg-[#0b1116]/60 text-slate-300 hover:border-[#d4af37]/45 hover:text-white'
                }`}
              >
                <span className="truncate">
                  {idx + 1}. {q.title}
                </span>
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-slate-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookMarked,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import type { GradeBand, QuestDefinition, StoryTour } from '../types/hex';
import { LAYER_META } from '../utils/mapMeta';

export interface QuestFeedback {
  type: 'success' | 'retry';
  message: string;
  takeaway?: string;
}

interface QuestPanelProps {
  open: boolean;
  onClose: () => void;
  quests: QuestDefinition[];
  activeQuestId: string;
  completedIds: string[];
  feedback: QuestFeedback | null;
  onSelectQuest: (questId: string) => void;
  onUseHint: (quest: QuestDefinition) => void;
  onResetProgress: () => void;
  tours: StoryTour[];
  activeTourId: string | null;
  tourStepIdx: number;
  onStartTour: (tourId: string) => void;
  onChangeTourStep: (stepIdx: number) => void;
  onExitTour: () => void;
}

const GRADE_OPTIONS: { key: GradeBand; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'primary', label: 'Tiểu học' },
  { key: 'middle', label: 'THCS' },
  { key: 'high', label: 'THPT' },
];

export function QuestPanel({
  open,
  onClose,
  quests,
  activeQuestId,
  completedIds,
  feedback,
  onSelectQuest,
  onUseHint,
  onResetProgress,
  tours,
  activeTourId,
  tourStepIdx,
  onStartTour,
  onChangeTourStep,
  onExitTour,
}: QuestPanelProps) {
  const [tab, setTab] = useState<'quests' | 'tours'>(activeTourId ? 'tours' : 'quests');
  const [gradeBand, setGradeBand] = useState<GradeBand>('all');
  const [revealedHintForId, setRevealedHintForId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  // Sync tab when a tour starts externally (e.g. from Almanac) while preserving 'tours' on exit
  useEffect(() => {
    if (activeTourId) {
      setTab('tours');
    }
  }, [activeTourId]);

  const effectiveTab = activeTourId ? 'tours' : tab;

  const filteredQuests = useMemo(
    () => (gradeBand === 'all' ? quests : quests.filter((q) => q.gradeBand === gradeBand)),
    [quests, gradeBand],
  );

  if (!open || quests.length === 0) return null;

  const activeQuest =
    filteredQuests.find((q) => q.id === activeQuestId) ??
    quests.find((q) => q.id === activeQuestId) ??
    filteredQuests[0] ??
    quests[0];
  const activeIdx = filteredQuests.findIndex((q) => q.id === activeQuest.id);
  const displayIdx = activeIdx >= 0 ? activeIdx : quests.findIndex((q) => q.id === activeQuest.id);
  const nextQuest =
    filteredQuests.find((q) => q.id !== activeQuest.id && !completedIds.includes(q.id)) ??
    quests.find((q) => q.id !== activeQuest.id && !completedIds.includes(q.id)) ??
    quests[(quests.findIndex((q) => q.id === activeQuest.id) + 1) % quests.length];

  const pct = Math.round((completedIds.length / quests.length) * 100);
  const showHintText = revealedHintForId === activeQuest.id;
  const selectedQuizChoice = quizAnswers[activeQuest.id];

  const activeTour = activeTourId ? tours.find((t) => t.id === activeTourId) ?? null : null;
  const activeStep = activeTour ? activeTour.steps[tourStepIdx] ?? activeTour.steps[0] : null;

  return (
    <aside
      aria-label="Nhiệm vụ & Chủ đề chung Lịch sử – Địa lí"
      className="fixed left-3 top-[52px] z-20 w-[calc(100vw-1.5rem)] max-w-[318px] rounded-md border border-[#8e7645] bg-[#121a24]/96 shadow-2xl backdrop-blur-md overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#d4af37]/25 px-3 py-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Award className="h-3.5 w-3.5 text-[#d4af37] shrink-0" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#f3dca0] truncate">
            Học tập Lịch sử – Địa lí
          </span>
          <span className="rounded bg-[#d4af37]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#f6e3a1] tabular-nums shrink-0">
            {completedIds.length}/{quests.length}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {completedIds.length > 0 && effectiveTab === 'quests' && (
            <button
              type="button"
              onClick={() => {
                setQuizAnswers({});
                setRevealedHintForId(null);
                onResetProgress();
              }}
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
            aria-label="Đóng bảng học tập"
            className="rounded p-1 text-slate-300 hover:bg-[#1a242d] hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="grid grid-cols-2 border-b border-slate-800 bg-[#0b1116]/75 p-1 gap-1">
        <button
          type="button"
          onClick={() => {
            if (activeTourId) onExitTour();
            setTab('quests');
          }}
          className={`inline-flex items-center justify-center gap-1 rounded py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
            effectiveTab === 'quests'
              ? 'bg-[#1a242d] text-[#f6e3a1] border border-[#d4af37]/50'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <Compass className="h-3 w-3 text-[#d4af37]" />
          <span>Nhiệm vụ ({quests.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('tours')}
          className={`inline-flex items-center justify-center gap-1 rounded py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
            effectiveTab === 'tours'
              ? 'bg-[#1a242d] text-[#f6e3a1] border border-[#d4af37]/50'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <BookMarked className="h-3 w-3 text-[#d4af37]" />
          <span>Chủ đề chung ({tours.length})</span>
        </button>
      </div>

      {/* Progress bar */}
      {effectiveTab === 'quests' && (
        <div className="h-1 w-full bg-[#0b1116]">
          <div
            className="h-full bg-gradient-to-r from-[#d4af37] to-emerald-400 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}

      <div className="civ-scroll max-h-[50vh] md:max-h-[calc(100vh-20.5rem)] overflow-y-auto p-2.5 space-y-2.5">
        {effectiveTab === 'quests' ? (
          <>
            {/* Grade Band Filter */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none]">
              {GRADE_OPTIONS.map((opt) => {
                const isSelected = gradeBand === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setGradeBand(opt.key);
                      const nextList =
                        opt.key === 'all' ? quests : quests.filter((q) => q.gradeBand === opt.key);
                      if (nextList.length > 0 && !nextList.some((q) => q.id === activeQuest.id)) {
                        setRevealedHintForId(null);
                        onSelectQuest(nextList[0].id);
                      }
                    }}
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#d4af37] bg-[#d4af37]/20 text-[#f6e3a1]'
                        : 'border-slate-700/80 bg-[#0b1116]/70 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Active Quest Card */}
            <div className="rounded-lg border border-[#d4af37]/45 bg-[#1a242d]/90 p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#d4af37]">
                  Thử thách #{displayIdx + 1}
                </span>
                <span
                  className="rounded px-1.5 py-0.5 text-[10px] font-medium bg-[#0b1116]/85"
                  style={{ color: LAYER_META[activeQuest.layer].accent }}
                >
                  Lớp: {LAYER_META[activeQuest.layer].shortLabel}
                </span>
              </div>

              <div className="inline-block rounded bg-emerald-950/60 border border-emerald-500/30 px-1.5 py-0.5 text-[9px] font-medium text-emerald-300">
                {activeQuest.curriculumTag}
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
                  Bấm ô, di tích hoặc tìm tỉnh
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

                  {/* Quick "Why?" Quiz after solving */}
                  {feedback.type === 'success' && activeQuest.quiz && (
                    <div className="mt-2 rounded border border-[#d4af37]/35 bg-[#0b1116]/85 p-2 space-y-1.5">
                      <p className="text-[10px] font-bold text-[#f6e3a1]">
                        Câu hỏi &ldquo;Vì sao?&rdquo;: {activeQuest.quiz.question}
                      </p>
                      <div className="space-y-1">
                        {activeQuest.quiz.options.map((opt, idx) => {
                          const picked = selectedQuizChoice === idx;
                          const isCorrect = idx === activeQuest.quiz!.correctIndex;
                          const hasAnswered = selectedQuizChoice !== undefined;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [activeQuest.id]: idx }))
                              }
                              className={`block w-full rounded border px-2 py-1 text-left text-[10px] transition-colors cursor-pointer ${
                                hasAnswered
                                  ? isCorrect
                                    ? 'border-emerald-400/70 bg-emerald-950/60 text-emerald-200'
                                    : picked
                                      ? 'border-rose-400/70 bg-rose-950/50 text-rose-200'
                                      : 'border-slate-800 bg-[#121a24] text-slate-400'
                                  : 'border-slate-700 bg-[#121a24] text-slate-200 hover:border-[#d4af37]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {selectedQuizChoice !== undefined && (
                        <p className="text-[10px] leading-relaxed text-amber-200 pt-0.5">
                          {activeQuest.quiz.explanation}
                        </p>
                      )}
                    </div>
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
                Danh sách thử thách ({filteredQuests.length})
              </p>
              {filteredQuests.map((q, idx) => {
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
          </>
        ) : activeTour && activeStep ? (
          /* Active Story Tour Player */
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded bg-[#d4af37]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#f6e3a1]">
                Chặng {tourStepIdx + 1}/{activeTour.steps.length}
              </span>
              <button
                type="button"
                onClick={onExitTour}
                className="text-[10px] text-slate-300 hover:text-[#f6e3a1] underline cursor-pointer"
              >
                Thoát hành trình
              </button>
            </div>

            <div className="flex gap-1">
              {activeTour.steps.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => onChangeTourStep(idx)}
                  aria-label={`Chặng ${idx + 1}: ${s.title}`}
                  className={`h-1.5 flex-1 rounded-full transition-colors cursor-pointer ${
                    idx <= tourStepIdx ? 'bg-[#d4af37]' : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>

            <div className="rounded-lg border border-[#d4af37]/50 bg-[#1a242d]/90 p-2.5 space-y-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                  {activeTour.shortTitle} · {activeTour.gradeLabel}
                </p>
                <h3 className="text-xs font-bold text-[#f6e3a1] mt-0.5">{activeStep.title}</h3>
                <p className="text-[10px] text-amber-200/80">{activeStep.subtitle}</p>
              </div>

              <p className="text-[11px] leading-relaxed text-slate-200">{activeStep.narration}</p>

              <div className="rounded-md border border-emerald-500/35 bg-emerald-950/30 px-2.5 py-1.5 text-[10px] leading-relaxed text-emerald-200">
                <strong>Điểm cốt lõi:</strong> {activeStep.takeaway}
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={tourStepIdx === 0}
                  onClick={() => onChangeTourStep(Math.max(0, tourStepIdx - 1))}
                  className="inline-flex items-center gap-1 rounded border border-slate-700 bg-[#0b1116] px-2.5 py-1 text-[11px] text-slate-200 hover:border-[#d4af37] disabled:opacity-40 cursor-pointer disabled:cursor-default"
                >
                  <ChevronLeft className="h-3 w-3" />
                  <span>Chặng trước</span>
                </button>
                {tourStepIdx < activeTour.steps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => onChangeTourStep(tourStepIdx + 1)}
                    className="inline-flex items-center gap-1 rounded border border-[#e2c26d] bg-gradient-to-b from-[#c49f4c] to-[#8c6c28] px-2.5 py-1 text-[11px] font-bold text-[#111822] hover:brightness-110 cursor-pointer"
                  >
                    <span>Chặng tiếp</span>
                    <ChevronRight className="h-3 w-3" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onExitTour}
                    className="inline-flex items-center gap-1 rounded border border-emerald-400/60 bg-emerald-600/25 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-600/40 cursor-pointer"
                  >
                    <span>Hoàn thành ✓</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* 3 Integrated Story Tours List */
          <div className="space-y-2">
            <p className="text-[10px] leading-relaxed text-slate-300">
              3 hành trình camera tương tác bám sát <strong>Chủ đề chung GDPT 2018</strong> kết
              hợp bản đồ Địa lí và dòng thời gian Lịch sử:
            </p>
            {tours.map((tour) => (
              <div
                key={tour.id}
                className="rounded-lg border border-slate-700/80 bg-[#1a242d]/85 p-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-emerald-950/60 border border-emerald-500/30 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300">
                    {tour.gradeLabel}
                  </span>
                  <span className="text-[10px] text-slate-400">{tour.steps.length} chặng</span>
                </div>
                <h3 className="text-xs font-bold text-[#f6e3a1] leading-snug">{tour.title}</h3>
                <p className="text-[11px] leading-relaxed text-slate-300">{tour.description}</p>
                <button
                  type="button"
                  onClick={() => onStartTour(tour.id)}
                  className="inline-flex items-center gap-1.5 rounded border border-[#d4af37]/60 bg-[#0b1116] px-2.5 py-1 text-[11px] font-semibold text-[#f3dca0] hover:border-[#d4af37] hover:bg-[#d4af37]/15 cursor-pointer"
                >
                  <Play className="h-3 w-3 text-[#d4af37]" />
                  <span>Bắt đầu hành trình</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Navigation, Scale, X } from 'lucide-react';
import type { AppMode, ProvinceSummary, YieldKey } from '../types/hex';
import { LAYER_META, STUDENT_YIELD_LABELS, YIELD_KEYS } from '../utils/mapMeta';

interface ProvinceCompareProps {
  open: boolean;
  onClose: () => void;
  provinces: ProvinceSummary[];
  appMode: AppMode;
  initialProvinceA?: string | null;
  onFlyProvince: (province: string) => void;
}

export function ProvinceCompare({
  open,
  onClose,
  provinces,
  appMode,
  initialProvinceA,
  onFlyProvince,
}: ProvinceCompareProps) {
  const sortedProvinces = useMemo(
    () => [...provinces].sort((a, b) => a.province.localeCompare(b.province, 'vi')),
    [provinces],
  );

  const [provAName, setProvAName] = useState<string>('Hà Nội');
  const [provBName, setProvBName] = useState<string>('TP. Hồ Chí Minh');

  useEffect(() => {
    if (!open || sortedProvinces.length === 0) return;
    if (initialProvinceA && sortedProvinces.some((p) => p.province === initialProvinceA)) {
      setProvAName(initialProvinceA);
      if (initialProvinceA === provBName) {
        const alt = sortedProvinces.find((p) => p.province !== initialProvinceA);
        if (alt) setProvBName(alt.province);
      }
    }
  }, [open, initialProvinceA, sortedProvinces, provBName]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || sortedProvinces.length === 0) return null;

  const provA =
    sortedProvinces.find((p) => p.province === provAName) ?? sortedProvinces[0];
  const provB =
    sortedProvinces.find((p) => p.province === provBName) ??
    sortedProvinces[1] ??
    sortedProvinces[0];

  const aWins = YIELD_KEYS.filter((k) => provA.avgYields[k] > provB.avgYields[k]).length;
  const bWins = YIELD_KEYS.filter((k) => provB.avgYields[k] > provA.avgYields[k]).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="So sánh 2 Tỉnh/Thành"
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#070d14]/75 backdrop-blur-sm p-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl border border-[#d4af37]/60 bg-[#141d24] shadow-2xl overflow-hidden"
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#8b6b1c] via-[#d4af37] to-[#8b6b1c]" />

        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#d4af37]/25 px-4 py-3">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-[#d4af37]" />
            <h2 className="font-display text-sm sm:text-base font-bold tracking-wider text-[#f3dca0]">
              SO SÁNH ĐỊA PHƯƠNG
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ so sánh"
            className="rounded-md border border-slate-700 bg-[#1a242d] p-1 text-slate-300 hover:border-[#d4af37] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="civ-scroll overflow-y-auto p-4 space-y-4">
          {/* Selectors */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <select
              aria-label="Chọn tỉnh thứ nhất"
              value={provA.province}
              onChange={(e) => setProvAName(e.target.value)}
              className="w-full rounded-lg border border-[#d4af37]/45 bg-[#0b1116] px-2.5 py-2 text-xs font-semibold text-[#f6e3a1] focus:border-[#d4af37] focus:outline-none"
            >
              {sortedProvinces.map((p) => (
                <option key={p.province} value={p.province}>
                  {p.province}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setProvAName(provB.province);
                setProvBName(provA.province);
              }}
              aria-label="Đổi vị trí 2 tỉnh"
              className="rounded-lg border border-[#d4af37]/40 bg-[#1a242d] p-2 text-[#d4af37] hover:border-[#d4af37] cursor-pointer"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </button>

            <select
              aria-label="Chọn tỉnh thứ hai"
              value={provB.province}
              onChange={(e) => setProvBName(e.target.value)}
              className="w-full rounded-lg border border-[#d4af37]/45 bg-[#0b1116] px-2.5 py-2 text-xs font-semibold text-[#f6e3a1] focus:border-[#d4af37] focus:outline-none"
            >
              {sortedProvinces.map((p) => (
                <option key={p.province} value={p.province}>
                  {p.province}
                </option>
              ))}
            </select>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-3">
            {[provA, provB].map((prov, idx) => (
              <div
                key={`${prov.province}-${idx}`}
                className="rounded-lg border border-slate-700/80 bg-[#1a242d]/85 p-3 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#f6e3a1]">{prov.province}</div>
                    <div className="text-[11px] text-slate-400">{prov.region}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onFlyProvince(prov.province);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 rounded border border-[#d4af37]/40 bg-[#0b1116] px-2 py-1 text-[10px] text-[#f3dca0] hover:border-[#d4af37] cursor-pointer shrink-0"
                  >
                    <Navigation className="h-3 w-3 text-[#d4af37]" />
                    <span>Bay tới</span>
                  </button>
                </div>
                <div className="text-[11px] text-slate-300">
                  Quy mô: <strong>{prov.hexCount}</strong> ô H3 (~
                  {(prov.hexCount * 36).toLocaleString('vi-VN')} km²)
                </div>
              </div>
            ))}
          </div>

          {/* 5 Yield Bars Comparison */}
          <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0b1116]/65 p-3">
            {YIELD_KEYS.map((key: YieldKey) => {
              const meta = LAYER_META[key];
              const label =
                appMode === 'explorer' ? STUDENT_YIELD_LABELS[key].label : meta.label;
              const valA = Math.round(provA.avgYields[key]);
              const valB = Math.round(provB.avgYields[key]);
              const winA = valA > valB;
              const winB = valB > valA;

              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-bold tabular-nums ${
                        winA ? 'text-[#f6e3a1]' : 'text-slate-300'
                      }`}
                    >
                      {valA} <span className="text-[10px] font-normal text-slate-400">(#{provA.ranks[key]}/63)</span>
                    </span>
                    <span className="text-[11px] font-medium text-slate-200">{label}</span>
                    <span
                      className={`font-bold tabular-nums ${
                        winB ? 'text-[#f6e3a1]' : 'text-slate-300'
                      }`}
                    >
                      <span className="text-[10px] font-normal text-slate-400">(#{provB.ranks[key]}/63)</span>{' '}
                      {valB}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="flex justify-end h-2 rounded-l-full bg-[#141d24] overflow-hidden">
                      <div
                        className="h-full rounded-l-full transition-all duration-300"
                        style={{
                          width: `${valA}%`,
                          backgroundColor: meta.accent,
                          opacity: winB ? 0.5 : 1,
                        }}
                      />
                    </div>
                    <div className="flex justify-start h-2 rounded-r-full bg-[#141d24] overflow-hidden">
                      <div
                        className="h-full rounded-r-full transition-all duration-300"
                        style={{
                          width: `${valB}%`,
                          backgroundColor: meta.accent,
                          opacity: winA ? 0.5 : 1,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Notable Features */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[provA, provB].map((prov, idx) => (
              <div
                key={`${prov.province}-feats-${idx}`}
                className="rounded-lg border border-slate-800 bg-[#1a242d]/60 p-2.5"
              >
                <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                  Công trình tiêu biểu · {prov.province}
                </p>
                <div className="flex flex-wrap gap-1">
                  {prov.topFeatures.slice(0, 4).map((feat) => (
                    <span
                      key={feat}
                      className="rounded border border-slate-700 bg-[#0b1116]/85 px-1.5 py-0.5 text-[10px] text-slate-200"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Insight */}
          <div className="rounded-lg border border-[#d4af37]/35 bg-[#d4af37]/10 px-3 py-2 text-xs text-[#f3dca0]">
            Nhận xét nhanh: <strong>{provA.province}</strong> nhỉnh hơn ở{' '}
            <strong>{aWins}/5</strong> chỉ số, còn <strong>{provB.province}</strong> nhỉnh hơn ở{' '}
            <strong>{bWins}/5</strong> chỉ số — phản ánh thế mạnh địa lý và hạ tầng đặc thù của từng vùng.
          </div>
        </div>
      </div>
    </div>
  );
}

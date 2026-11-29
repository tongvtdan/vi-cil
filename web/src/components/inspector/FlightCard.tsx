import { useEffect, useRef } from 'react';
import { ArrowRight, Clock, LocateFixed, Plane, Route } from 'lucide-react';
import type { FlightRoutePlan, VietnamAirport } from '../../types/hex';
import { VIETNAM_AIRPORTS, formatFlightDurationVi } from '../../data/airports';

interface FlightCardProps {
  flightPlan: FlightRoutePlan;
  visible?: boolean;
  onToggleFlightPlan: () => void;
  onChangeFlightOrigin: (iata: string) => void;
  onZoomToAirport: (airport: VietnamAirport) => void;
  onFitFlightCorridor: () => void;
}

export function FlightCard({ flightPlan, visible = true, onToggleFlightPlan, onChangeFlightOrigin, onZoomToAirport, onFitFlightCorridor }: FlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const arrivalTargetLabel = flightPlan.archipelago || flightPlan.targetKind === 'site'
    ? flightPlan.targetName
    : flightPlan.targetKind === 'province'
      ? `điểm đại diện của địa phận ${flightPlan.targetName}`
      : `vị trí đang chọn tại ${flightPlan.targetName}`;

  useEffect(() => {
    if (!visible) return;
    cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [visible]);

  return (
    <>
      <div
        ref={cardRef}
        className="rounded-lg border border-sky-400/55 bg-gradient-to-b from-[#132234]/95 to-[#111923]/98 p-3 space-y-3 shadow-lg"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1">
              <Plane className="h-3 w-3 shrink-0" />
              <span>Đề xuất Bay tới {flightPlan.targetName}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleFlightPlan}
            className="text-[11px] text-slate-400 hover:text-white cursor-pointer shrink-0"
          >
            Ẩn
          </button>
        </div>

        {/* Nearest Airport */}
        <div className="rounded-md border border-[#d4af37]/45 bg-[#0b1116]/85 p-2.5 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                Sân bay gần nhất
              </span>
              <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                <span className="rounded bg-[#d4af37] px-1.5 py-0.5 text-[11px] font-extrabold text-[#111822] tracking-wider">
                  {flightPlan.destination.iata}
                </span>
                <span className="text-xs font-bold text-[#f6e3a1]">
                  {flightPlan.destination.name}
                </span>
              </div>
            </div>
            <span
              className={`rounded px-1.5 py-0.5 text-[11px] font-semibold shrink-0 ${
                flightPlan.destination.international
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                  : 'bg-slate-800 text-slate-300 border border-slate-700'
              }`}
            >
              {flightPlan.destination.international ? 'Quốc tế' : 'Nội địa'}
            </span>
          </div>

          <p className="text-xs text-slate-300">
            {flightPlan.lastMileKm < 15
              ? 'Nằm ngay tại khu vực điểm đến'
              : flightPlan.archipelago
                ? `Quần đảo nằm ngoài khơi, cách ~${flightPlan.lastMileKm.toLocaleString('vi-VN')} km đường chim bay · hướng ${flightPlan.lastMileBearingVi}`
                : `Cách điểm đến ~${flightPlan.lastMileKm.toLocaleString('vi-VN')} km đường chim bay · hướng ${flightPlan.lastMileBearingVi}`}
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onZoomToAirport(flightPlan.destination)}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-[#d4af37]/45 bg-[#17212d] px-2 py-1 text-[11px] font-semibold text-[#f3dca0] hover:border-[#d4af37] hover:text-white cursor-pointer"
            >
              <LocateFixed className="h-3 w-3 text-[#d4af37]" />
              <span>Phóng tới sân bay</span>
            </button>
            <button
              type="button"
              onClick={onFitFlightCorridor}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-sky-400/45 bg-sky-950/50 px-2 py-1 text-[11px] font-semibold text-sky-200 hover:border-sky-300 hover:text-white cursor-pointer"
            >
              <Route className="h-3 w-3 text-sky-300" />
              <span>Toàn tuyến bay</span>
            </button>
          </div>
        </div>

        {/* Archipelago Sovereignty Note */}
        {flightPlan.archipelagoNote && (
          <div className="rounded-md border border-amber-400/45 bg-amber-950/35 px-2.5 py-2 text-xs leading-relaxed text-amber-200">
            {flightPlan.archipelagoNote}
          </div>
        )}

        {/* Suggested Origins */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Đề xuất hướng bay (Chọn điểm xuất phát)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {flightPlan.suggestedOrigins.map((ap) => {
              const active = ap.iata === flightPlan.origin.iata;
              return (
                <button
                  key={ap.iata}
                  type="button"
                  onClick={() => onChangeFlightOrigin(ap.iata)}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-sky-300 bg-sky-500/25 text-white'
                      : 'border-slate-700 bg-[#0b1116]/80 text-slate-300 hover:border-sky-400/60 hover:text-sky-200'
                  }`}
                >
                  <span className="font-mono font-bold text-sky-300">{ap.iata}</span>
                  <span>{ap.shortName}</span>
                  {ap.isHomeOrigin && (
                    <span className="rounded bg-emerald-500/20 px-1 text-[11px] text-emerald-300 border border-emerald-400/35">
                      Địa phương em
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <select
            aria-label="Chọn sân bay xuất phát"
            value={flightPlan.origin.iata}
            onChange={(e) => onChangeFlightOrigin(e.target.value)}
            className="w-full rounded-md border border-slate-700 bg-[#0b1116] px-2 py-1.5 text-xs text-slate-200 focus:border-sky-400 focus:outline-none"
          >
            {VIETNAM_AIRPORTS.filter((ap) => ap.iata !== flightPlan.destination.iata).map(
              (ap) => (
                <option key={ap.iata} value={ap.iata}>
                  {ap.iata} · {ap.shortName} ({ap.province63})
                </option>
              ),
            )}
          </select>
        </div>

        {/* Primary Flight Leg Details */}
        <div className="rounded-md border border-slate-700/80 bg-[#0b1116]/85 p-2.5 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
            Chặng bay
          </p>
          <div className="flex items-center justify-center gap-2 text-xs font-bold">
            <span className="rounded bg-sky-500/20 border border-sky-400/45 px-2 py-0.5 font-mono text-sky-200">
              {flightPlan.primaryRoute.origin.iata}
            </span>
            <span className="flex items-center gap-1 text-sky-300">
              <span className="h-px w-4 bg-sky-400/60" />
              <Plane className="h-3.5 w-3.5" />
              <ArrowRight className="h-3 w-3 text-[#d4af37]" />
            </span>
            <span className="rounded bg-[#d4af37]/20 border border-[#d4af37]/60 px-2 py-0.5 font-mono text-[#f6e3a1]">
              {flightPlan.primaryRoute.destination.iata}
            </span>
          </div>

          <p className="text-xs text-center text-slate-200">
            {flightPlan.primaryRoute.origin.shortName} → {flightPlan.primaryRoute.destination.shortName}
          </p>

          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded border border-slate-800 bg-[#141d26] px-1.5 py-1.5">
              <span className="text-[11px] uppercase text-slate-400 block">Khoảng cách</span>
              <span className="text-xs font-bold text-slate-100 tabular-nums">
                {flightPlan.primaryRoute.distanceKm.toLocaleString('vi-VN')} km
              </span>
            </div>
            <div className="rounded border border-slate-800 bg-[#141d26] px-1.5 py-1.5">
              <span className="text-[11px] uppercase text-slate-400 flex items-center justify-center gap-0.5">
                <Clock className="h-2.5 w-2.5 text-sky-300" />
                Bay ước tính
              </span>
              <span className="text-xs font-bold text-sky-200 tabular-nums">
                ~{formatFlightDurationVi(flightPlan.primaryRoute.estimatedMinutes)}
              </span>
            </div>
            <div className="rounded border border-slate-800 bg-[#141d26] px-1.5 py-1.5">
              <span className="text-[11px] uppercase text-slate-400 block">Hướng bay</span>
              <span className="text-[11px] font-bold text-[#f3dca0] tabular-nums">
                {flightPlan.primaryRoute.bearingVi} ({flightPlan.primaryRoute.bearingDeg}°)
              </span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400">
            Tọa độ sân bay từ OpenStreetMap; thời gian bay ước tính theo đường chim bay.
          </p>
        </div>

        {flightPlan.lastMileKm >= 15 && (
          <div className="rounded-md border border-amber-400/30 bg-[#0b1116]/85 p-2.5 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-200">
              Từ sân bay đến điểm đã chọn
            </p>
            <p className="text-xs text-slate-200">
              {flightPlan.destination.name} ({flightPlan.destination.iata}) → {arrivalTargetLabel}
            </p>
            <p className="text-[11px] leading-relaxed text-amber-200/90">
              ~{flightPlan.lastMileKm.toLocaleString('vi-VN')} km đường chim bay · hướng {flightPlan.lastMileBearingVi}.
              {flightPlan.archipelago && ' Điểm đến nằm ngoài khơi, cần đi tiếp bằng đường biển hoặc đường không.'}
            </p>
          </div>
        )}
      </div>
    </>
  );
}

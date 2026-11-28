import type { AdminMode, ProvinceSummary } from '../../types/hex';
import { formatAreaVi, formatDensityVi, formatPopulationVi } from '../../utils/mapMeta';

interface ProvinceStatsCardProps {
  provinceSummary: ProvinceSummary | null;
  adminMode: AdminMode;
  totalProvinces: number;
}

export function ProvinceStatsCard({ provinceSummary, adminMode, totalProvinces }: ProvinceStatsCardProps) {
  return (
    <>
    {provinceSummary?.stats && (
      <div className="rounded-lg border border-[#d4af37]/45 bg-gradient-to-b from-[#1a242d] to-[#131b23] p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#f3dca0]">
            Số liệu Thực tế (GSO)
          </p>
          <span className="text-[11px] text-slate-400">
            {provinceSummary.province} · {adminMode === '34' ? '34 tỉnh' : '63 tỉnh'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-md border border-slate-700/70 bg-[#0b1116]/75 px-2.5 py-2">
            <span className="text-[11px] text-slate-400 block">Dân số</span>
            <span className="text-sm font-bold text-amber-300 tabular-nums">
              {formatPopulationVi(provinceSummary.stats.population)}
            </span>
            <span className="block text-[11px] text-slate-300 tabular-nums mt-0.5">
              {provinceSummary.stats.popSharePct}% cả nước · hạng {provinceSummary.stats.popRank}/{totalProvinces}
            </span>
          </div>

          <div className="rounded-md border border-slate-700/70 bg-[#0b1116]/75 px-2.5 py-2">
            <span className="text-[11px] text-slate-400 block">Diện tích</span>
            <span className="text-sm font-bold text-emerald-300 tabular-nums">
              {formatAreaVi(provinceSummary.stats.areaKm2)}
            </span>
            <span className="block text-[11px] text-slate-300 tabular-nums mt-0.5">
              {provinceSummary.stats.areaSharePct}% cả nước · hạng {provinceSummary.stats.areaRank}/{totalProvinces}
            </span>
          </div>

          <div className="rounded-md border border-slate-700/70 bg-[#0b1116]/75 px-2.5 py-1.5">
            <span className="text-[11px] text-slate-400 block">Mật độ dân số</span>
            <span className="font-semibold text-slate-100 tabular-nums">
              {formatDensityVi(provinceSummary.stats.densityKm2)}
            </span>
          </div>

          {provinceSummary.stats.urbanRatePct !== undefined && (
            <div className="rounded-md border border-slate-700/70 bg-[#0b1116]/75 px-2.5 py-1.5">
              <span className="text-[11px] text-slate-400 block">Tỷ lệ đô thị hóa</span>
              <span className="font-semibold text-cyan-300 tabular-nums">
                {provinceSummary.stats.urbanRatePct}% dân thành thị
              </span>
            </div>
          )}

          {provinceSummary.stats.grdpPerCapitaUsd !== undefined && (
            <div className="rounded-md border border-slate-700/70 bg-[#0b1116]/75 px-2.5 py-1.5">
              <span className="text-[11px] text-slate-400 block">Thu nhập bình quân (GRDP/người)</span>
              <span className="font-semibold text-[#f6e3a1] tabular-nums">
                ${provinceSummary.stats.grdpPerCapitaUsd.toLocaleString('en-US')}/năm
              </span>
              {provinceSummary.stats.grdpSharePct !== undefined && (
                <span className="block text-[11px] text-slate-400 tabular-nums">
                  Chiếm {provinceSummary.stats.grdpSharePct}% tổng GRDP cả nước
                  {provinceSummary.stats.grdpPerCapitaRank
                    ? ` · hạng ${provinceSummary.stats.grdpPerCapitaRank}`
                    : ''}
                </span>
              )}
            </div>
          )}

          {provinceSummary.stats.hdi !== undefined && (
            <div className="rounded-md border border-slate-700/70 bg-[#0b1116]/75 px-2.5 py-1.5">
              <span className="text-[11px] text-slate-400 block">Phát triển con người (HDI)</span>
              <span className="font-semibold text-violet-300 tabular-nums">
                {provinceSummary.stats.hdi.toFixed(3)}
                {provinceSummary.stats.hdiRank ? ` (#${provinceSummary.stats.hdiRank}/${totalProvinces})` : ''}
              </span>
            </div>
          )}
        </div>
      </div>
    )}
    </>
  );
}

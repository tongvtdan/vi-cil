import { useEffect, useMemo, useState } from 'react';
import {
  Anchor,
  BookOpen,
  Compass,
  Database,
  Globe2,
  Landmark,
  Play,
  ScrollText,
  X,
} from 'lucide-react';
import type { AdminMode, HistoricalSite, ProvinceSummary, YieldKey } from '../types/hex';
import { ERA_META, ERA_ORDER, HISTORICAL_SITES } from '../data/historySites';
import { REGION_PROFILES } from '../data/regionProfiles';
import { STORY_TOURS } from '../data/storyTours';
import { LAYER_META, YIELD_KEYS } from '../utils/mapMeta';

interface AlmanacModalProps {
  open: boolean;
  onClose: () => void;
  provinces: ProvinceSummary[];
  totalTiles: number;
  totalFeatures: number;
  adminMode: AdminMode;
  onToggleAdminMode: () => void;
  onStartTour: (tourId: string) => void;
  onSelectSite: (site: HistoricalSite) => void;
}

type AlmanacTab = 'regions' | 'history' | 'yields' | 'methodology';

const REGION_NOTES: Record<string, string> = {
  'Trung du và miền núi phía Bắc':
    'Địa hình núi cao, chia cắt mạnh cùng hệ thống sông Đà–sông Lô tạo thế mạnh thủy điện và khoáng sản.',
  'Đồng bằng sông Hồng':
    'Châu thổ sông Hồng màu mỡ, mật độ đô thị–công nghiệp dày đặc quanh Thủ đô Hà Nội và cảng Hải Phòng.',
  'Bắc Trung Bộ và Duyên hải miền Trung':
    'Dải đất ven biển kéo dài với nhiều cảng nước sâu, năng lượng gió–mặt trời và hai quần đảo Hoàng Sa, Trường Sa.',
  'Tây Nguyên':
    'Cao nguyên đất đỏ bazan màu mỡ, thuận lợi cây công nghiệp, nông nghiệp cao nguyên và thủy điện bậc thang.',
  'Đông Nam Bộ':
    'Đầu tàu công nghiệp–dịch vụ–giao thương cả nước quanh TP. Hồ Chí Minh, Bình Dương, Đồng Nai và Bà Rịa - Vũng Tàu.',
  'Đồng bằng sông Cửu Long':
    'Vựa lúa, thủy sản và trái cây lớn nhất Việt Nam nhờ phù sa sông Tiền, sông Hậu và hệ thống kênh rạch chằng chịt.',
};

export function AlmanacModal({
  open,
  onClose,
  provinces,
  totalTiles,
  totalFeatures,
  adminMode,
  onToggleAdminMode,
  onStartTour,
  onSelectSite,
}: AlmanacModalProps) {
  const [tab, setTab] = useState<AlmanacTab>('regions');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const regionStats = useMemo(() => {
    const groups = new Map<string, ProvinceSummary[]>();
    for (const p of provinces) {
      const list = groups.get(p.region) ?? [];
      list.push(p);
      groups.set(p.region, list);
    }
    return Array.from(groups.entries()).map(([region, items]) => {
      const hexSum = items.reduce((s, p) => s + p.hexCount, 0);
      const topYield = [...YIELD_KEYS].sort((a, b) => {
        const avgA = items.reduce((s, p) => s + p.avgYields[a], 0) / items.length;
        const avgB = items.reduce((s, p) => s + p.avgYields[b], 0) / items.length;
        return avgB - avgA;
      })[0];
      return {
        region,
        provinceCount: items.length,
        hexCount: hexSum,
        topYield,
        note: REGION_NOTES[region] ?? 'Vùng kinh tế–địa lý trọng điểm của Việt Nam.',
      };
    });
  }, [provinces]);

  const topProvinceByYield = useMemo(() => {
    const map: Partial<Record<YieldKey, ProvinceSummary>> = {};
    for (const key of YIELD_KEYS) {
      map[key] = provinces.find((p) => p.ranks[key] === 1);
    }
    return map;
  }, [provinces]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cẩm nang Địa lý Việt Nam"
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
            <BookOpen className="h-4 w-4 text-[#d4af37]" />
            <h2 className="font-display text-sm sm:text-base font-bold tracking-wider text-[#f3dca0]">
              CẨM NANG ĐỊA LÝ · CIVILOPEDIA
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cẩm nang địa lý"
            className="rounded-md border border-slate-700 bg-[#1a242d] p-1 text-slate-300 hover:border-[#d4af37] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1.5 border-b border-slate-800 bg-[#0b1116]/60 px-4 py-2 overflow-x-auto">
          {[
            { id: 'regions' as AlmanacTab, label: '6 Vùng Kinh tế', icon: Globe2 },
            { id: 'history' as AlmanacTab, label: 'Lịch sử & Biển Đông', icon: ScrollText },
            { id: 'yields' as AlmanacTab, label: '5 Trụ cột Đế chế', icon: Compass },
            { id: 'methodology' as AlmanacTab, label: 'Dữ liệu & Công thức', icon: Database },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'border-[#d4af37] bg-[#1a242d] text-[#f6e3a1]'
                    : 'border-transparent text-slate-300 hover:bg-[#1a242d]/60 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-[#d4af37]" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="civ-scroll overflow-y-auto p-4 space-y-3">
          {tab === 'regions' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#d4af37]/35 bg-[#1a242d]/80 px-3 py-2 text-xs">
                <span className="text-slate-200">
                  {adminMode === '34' ? (
                    <>
                      Đang hiển thị theo <strong>34 tỉnh/thành &amp; 6 vùng mới</strong> (NQ
                      202/2025 &amp; TT 17/2025/TT-BGDĐT)
                    </>
                  ) : (
                    <>
                      Đang hiển thị theo <strong>63 tỉnh/thành</strong> (mốc hành chính trước 2025)
                    </>
                  )}
                </span>
                <button
                  type="button"
                  onClick={onToggleAdminMode}
                  className="rounded border border-[#d4af37]/60 bg-[#0b1116] px-2.5 py-1 text-[11px] font-semibold text-[#f3dca0] hover:border-[#d4af37] cursor-pointer shrink-0"
                >
                  Đổi sang {adminMode === '34' ? '63 tỉnh' : '34 tỉnh'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {regionStats.map((r) => {
                  const profile = REGION_PROFILES[r.region];
                  return (
                    <div
                      key={r.region}
                      className="rounded-lg border border-slate-700/80 bg-[#1a242d]/80 p-3 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-xs font-bold text-[#f6e3a1]">{r.region}</h3>
                        <span className="rounded bg-[#0b1116] px-1.5 py-0.5 text-[10px] text-slate-300 shrink-0">
                          {r.provinceCount} tỉnh/thành
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-300">
                        {profile?.summary ?? r.note}
                      </p>
                      {profile && (
                        <div className="space-y-0.5 text-[10px] text-slate-300 pt-0.5">
                          <p className="text-emerald-300">
                            <strong>Thế mạnh:</strong> {profile.strengths[0]}
                          </p>
                          <p className="text-amber-300">
                            <strong>Thách thức:</strong> {profile.challenges[0]}
                          </p>
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
                        <span>{r.hexCount.toLocaleString('vi-VN')} ô bản đồ</span>
                        <span style={{ color: LAYER_META[r.topYield].accent }}>
                          Nổi trội: {LAYER_META[r.topYield].shortLabel}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-lg border border-[#d4af37]/50 bg-[#d4af37]/10 p-3 text-xs text-[#f3dca0] space-y-1">
                <div className="flex items-center gap-1.5 font-semibold">
                  <Anchor className="h-3.5 w-3.5 text-[#d4af37]" />
                  <span>Chủ quyền biển đảo: Hoàng Sa & Trường Sa</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-200">
                  Mọi bản đồ trong Vietnam Civ đều bao phủ đầy đủ hai quần đảo{' '}
                  <strong>Hoàng Sa (16.5°N, 112.0°E — TP. Đà Nẵng)</strong> và{' '}
                  <strong>Trường Sa (10.0°N, 114.5°E — tỉnh Khánh Hòa)</strong> với lưới ô lục giác
                  và nhãn chủ quyền tiếng Việt rõ ràng.
                </p>
              </div>
            </>
          )}

          {tab === 'history' && (
            <div className="space-y-3">
              {/* 3 Eras overview */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {ERA_ORDER.filter((k) => k !== 'all').map((eraKey) => {
                  const meta = ERA_META[eraKey];
                  const count = HISTORICAL_SITES.filter((s) => s.era === eraKey).length;
                  return (
                    <div
                      key={eraKey}
                      className="rounded-lg border border-slate-700/80 bg-[#1a242d]/80 p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold" style={{ color: meta.accent }}>
                          {meta.shortLabel}
                        </span>
                        <span className="rounded bg-[#0b1116] px-1.5 py-0.5 text-[10px] text-slate-300">
                          {count} di tích
                        </span>
                      </div>
                      <p className="text-[10px] font-medium text-[#f3dca0]">{meta.period}</p>
                      <p className="text-[11px] leading-relaxed text-slate-300">
                        {meta.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* East Sea Legal & Historical Basis (History 11 & THCS) */}
              <div className="rounded-lg border border-[#d4af37]/55 bg-[#d4af37]/10 p-3 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#f6e3a1]">
                  <Anchor className="h-3.5 w-3.5 text-[#d4af37]" />
                  <span>Cơ sở lịch sử – pháp lý chủ quyền Việt Nam ở Biển Đông (GDPT 2018)</span>
                </div>
                <ul className="space-y-1 text-[11px] leading-relaxed text-slate-200 list-disc pl-4">
                  <li>
                    <strong>Thế kỷ XVII – XIX:</strong> Chúa Nguyễn lập <em>Đội Hoàng Sa</em> và{' '}
                    <em>Đội Bắc Hải</em> thực thi chủ quyền liên tục, hòa bình; triều Nguyễn (vua
                    Minh Mạng) đo đạc hải trình, dựng bia chủ quyền và ghi chép trong{' '}
                    <em>Châu bản, Đại Nam thực lục</em>.
                  </li>
                  <li>
                    <strong>Hiện đại &amp; Luật pháp quốc tế:</strong> Việt Nam kiên quyết, kiên trì
                    bảo vệ chủ quyền đối với <strong>Quần đảo Hoàng Sa (Đà Nẵng)</strong> và{' '}
                    <strong>Quần đảo Trường Sa (Khánh Hòa)</strong> bằng biện pháp hòa bình trên
                    cơ sở Công ước Liên hợp quốc về Luật Biển (<strong>UNCLOS 1982</strong>).
                  </li>
                </ul>
              </div>

              {/* 3 Guided Integrated Story Tours */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#f3dca0]">
                  3 Hành trình Chủ đề chung Lịch sử – Địa lí
                </h3>
                <div className="space-y-2">
                  {STORY_TOURS.map((tour) => (
                    <div
                      key={tour.id}
                      className="rounded-lg border border-slate-700/80 bg-[#1a242d]/80 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-semibold text-emerald-300">
                          {tour.gradeLabel}
                        </span>
                        <h4 className="text-xs font-bold text-white">{tour.title}</h4>
                        <p className="text-[11px] text-slate-300">{tour.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onStartTour(tour.id);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 rounded border border-[#e2c26d] bg-gradient-to-b from-[#c49f4c] to-[#8c6c28] px-3 py-1.5 text-[11px] font-bold text-[#111822] hover:brightness-110 shrink-0 cursor-pointer"
                      >
                        <Play className="h-3 w-3 text-[#111822]" />
                        <span>Khởi chạy</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Jump Historical Sites */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#f3dca0]">
                  Điểm đến Di sản tiêu biểu ({HISTORICAL_SITES.length} địa danh)
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {HISTORICAL_SITES.map((site) => (
                    <button
                      key={site.id}
                      type="button"
                      onClick={() => {
                        onSelectSite(site);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 rounded border border-[#d4af37]/35 bg-[#1a242d] px-2 py-1 text-[11px] text-[#f3dca0] hover:border-[#d4af37] hover:bg-[#d4af37]/15 cursor-pointer"
                    >
                      <Landmark className="h-3 w-3 text-[#d4af37]" />
                      <span>{site.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'yields' && (
            <div className="space-y-2.5">
              {YIELD_KEYS.map((key) => {
                const meta = LAYER_META[key];
                const leader = topProvinceByYield[key];
                return (
                  <div
                    key={key}
                    className="rounded-lg border border-slate-700/80 bg-[#1a242d]/80 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: meta.accent }}
                        />
                        <h3 className="text-xs font-bold text-white">{meta.label}</h3>
                      </div>
                      <p className="text-[11px] text-slate-300">{meta.description}</p>
                    </div>
                    {leader && (
                      <div className="rounded-md border border-[#d4af37]/40 bg-[#0b1116]/85 px-2.5 py-1.5 text-right shrink-0">
                        <span className="text-[9px] uppercase text-slate-400 block">
                          #1 Toàn quốc
                        </span>
                        <span className="text-xs font-bold text-[#f6e3a1]">
                          {leader.province} ({leader.avgYields[key]})
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'methodology' && (
            <div className="space-y-3 text-xs text-slate-200">
              <div className="rounded-lg border border-slate-700/80 bg-[#1a242d]/80 p-3 space-y-1.5">
                <h3 className="font-bold text-[#f6e3a1]">1. Bản đồ chia thành các ô lục giác</h3>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  Lãnh thổ Việt Nam (đất liền, các đảo lớn như Phú Quốc, Côn Đảo, Cát Bà, Lý Sơn và
                  hai quần đảo Hoàng Sa, Trường Sa) được chia thành{' '}
                  <strong>{totalTiles.toLocaleString('vi-VN')}</strong> ô lục giác đều, mỗi ô có
                  diện tích khoảng 36 km², hỗ trợ chuyển đổi linh hoạt giữa{' '}
                  <strong>34 tỉnh/thành (NQ 202/2025 &amp; TT 17/2025)</strong> và{' '}
                  <strong>63 tỉnh/thành (trước 2025)</strong>.
                </p>
              </div>
              <div className="rounded-lg border border-slate-700/80 bg-[#1a242d]/80 p-3 space-y-1.5">
                <h3 className="font-bold text-[#f6e3a1]">2. Nguồn dữ liệu: OpenStreetMap, SRTM (độ cao) &amp; Tổng cục Thống kê</h3>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  Pipeline Python truy vấn Overpass API để lập chỉ mục{' '}
                  <strong>{totalFeatures.toLocaleString('vi-VN')}</strong> công trình thực tế (khu
                  công nghiệp, cảng biển, sân bay, cửa khẩu, nhà máy thủy điện/nhiệt điện/điện mặt
                  trời/gió, đường cao tốc, đường sắt và phân cấp đô thị), kết hợp{' '}
                  <strong>độ cao địa hình thực tế SRTM90m DEM</strong> (OpenTopoData / Copernicus)
                  và <strong>mật độ dân số gốc 63 tỉnh/thành (Tổng cục Thống kê GSO)</strong> được
                  tổng hợp có trọng số theo diện tích lưới sang 34 tỉnh mới — không bịa số liệu giả.
                </p>
              </div>
              <div className="rounded-lg border border-slate-700/80 bg-[#1a242d]/80 p-3 space-y-1.5">
                <h3 className="font-bold text-[#f6e3a1]">3. Chuẩn hóa thang điểm 0–100</h3>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  Mỗi ô lục giác được tính điểm theo mật độ công trình nằm bên trong và sức lan tỏa
                  theo khoảng cách không gian (spatial decay) từ các đầu mối hạ tầng lân cận kết hợp
                  đặc trưng vùng đồng bằng/cao nguyên/ven biển, sau đó chuẩn hóa về thang 0–100.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState, type ComponentType, type RefObject } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Factory,
  GraduationCap,
  Menu,
  Scale,
  Search,
  Share2,
  Ship,
  Star,
  Trophy,
  Users,
  Wheat,
  X,
  Zap,
} from 'lucide-react';
import type {
  AdminMode,
  AppMode,
  BasemapStyle,
  HexTile,
  HexYields,
  HistoricalSite,
  ProvinceSummary,
  YieldKey,
  YieldLayerKey,
} from '../types/hex';
import { HISTORICAL_SITES } from '../data/historySites';
import { mapProvinceTo2025 } from '../data/admin2025';
import { LAYER_META, YIELD_KEYS, stripVi } from '../utils/mapMeta';
import { BasemapSwitcher } from './BasemapSwitcher';
import { APP_VERSION } from '../version';

interface FeatureSearchItem {
  name: string;
  province: string;
  tile: HexTile;
  norm: string;
}

interface TopEmpireBarProps {
  provinces: ProvinceSummary[];
  nationalAvg: HexYields;
  activeLayer: YieldLayerKey;
  onSelectLayer: (layer: YieldLayerKey) => void;
  basemap: BasemapStyle;
  hexOpacity: number;
  onSelectBasemap: (style: BasemapStyle) => void;
  onChangeHexOpacity: (opacity: number) => void;
  appMode: AppMode;
  onToggleAppMode: () => void;
  adminMode: AdminMode;
  onToggleAdminMode: () => void;
  leaderboardOpen: boolean;
  onToggleLeaderboard: () => void;
  questPanelOpen: boolean;
  onToggleQuestPanel: () => void;
  completedQuestsCount: number;
  totalQuestsCount: number;
  onOpenCompare: () => void;
  onOpenAlmanac: () => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  featureIndex: FeatureSearchItem[];
  onJumpProvince: (province: string) => void;
  onJumpTile: (tile: HexTile) => void;
  onJumpSite: (site: HistoricalSite) => void;
  onJumpView: (lng: number, lat: number, zoom: number) => void;
}

const YIELD_ICONS: Record<YieldKey, ComponentType<{ className?: string }>> = {
  pop: Users,
  prod: Factory,
  food: Wheat,
  energy: Zap,
  trade: Ship,
};

const PROVINCE_SEARCH_ALIASES: Record<string, string[]> = {
  'TP. Hồ Chí Minh': ['hcm', 'tp hcm', 'tphcm', 'sai gon', 'sg', 'ho chi minh'],
  'Hà Nội': ['hn', 'thu do', 'ha noi'],
  'Đà Nẵng': ['dn', 'da nang'],
  'Hải Phòng': ['hp', 'hai phong'],
  'Cần Thơ': ['ct', 'can tho'],
  'Bà Rịa - Vũng Tàu': ['brvt', 'vung tau', 'ba ria'],
  'TP. Huế': ['hue', 'co do', 'thua thien hue'],
  'Thừa Thiên Huế': ['hue', 'co do', 'tp hue'],
};

function normalizeSearchText(str: string): string {
  return stripVi(str)
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function scoreProvinceMatch(p: ProvinceSummary, q: string): number {
  const normProv = normalizeSearchText(p.province);
  const aliases = [
    ...(PROVINCE_SEARCH_ALIASES[p.province] ?? []),
    ...(p.mergedFrom?.flatMap((m) => PROVINCE_SEARCH_ALIASES[m] ?? []) ?? []),
  ];

  if (normProv === q || aliases.includes(q)) return 100;
  if (normProv.startsWith(q) || aliases.some((a) => a.startsWith(q))) return 85;
  // Short queries (1-2 chars) only match by exact/prefix to avoid noisy substring hits.
  if (q.length < 3) return 0;
  if (normProv.includes(q) || aliases.some((a) => a.includes(q))) return 70;
  if (p.mergedFrom?.some((m) => normalizeSearchText(m).startsWith(q))) return 60;
  if (p.mergedFrom?.some((m) => normalizeSearchText(m).includes(q))) return 50;
  if (normalizeSearchText(p.region).includes(q)) return 25;
  return 0;
}

function scoreFeatureMatch(feat: FeatureSearchItem, q: string): number {
  const norm = normalizeSearchText(feat.name);
  if (!norm.includes(q)) return 0;
  // Short queries (1-2 chars) only match by exact/prefix to avoid noisy substring hits.
  if (q.length < 3 && !norm.startsWith(q)) return 0;

  let score = norm === q ? 100 : norm.startsWith(q) ? 60 : 30;
  if (norm.includes('hoang sa') || norm.includes('truong sa')) score += 45;
  if (norm.includes('san bay') || norm.includes('cang ') || norm.includes('au tau')) {
    score += 35;
  } else if (
    norm.includes('khu cong nghiep') ||
    norm.includes('kcn') ||
    norm.includes('thuy dien') ||
    norm.includes('nhiet dien') ||
    norm.includes('dien gio') ||
    norm.includes('dien mat troi') ||
    norm.includes('cua khau')
  ) {
    score += 18;
  }
  return score;
}

type SearchFlatItem =
  | { kind: 'prov'; key: string; prov: ProvinceSummary }
  | { kind: 'site'; key: string; site: HistoricalSite }
  | { kind: 'feat'; key: string; feat: FeatureSearchItem };

export function TopEmpireBar({
  provinces,
  nationalAvg,
  activeLayer,
  onSelectLayer,
  basemap,
  hexOpacity,
  onSelectBasemap,
  onChangeHexOpacity,
  appMode,
  onToggleAppMode,
  adminMode,
  onToggleAdminMode,
  leaderboardOpen,
  onToggleLeaderboard,
  questPanelOpen,
  onToggleQuestPanel,
  completedQuestsCount,
  totalQuestsCount,
  onOpenCompare,
  onOpenAlmanac,
  searchInputRef,
  featureIndex,
  onJumpProvince,
  onJumpTile,
  onJumpSite,
  onJumpView,
}: TopEmpireBarProps) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedShare, setCopiedShare] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onOutside = (e: MouseEvent | TouchEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!focused) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setFocused(false);
      }
    };
    const handleEscapeCapture = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Only swallow Escape while focus is really inside the search box; otherwise
        // let it reach App so it can close the inspector/modals.
        const active = document.activeElement;
        if (active && searchContainerRef.current?.contains(active)) {
          e.preventDefault();
          e.stopImmediatePropagation();
          searchInputRef.current?.blur();
        }
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    window.addEventListener('keydown', handleEscapeCapture, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      window.removeEventListener('keydown', handleEscapeCapture, true);
    };
  }, [focused, searchInputRef]);

  const handleCopyShareUrl = async () => {
    const url = window.location.href;
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const input = document.createElement('input');
        input.value = url;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        ok = document.execCommand('copy');
        document.body.removeChild(input);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopiedShare(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const results = useMemo(() => {
    const q = normalizeSearchText(query);
    if (!q) {
      return {
        provs: [] as ProvinceSummary[],
        sites: [] as HistoricalSite[],
        feats: [] as FeatureSearchItem[],
      };
    }

    const provs = provinces
      .map((p) => ({ p, score: scoreProvinceMatch(p, q) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.p.province.localeCompare(b.p.province, 'vi'))
      .slice(0, 5)
      .map((x) => x.p);

    const sites = HISTORICAL_SITES.map((s) => {
      const nameNorm = normalizeSearchText(s.name);
      const provNorm = normalizeSearchText(s.province);
      const prov2025Norm = normalizeSearchText(mapProvinceTo2025(s.province).province);
      const archNorm = s.archipelago ? normalizeSearchText(s.archipelago) : '';
      let score = 0;
      if (nameNorm === q) score = 100;
      else if (nameNorm.startsWith(q)) score = 85;
      else if (q.length < 3) score = 0;
      else if (nameNorm.includes(q)) score = 70;
      else if (archNorm.includes(q)) score = 60;
      else if (provNorm.includes(q) || prov2025Norm.includes(q)) score = 45;
      return { s, score };
    })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => x.s);

    const scoredFeats = featureIndex
      .map((f) => ({ f, score: scoreFeatureMatch(f, q) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.f.name.localeCompare(b.f.name, 'vi'));

    const seenFeatNames = new Set<string>();
    const feats: FeatureSearchItem[] = [];
    for (const item of scoredFeats) {
      const dedupeKey = normalizeSearchText(item.f.name);
      if (seenFeatNames.has(dedupeKey)) continue;
      seenFeatNames.add(dedupeKey);
      feats.push(item.f);
      if (feats.length >= 5) break;
    }

    return { provs, sites, feats };
  }, [query, provinces, featureIndex]);

  const flatResults = useMemo<SearchFlatItem[]>(() => {
    const items: SearchFlatItem[] = [];
    for (const p of results.provs) {
      items.push({ kind: 'prov', key: `prov-${p.province}`, prov: p });
    }
    for (const s of results.sites) {
      items.push({ kind: 'site', key: `site-${s.id}`, site: s });
    }
    for (const f of results.feats) {
      items.push({ kind: 'feat', key: `feat-${f.tile.h3}-${f.name}`, feat: f });
    }
    return items;
  }, [results]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const clampedActiveIndex =
    flatResults.length > 0 ? Math.min(activeIndex, flatResults.length - 1) : -1;

  const selectSearchItem = (item: SearchFlatItem) => {
    if (item.kind === 'prov') {
      onJumpProvince(item.prov.province);
    } else if (item.kind === 'site') {
      onJumpSite(item.site);
    } else {
      onJumpTile(item.feat.tile);
    }
    setQuery('');
    setActiveIndex(0);
    setFocused(false);
    searchInputRef.current?.blur();
  };

  const showDropdown = focused && query.trim().length > 0;

  const mobileItems = [
    { key: 'rank', icon: Trophy, label: 'Bảng xếp hạng Top 10', hint: '', onClick: onToggleLeaderboard, active: leaderboardOpen },
    {
      key: 'admin',
      icon: Scale,
      label: adminMode === '34' ? 'Đang xem 34 tỉnh (sau 2025)' : 'Đang xem 63 tỉnh (trước 2025)',
      hint: 'Đổi',
      onClick: onToggleAdminMode,
      active: false,
    },
    {
      key: 'mode',
      icon: GraduationCap,
      label: appMode === 'explorer' ? 'Chế độ Học sinh' : 'Chế độ Chuyên sâu',
      hint: 'Đổi',
      onClick: onToggleAppMode,
      active: appMode === 'explorer',
    },
    { key: 'quest', icon: Award, label: 'Nhiệm vụ khám phá', hint: `${completedQuestsCount}/${totalQuestsCount}`, onClick: onToggleQuestPanel, active: questPanelOpen },
    { key: 'compare', icon: Scale, label: 'So sánh 2 tỉnh/thành', hint: '', onClick: onOpenCompare, active: false },
    { key: 'almanac', icon: BookOpen, label: 'Cẩm nang Địa lý', hint: '', onClick: onOpenAlmanac, active: false },
    { key: 'share', icon: copiedShare ? Check : Share2, label: copiedShare ? 'Đã chép liên kết' : 'Chia sẻ góc nhìn này', hint: '', onClick: () => void handleCopyShareUrl(), active: false },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-30 h-[42px] border-b border-[#8e7645]/80 bg-[#111923]/96 backdrop-blur-md shadow-[0_2px_14px_rgba(0,0,0,0.6)]">
      <div className="mx-auto flex h-full items-center justify-between gap-2 px-2.5 sm:px-3">
        {/* Far Left: Circular Civ Emblem + Bare National Yield Stats */}
        <div className="flex items-center gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => onJumpView(108.2, 15.8, 5.1)}
            className="flex items-center gap-2 shrink-0 cursor-pointer group"
            title={`VIETNAM CIV ${APP_VERSION} · Quay về toàn cảnh Việt Nam`}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#c9a44c] bg-gradient-to-b from-[#1e4369] to-[#122840] text-[#f6e3a1] shadow-inner group-hover:border-[#f6e3a1]">
              <Star className="h-3.5 w-3.5 fill-[#f6e3a1]" />
            </span>
            <span className="hidden sm:inline-flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-display text-xs font-bold tracking-[0.14em] text-[#f3dca0]">
                VIETNAM CIV
              </span>
              <span className="hidden md:inline text-[11px] font-semibold tracking-normal text-[#d4af37]">
                {APP_VERSION}
              </span>
            </span>
          </button>

          <div className="hidden lg:flex items-center gap-3.5 pl-1">
            {YIELD_KEYS.map((key: YieldKey) => {
              const meta = LAYER_META[key];
              const Icon = YIELD_ICONS[key];
              const isActive = activeLayer === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectLayer(key)}
                  title={`${meta.label}: trung bình toàn quốc ${nationalAvg[key]}/100`}
                  className={`relative flex items-center gap-1 py-1 text-xs font-bold tabular-nums transition-opacity cursor-pointer ${
                    isActive ? 'text-white opacity-100' : 'text-slate-100/90 opacity-85 hover:opacity-100'
                  }`}
                >
                  <span style={{ color: meta.accent }}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span>{nationalAvg[key]}</span>
                  {isActive && (
                    <span
                      className="absolute inset-x-0 -bottom-[5px] h-[2px] rounded-full"
                      style={{ backgroundColor: meta.accent }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Pill Search + Compact Antique-Gold Civ VI Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 flex-1 sm:flex-initial justify-end min-w-0">
          {/* Pill Search */}
          <div
            ref={searchContainerRef}
            className="relative flex-1 sm:flex-initial min-w-0 max-w-[128px] sm:max-w-none sm:w-48 sm:min-w-[9rem] lg:w-52 xl:w-56"
          >
            <Search className="pointer-events-none absolute left-2 sm:left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              role="combobox"
              aria-label="Tìm kiếm tỉnh, di tích và công trình"
              aria-expanded={showDropdown}
              aria-controls="empire-search-listbox"
              aria-autocomplete="list"
              aria-activedescendant={
                showDropdown && clampedActiveIndex >= 0
                  ? `search-opt-${clampedActiveIndex}`
                  : undefined
              }
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setFocused(true);
              }}
              onFocus={() => setFocused(true)}
              onBlur={(e) => {
                const nextTarget = e.relatedTarget as Node | null;
                if (!nextTarget || !searchContainerRef.current?.contains(nextTarget)) {
                  setFocused(false);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Tab') {
                  setFocused(false);
                  return;
                }
                if (e.key === 'Escape') {
                  e.preventDefault();
                  e.stopPropagation();
                  setFocused(false);
                  searchInputRef.current?.blur();
                  return;
                }
                if (!showDropdown || flatResults.length === 0) return;
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setActiveIndex((prev) => (prev + 1) % flatResults.length);
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActiveIndex((prev) => (prev - 1 + flatResults.length) % flatResults.length);
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  const chosen = flatResults[clampedActiveIndex] ?? flatResults[0];
                  if (chosen) selectSearchItem(chosen);
                }
              }}
              placeholder="Tìm tỉnh, di tích..."
              className="h-7 w-full min-w-0 rounded-full border border-[#6e5b37] bg-[#0a1017] pl-6 sm:pl-7 pr-6 sm:pr-8 text-[11px] text-slate-100 placeholder:text-slate-400 focus:border-[#d4af37] focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setQuery('');
                  setActiveIndex(0);
                  setFocused(true);
                  searchInputRef.current?.focus();
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                aria-label="Xóa tìm kiếm"
              >
                <X className="h-3 w-3" />
              </button>
            ) : (
              <span className="pointer-events-none hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 items-center justify-center rounded border border-slate-700 bg-[#141d24] text-[11px] font-mono text-slate-400">
                /
              </span>
            )}

            {showDropdown && (
              <div
                id="empire-search-listbox"
                role="listbox"
                aria-label="Kết quả tìm kiếm"
                className="civ-scroll fixed sm:absolute right-2 sm:right-0 top-[44px] sm:top-auto sm:mt-1.5 max-h-72 w-[calc(100vw-1rem)] sm:w-80 overflow-y-auto rounded-lg border border-[#8e7645] bg-[#121a24] p-1.5 shadow-2xl z-40"
              >
                {flatResults.length === 0 ? (
                  <p className="px-2 py-2 text-xs text-slate-400">Không tìm thấy địa danh phù hợp.</p>
                ) : (
                  <>
                    {results.provs.length > 0 && (
                      <p className="px-2 pt-1 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Tỉnh / Thành phố
                      </p>
                    )}
                    {results.provs.map((p, i) => {
                      const flatIdx = i;
                      const isActive = clampedActiveIndex === flatIdx;
                      return (
                        <button
                          key={p.province}
                          id={`search-opt-${flatIdx}`}
                          role="option"
                          tabIndex={-1}
                          aria-selected={isActive}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={() =>
                            selectSearchItem({ kind: 'prov', key: p.province, prov: p })
                          }
                          className={`flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-left text-xs cursor-pointer ${
                            isActive ? 'bg-[#1f2c38]' : 'hover:bg-[#1a242d]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-[#f3dca0] truncate">{p.province}</div>
                            {p.mergedFrom && p.mergedFrom.length > 1 && (
                              <div className="text-[11px] text-slate-400 truncate">
                                Gồm: {p.mergedFrom.join(', ')}
                              </div>
                            )}
                          </div>
                          <span className="shrink-0 text-[11px] text-slate-400">{p.region}</span>
                        </button>
                      );
                    })}

                    {results.sites.length > 0 && (
                      <p className="px-2 pt-1.5 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400/90">
                        Di tích Lịch sử
                      </p>
                    )}
                    {results.sites.map((s, i) => {
                      const flatIdx = results.provs.length + i;
                      const isActive = clampedActiveIndex === flatIdx;
                      const siteProv =
                        adminMode === '34' ? mapProvinceTo2025(s.province).province : s.province;
                      return (
                        <button
                          key={s.id}
                          id={`search-opt-${flatIdx}`}
                          role="option"
                          tabIndex={-1}
                          aria-selected={isActive}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={() => selectSearchItem({ kind: 'site', key: s.id, site: s })}
                          className={`flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-left text-xs cursor-pointer ${
                            isActive ? 'bg-[#1f2c38]' : 'hover:bg-[#1a242d]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="truncate font-medium text-amber-200">{s.name}</div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {s.archipelago ?? siteProv} · {s.yearLabel}
                            </div>
                          </div>
                          <span className="shrink-0 text-[11px] text-emerald-300">Di tích</span>
                        </button>
                      );
                    })}

                    {results.feats.length > 0 && (
                      <p className="px-2 pt-1.5 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-sky-400/90">
                        Hạ tầng &amp; Địa danh
                      </p>
                    )}
                    {results.feats.map((f, i) => {
                      const flatIdx = results.provs.length + results.sites.length + i;
                      const isActive = clampedActiveIndex === flatIdx;
                      return (
                        <button
                          key={`${f.tile.h3}-${i}`}
                          id={`search-opt-${flatIdx}`}
                          role="option"
                          tabIndex={-1}
                          aria-selected={isActive}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={() =>
                            selectSearchItem({ kind: 'feat', key: f.tile.h3, feat: f })
                          }
                          className={`flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-left text-xs cursor-pointer ${
                            isActive ? 'bg-[#1f2c38]' : 'hover:bg-[#1a242d]'
                          }`}
                        >
                          <span className="truncate text-slate-100">{f.name}</span>
                          <span className="shrink-0 text-[11px] text-slate-400">{f.province}</span>
                        </button>
                      );
                    })}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="hidden sm:contents">
          {/* Top 10 Leaderboard */}
          <button
            type="button"
            onClick={onToggleLeaderboard}
            aria-pressed={leaderboardOpen}
            title="Bảng xếp hạng Top 10 Tỉnh/Thành"
            className={`inline-flex h-7 items-center gap-1 rounded border px-1.5 sm:px-2 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              leaderboardOpen
                ? 'border-[#e2c26d] bg-gradient-to-b from-[#7b622f] to-[#4f3d1c] text-[#fff6dc]'
                : 'border-[#7a6439] bg-[#17212d] text-[#f3dca0] hover:border-[#d4af37]'
            }`}
          >
            <Trophy className="h-3.5 w-3.5 text-[#d4af37] shrink-0" />
            <span className="hidden xl:inline">Xếp hạng</span>
          </button>

          {/* Admin Mode Switcher: 34 tỉnh (2025) vs 63 tỉnh (trước 2025) */}
          <button
            type="button"
            onClick={onToggleAdminMode}
            title={
              adminMode === '34'
                ? 'Đang xem 34 tỉnh/thành (sau sáp nhập năm 2025). Bấm để xem 63 tỉnh (trước 2025)'
                : 'Đang xem 63 tỉnh/thành (trước năm 2025). Bấm để xem 34 tỉnh (sau sáp nhập)'
            }
            className={`inline-flex h-7 items-center gap-1 rounded border px-1.5 sm:px-2 text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              adminMode === '34'
                ? 'border-[#d4af37]/80 bg-[#2a2212] text-[#f6e3a1]'
                : 'border-[#7a6439] bg-[#17212d] text-slate-200 hover:border-[#d4af37]'
            }`}
          >
            <span className="tabular-nums">
              {adminMode === '34' ? '34' : '63'}
              <span className="hidden sm:inline"> tỉnh</span>
            </span>
          </button>

          {/* Explorer vs Analyst Mode */}
          <button
            type="button"
            onClick={onToggleAppMode}
            aria-pressed={appMode === 'explorer'}
            title="Chuyển chế độ Học sinh (giải thích dễ hiểu) / Chuyên sâu"
            className={`inline-flex h-7 items-center gap-1 rounded border px-1.5 sm:px-2 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              appMode === 'explorer'
                ? 'border-emerald-400/75 bg-emerald-950/90 text-emerald-200'
                : 'border-[#7a6439] bg-[#17212d] text-slate-200 hover:border-[#d4af37]'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5 text-[#d4af37] shrink-0" />
            <span className="hidden xl:inline">
              {appMode === 'explorer' ? 'Học sinh' : 'Chuyên sâu'}
            </span>
          </button>

          {/* Discovery Quests */}
          <button
            type="button"
            onClick={onToggleQuestPanel}
            aria-pressed={questPanelOpen}
            title="Nhiệm vụ Khám phá Địa lý"
            className={`inline-flex h-7 items-center gap-1 rounded border px-1.5 sm:px-2 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              questPanelOpen
                ? 'border-[#e2c26d] bg-gradient-to-b from-[#7b622f] to-[#4f3d1c] text-[#fff6dc]'
                : 'border-[#7a6439] bg-[#17212d] text-slate-200 hover:border-[#d4af37]'
            }`}
          >
            <Award className="h-3.5 w-3.5 text-[#d4af37] shrink-0" />
            <span className="hidden xl:inline">Nhiệm vụ</span>
            <span className="hidden md:inline rounded bg-[#0a1017]/90 px-1 text-[11px] text-[#f3dca0] tabular-nums">
              {completedQuestsCount}/{totalQuestsCount}
            </span>
          </button>

          {/* Province Compare */}
          <button
            type="button"
            onClick={onOpenCompare}
            title="So sánh 2 Tỉnh/Thành"
            aria-label="So sánh 2 Tỉnh/Thành"
            className="inline-flex h-7 min-w-7 items-center justify-center gap-1 px-1.5 rounded border border-[#7a6439] bg-[#17212d] text-[#f3dca0] hover:border-[#d4af37] cursor-pointer shrink-0"
          >
            <Scale className="h-3.5 w-3.5 text-[#d4af37]" />
            <span className="hidden xl:inline text-[11px] font-medium">So sánh</span>
          </button>

          {/* Almanac */}
          <button
            type="button"
            onClick={onOpenAlmanac}
            title="Cẩm nang Địa lý: tra cứu vùng miền và cách tính điểm"
            className="inline-flex h-7 items-center gap-1 rounded border border-[#7a6439] bg-[#17212d] px-1.5 sm:px-2 text-[11px] font-medium whitespace-nowrap text-[#f3dca0] hover:border-[#d4af37] cursor-pointer shrink-0"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#d4af37] shrink-0" />
            <span className="hidden xl:inline">Cẩm nang</span>
          </button>

          {/* Share URL */}
          <button
            type="button"
            onClick={() => void handleCopyShareUrl()}
            title="Sao chép liên kết chia sẻ góc nhìn hiện tại"
            aria-label="Chia sẻ góc nhìn"
            className={`inline-flex h-7 items-center gap-1 rounded border px-1.5 sm:px-2 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              copiedShare
                ? 'border-emerald-400/80 bg-emerald-950/90 text-emerald-200'
                : 'border-[#7a6439] bg-[#17212d] text-[#f3dca0] hover:border-[#d4af37]'
            }`}
          >
            {copiedShare ? (
              <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            ) : (
              <Share2 className="h-3.5 w-3.5 text-[#d4af37] shrink-0" />
            )}
            <span className="hidden 2xl:inline">{copiedShare ? 'Đã chép' : 'Chia sẻ'}</span>
          </button>

          </div>

          {/* Mobile overflow menu */}
          <div ref={mobileMenuRef} className="relative sm:hidden shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Mở menu chức năng"
              className="inline-flex h-7 items-center gap-1 rounded border border-[#7a6439] bg-[#17212d] px-1.5 text-[11px] font-medium text-[#f3dca0] cursor-pointer"
            >
              <Menu className="h-3.5 w-3.5 text-[#d4af37]" />
              <span>Menu</span>
            </button>
            {mobileMenuOpen && (
              <div className="fixed right-2 top-[46px] z-40 w-60 rounded-lg border border-[#8e7645] bg-[#121a24] p-1.5 shadow-2xl">
                {mobileItems.map(({ key, icon: Icon, label, hint, onClick, active }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onClick();
                    }}
                    className={`flex w-full items-center gap-2.5 rounded px-2 py-2 text-left text-xs cursor-pointer ${
                      active ? 'bg-[#2a2212] text-[#f6e3a1]' : 'text-slate-100 hover:bg-[#1a242d]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-[#d4af37]" />
                    <span className="flex-1">{label}</span>
                    {hint && <span className="text-[11px] text-slate-400">{hint}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Basemap Switcher */}
          <BasemapSwitcher
            basemap={basemap}
            hexOpacity={hexOpacity}
            onSelectBasemap={onSelectBasemap}
            onChangeHexOpacity={onChangeHexOpacity}
          />
        </div>
      </div>
    </header>
  );
}

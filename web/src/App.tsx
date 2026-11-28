import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlyToInterpolator } from '@deck.gl/core';
import { cellToLatLng } from 'h3-js';
import type {
  AppMode,
  BasemapStyle,
  HexTile,
  HexYields,
  InfraPathsData,
  ProvinceBordersGeoJson,
  ProvinceSummary,
  QuestDefinition,
  YieldLayerKey,
} from './types/hex';
import {
  INITIAL_VIEW_STATE,
  LAYER_META,
  parseHashState,
  stripVi,
  writeHashState,
  type MapViewState,
} from './utils/mapMeta';
import { buildDiscoveryQuests } from './data/quests';
import { MapCanvas } from './components/MapCanvas';
import { TopEmpireBar } from './components/TopEmpireBar';
import { LayerDock } from './components/LayerDock';
import { Minimap } from './components/Minimap';
import { TileInspector } from './components/TileInspector';
import { Leaderboard } from './components/Leaderboard';
import { HistogramLegend } from './components/HistogramLegend';
import { QuestPanel, type QuestFeedback } from './components/QuestPanel';

const ProvinceCompare = lazy(() =>
  import('./components/ProvinceCompare').then((m) => ({ default: m.ProvinceCompare })),
);
const AlmanacModal = lazy(() =>
  import('./components/AlmanacModal').then((m) => ({ default: m.AlmanacModal })),
);

const MODE_STORAGE_KEY = 'vi-cil-mode';
const QUESTS_STORAGE_KEY = 'vi-cil-quests-v1';

export function App() {
  const initialHash = useMemo(() => parseHashState(), []);

  const [tiles, setTiles] = useState<HexTile[]>([]);
  const [provinces, setProvinces] = useState<ProvinceSummary[]>([]);
  const [provinceBorders, setProvinceBorders] = useState<ProvinceBordersGeoJson | null>(null);
  const [infraPaths, setInfraPaths] = useState<InfraPathsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewState, setViewState] = useState<MapViewState>(() => ({
    ...INITIAL_VIEW_STATE,
    longitude: initialHash.lng ?? INITIAL_VIEW_STATE.longitude,
    latitude: initialHash.latitude ?? INITIAL_VIEW_STATE.latitude,
    zoom: initialHash.zoom ?? INITIAL_VIEW_STATE.zoom,
    pitch: initialHash.is3D ? 46 : 0,
  }));

  const [activeLayer, setActiveLayer] = useState<YieldLayerKey>(
    initialHash.layer ?? 'overview',
  );
  const [basemap, setBasemap] = useState<BasemapStyle>(initialHash.basemap ?? 'dark');
  const [hexOpacity, setHexOpacity] = useState<number>(() => {
    if (initialHash.hexOpacity !== undefined) return initialHash.hexOpacity;
    if (initialHash.basemap && initialHash.basemap !== 'dark') return 0.55;
    return 1;
  });
  const [is3D, setIs3D] = useState<boolean>(initialHash.is3D ?? false);
  const [showBanners, setShowBanners] = useState<boolean>(true);
  const [showInfra, setShowInfra] = useState<boolean>(true);
  const [selectedTile, setSelectedTile] = useState<HexTile | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(
    initialHash.province ?? null,
  );
  const [leaderboardOpen, setLeaderboardOpen] = useState<boolean>(false);
  const [legendOpen, setLegendOpen] = useState<boolean>(() =>
    Boolean(
      initialHash.layer &&
        initialHash.layer !== 'overview' &&
        typeof window !== 'undefined' &&
        window.innerWidth >= 768,
    ),
  );
  const [lockedScoreRange, setLockedScoreRange] = useState<[number, number] | null>(null);
  const [hoveredScoreRange, setHoveredScoreRange] = useState<[number, number] | null>(null);

  const [appMode, setAppMode] = useState<AppMode>(() => {
    if (initialHash.mode) return initialHash.mode;
    try {
      const saved = localStorage.getItem(MODE_STORAGE_KEY);
      if (saved === 'explorer' || saved === 'analyst') return saved;
    } catch {
      // ignore storage failure
    }
    return 'analyst';
  });
  const [questPanelOpen, setQuestPanelOpen] = useState<boolean>(false);
  const [activeQuestId, setActiveQuestId] = useState<string>('mekong-rice');
  const [completedQuests, setCompletedQuests] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(QUESTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // ignore storage failure
    }
    return [];
  });
  const [questFeedback, setQuestFeedback] = useState<QuestFeedback | null>(null);
  const [compareOpen, setCompareOpen] = useState<boolean>(false);
  const [almanacOpen, setAlmanacOpen] = useState<boolean>(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    const base = import.meta.env.BASE_URL;
    Promise.all([
      fetch(`${base}data/vn_hex_grid.json`).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status} vn_hex_grid.json`);
        return r.json() as Promise<HexTile[]>;
      }),
      fetch(`${base}data/provinces_summary.json`).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status} provinces_summary.json`);
        return r.json() as Promise<ProvinceSummary[]>;
      }),
      fetch(`${base}data/vn_provinces_borders.geojson`)
        .then((r) => (r.ok ? (r.json() as Promise<ProvinceBordersGeoJson>) : null))
        .catch(() => null),
      fetch(`${base}data/vn_infra_paths.json`)
        .then((r) => (r.ok ? (r.json() as Promise<InfraPathsData>) : null))
        .catch(() => null),
    ])
      .then(([hexData, provData, bordersData, infraData]) => {
        if (!active) return;
        setTiles(hexData);
        setProvinces(provData);
        setProvinceBorders(bordersData);
        setInfraPaths(infraData);
        if (initialHash.h3) {
          const matched = hexData.find((t) => t.h3 === initialHash.h3);
          if (matched) {
            setSelectedTile(matched);
            setSelectedProvince(matched.province);
          }
        }
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Lỗi tải dữ liệu bản đồ');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialHash.h3]);

  const provinceMap = useMemo<Record<string, ProvinceSummary>>(() => {
    const map: Record<string, ProvinceSummary> = {};
    for (const p of provinces) {
      map[p.province] = p;
    }
    return map;
  }, [provinces]);

  const discoveryQuests = useMemo(
    () => buildDiscoveryQuests(provinceMap),
    [provinceMap],
  );

  const nationalAvg = useMemo<HexYields>(() => {
    if (provinces.length === 0) {
      return { pop: 0, prod: 0, food: 0, energy: 0, trade: 0 };
    }
    const sum = { pop: 0, prod: 0, food: 0, energy: 0, trade: 0 };
    for (const p of provinces) {
      sum.pop += p.avgYields.pop;
      sum.prod += p.avgYields.prod;
      sum.food += p.avgYields.food;
      sum.energy += p.avgYields.energy;
      sum.trade += p.avgYields.trade;
    }
    const n = provinces.length;
    return {
      pop: Math.round(sum.pop / n),
      prod: Math.round(sum.prod / n),
      food: Math.round(sum.food / n),
      energy: Math.round(sum.energy / n),
      trade: Math.round(sum.trade / n),
    };
  }, [provinces]);

  const tileCoords = useMemo(() => {
    const map = new Map<string, [number, number]>();
    for (const t of tiles) {
      const [lat, lng] = cellToLatLng(t.h3);
      map.set(t.h3, [lat, lng]);
    }
    return map;
  }, [tiles]);

  const featureIndex = useMemo(() => {
    const seen = new Set<string>();
    const list: { name: string; province: string; tile: HexTile; norm: string }[] = [];
    for (const tile of tiles) {
      for (const feat of tile.features) {
        const key = `${feat}::${tile.province}`;
        if (seen.has(key)) continue;
        seen.add(key);
        list.push({
          name: feat,
          province: tile.province,
          tile,
          norm: stripVi(feat),
        });
      }
    }
    return list;
  }, [tiles]);

  const flyTo = useCallback((lng: number, lat: number, zoom?: number) => {
    setViewState((prev) => ({
      ...prev,
      longitude: lng,
      latitude: lat,
      zoom: zoom ?? prev.zoom,
      transitionDuration: 900,
      transitionInterpolator: new FlyToInterpolator(),
    }));
  }, []);

  const handleToggle3D = useCallback(() => {
    setIs3D((prev) => {
      const next = !prev;
      setViewState((vs) => ({
        ...vs,
        pitch: next ? 46 : 0,
        bearing: next ? -12 : 0,
        transitionDuration: 550,
        transitionInterpolator: new FlyToInterpolator(),
      }));
      return next;
    });
  }, []);

  const handleSelectLayer = useCallback((layer: YieldLayerKey) => {
    setActiveLayer(layer);
    setLockedScoreRange(null);
    setHoveredScoreRange(null);
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      setLegendOpen(layer !== 'overview');
    }
  }, []);

  const handleSelectBasemap = useCallback((nextStyle: BasemapStyle) => {
    setBasemap(nextStyle);
    setHexOpacity((prevOpacity) => {
      if (nextStyle !== 'dark' && prevOpacity === 1) return 0.55;
      if (nextStyle === 'dark' && Math.abs(prevOpacity - 0.55) < 0.05) return 1;
      return prevOpacity;
    });
  }, []);

  const handleToggleLeaderboard = useCallback(() => {
    setLeaderboardOpen((prev) => {
      const next = !prev;
      if (next) {
        setQuestPanelOpen(false);
        if (typeof window !== 'undefined' && window.innerWidth < 768) {
          setLegendOpen(false);
        }
      }
      return next;
    });
  }, []);

  const handleToggleQuestPanel = useCallback(() => {
    setQuestPanelOpen((prev) => {
      const next = !prev;
      if (next) {
        setLeaderboardOpen(false);
        if (typeof window !== 'undefined' && window.innerWidth < 768) {
          setLegendOpen(false);
        }
      }
      return next;
    });
  }, []);

  const handleToggleLegend = useCallback(() => {
    setLegendOpen((prev) => {
      const next = !prev;
      if (next && typeof window !== 'undefined' && window.innerWidth < 768) {
        setLeaderboardOpen(false);
        setQuestPanelOpen(false);
      }
      return next;
    });
  }, []);

  const handleToggleAppMode = useCallback(() => {
    setAppMode((prev) => {
      const next: AppMode = prev === 'explorer' ? 'analyst' : 'explorer';
      try {
        localStorage.setItem(MODE_STORAGE_KEY, next);
      } catch {
        // ignore storage failure
      }
      return next;
    });
  }, []);

  const evaluateQuestAnswer = useCallback(
    (province: string, tile: HexTile | null) => {
      if (!questPanelOpen) return;
      const quest = discoveryQuests.find((q) => q.id === activeQuestId);
      if (!quest) return;

      const isMatch = quest.targetArchipelago
        ? tile?.archipelago === quest.targetArchipelago
        : quest.targetProvinces.includes(province);

      if (isMatch) {
        setCompletedQuests((prev) => {
          const next = prev.includes(quest.id) ? prev : [...prev, quest.id];
          try {
            localStorage.setItem(QUESTS_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // ignore storage failure
          }
          return next;
        });
        setQuestFeedback({
          type: 'success',
          message: `Chính xác! Bạn đã tìm đúng ${tile?.archipelago ?? province}.`,
          takeaway: quest.takeaway,
        });
      } else {
        const pickedRank =
          quest.layer !== 'overview' ? provinceMap[province]?.ranks[quest.layer] : undefined;
        const rankDetail =
          pickedRank !== undefined
            ? ` (hạng #${pickedRank}/63 về ${LAYER_META[quest.layer].shortLabel})`
            : '';
        setQuestFeedback({
          type: 'retry',
          message: `Bạn vừa chọn ${tile?.archipelago ?? province}${rankDetail}. Chưa phải mục tiêu — thử xem bảng Top 10 hoặc bấm "Gợi ý" nhé!`,
        });
      }
    },
    [questPanelOpen, activeQuestId, provinceMap, discoveryQuests],
  );

  const handleUseQuestHint = useCallback(
    (quest: QuestDefinition) => {
      handleSelectLayer(quest.layer);
      setQuestFeedback(null);
    },
    [handleSelectLayer],
  );

  const handleResetQuests = useCallback(() => {
    setCompletedQuests([]);
    setQuestFeedback(null);
    try {
      localStorage.removeItem(QUESTS_STORAGE_KEY);
    } catch {
      // ignore storage failure
    }
  }, []);

  const handleSelectTile = useCallback(
    (tile: HexTile) => {
      setSelectedTile(tile);
      setSelectedProvince(tile.province);
      evaluateQuestAnswer(tile.province, tile);
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        setLeaderboardOpen(false);
        setLegendOpen(false);
      }
    },
    [evaluateQuestAnswer],
  );

  const handleSelectProvince = useCallback(
    (province: string) => {
      setSelectedTile(null);
      setSelectedProvince(province);
      evaluateQuestAnswer(province, null);
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        setLeaderboardOpen(false);
        setLegendOpen(false);
      }
      const summary = provinceMap[province];
      if (summary) {
        flyTo(summary.center[1], summary.center[0], 7.4);
      }
    },
    [provinceMap, flyTo, evaluateQuestAnswer],
  );

  const handleJumpTile = useCallback(
    (tile: HexTile) => {
      setSelectedTile(tile);
      setSelectedProvince(tile.province);
      evaluateQuestAnswer(tile.province, tile);
      const coord = tileCoords.get(tile.h3);
      if (coord) {
        flyTo(coord[1], coord[0], 8.8);
      }
    },
    [tileCoords, flyTo, evaluateQuestAnswer],
  );

  // Persist URL hash (debounced)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      writeHashState({
        latitude: viewState.latitude,
        longitude: viewState.longitude,
        zoom: viewState.zoom,
        layer: activeLayer,
        is3D,
        province: selectedProvince,
        h3: selectedTile?.h3 ?? null,
        basemap,
        hexOpacity,
        mode: appMode,
      });
    }, 220);
    return () => window.clearTimeout(timer);
  }, [
    viewState.latitude,
    viewState.longitude,
    viewState.zoom,
    activeLayer,
    is3D,
    selectedProvince,
    selectedTile,
    basemap,
    hexOpacity,
    appMode,
  ]);

  // Sync browser Back/Forward or manual hash edits
  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashState();
      setViewState((prev) => ({
        ...prev,
        longitude: next.lng ?? prev.longitude,
        latitude: next.latitude ?? prev.latitude,
        zoom: next.zoom ?? prev.zoom,
        pitch: next.is3D !== undefined ? (next.is3D ? 46 : 0) : prev.pitch,
      }));
      if (next.layer) setActiveLayer(next.layer);
      if (next.is3D !== undefined) setIs3D(next.is3D);
      setBasemap(next.basemap ?? 'dark');
      setHexOpacity(
        next.hexOpacity ?? (next.basemap && next.basemap !== 'dark' ? 0.55 : 1),
      );
      setAppMode(next.mode ?? 'analyst');
      setSelectedProvince(next.province ?? null);
      setSelectedTile(next.h3 ? (tiles.find((t) => t.h3 === next.h3) ?? null) : null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [tiles]);

  // Global keyboard shortcuts: / to focus search, Esc to close inspector/modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';
      if (e.key === '/' && !isInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSelectedTile(null);
        setSelectedProvince(null);
        setLockedScoreRange(null);
        setHoveredScoreRange(null);
        setCompareOpen(false);
        setAlmanacOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-screen bg-[#0b1116] text-slate-100 flex items-center justify-center p-6">
        <div className="rounded-xl border border-[#d4af37]/50 bg-[#1a242d] px-8 py-6 text-center shadow-2xl">
          <h1 className="font-display text-2xl font-bold tracking-wider text-[#f3dca0] mb-2">
            VIETNAM CIV
          </h1>
          <p className="text-xs text-slate-300">Đang nạp 8.510 ô lục giác H3 & hạ tầng Việt Nam...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen w-screen bg-[#0b1116] text-slate-100 flex items-center justify-center p-6">
        <div className="rounded-xl border border-rose-500/50 bg-[#1a242d] px-6 py-5 text-center max-w-md">
          <p className="text-sm font-semibold text-rose-300 mb-1">Không thể tải dữ liệu bản đồ</p>
          <p className="text-xs text-slate-300">{error}</p>
        </div>
      </div>
    );
  }

  const activeProvinceSummary = selectedProvince ? (provinceMap[selectedProvince] ?? null) : null;
  const effectiveScoreRange = lockedScoreRange ?? hoveredScoreRange;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0b1116] text-slate-100">
      <MapCanvas
        tiles={tiles}
        tileCoords={tileCoords}
        provinceMap={provinceMap}
        provinceBorders={provinceBorders}
        infraPaths={infraPaths}
        viewState={viewState}
        onViewStateChange={setViewState}
        activeLayer={activeLayer}
        basemap={basemap}
        hexOpacity={hexOpacity}
        is3D={is3D}
        showBanners={showBanners}
        showInfra={showInfra}
        selectedTile={selectedTile}
        selectedProvince={selectedProvince}
        scoreRange={effectiveScoreRange}
        onSelectTile={handleSelectTile}
        onSelectProvince={handleSelectProvince}
      />

      <TopEmpireBar
        provinces={provinces}
        nationalAvg={nationalAvg}
        activeLayer={activeLayer}
        onSelectLayer={handleSelectLayer}
        basemap={basemap}
        hexOpacity={hexOpacity}
        onSelectBasemap={handleSelectBasemap}
        onChangeHexOpacity={setHexOpacity}
        appMode={appMode}
        onToggleAppMode={handleToggleAppMode}
        leaderboardOpen={leaderboardOpen}
        onToggleLeaderboard={handleToggleLeaderboard}
        questPanelOpen={questPanelOpen}
        onToggleQuestPanel={handleToggleQuestPanel}
        completedQuestsCount={completedQuests.length}
        totalQuestsCount={discoveryQuests.length}
        onOpenCompare={() => setCompareOpen(true)}
        onOpenAlmanac={() => setAlmanacOpen(true)}
        searchInputRef={searchInputRef}
        featureIndex={featureIndex}
        onJumpProvince={handleSelectProvince}
        onJumpTile={handleJumpTile}
        onJumpView={flyTo}
      />

      <Leaderboard
        provinces={provinces}
        activeLayer={activeLayer}
        selectedProvince={selectedProvince}
        onSelectProvince={handleSelectProvince}
        onClearProvince={() => {
          setSelectedProvince(null);
          setSelectedTile(null);
        }}
        open={leaderboardOpen}
        onToggleOpen={handleToggleLeaderboard}
      />

      <QuestPanel
        open={questPanelOpen}
        onClose={() => setQuestPanelOpen(false)}
        quests={discoveryQuests}
        activeQuestId={activeQuestId}
        completedIds={completedQuests}
        feedback={questFeedback}
        onSelectQuest={(questId) => {
          setActiveQuestId(questId);
          setQuestFeedback(null);
        }}
        onUseHint={handleUseQuestHint}
        onResetProgress={handleResetQuests}
      />

      <LayerDock
        activeLayer={activeLayer}
        onSelectLayer={handleSelectLayer}
        is3D={is3D}
        onToggle3D={handleToggle3D}
        showBanners={showBanners}
        onToggleBanners={() => setShowBanners((v) => !v)}
        showInfra={showInfra}
        onToggleInfra={() => setShowInfra((v) => !v)}
        inspectorOpen={Boolean(selectedTile || activeProvinceSummary)}
        onJumpView={flyTo}
      />

      <Minimap
        tiles={tiles}
        tileCoords={tileCoords}
        activeLayer={activeLayer}
        selectedProvince={selectedProvince}
        scoreRange={effectiveScoreRange}
        viewState={viewState}
        onJumpTo={(lng, lat) =>
          setViewState((prev) => ({
            ...prev,
            longitude: lng,
            latitude: lat,
          }))
        }
      />

      <HistogramLegend
        tiles={tiles}
        totalFeatures={featureIndex.length}
        activeLayer={activeLayer}
        lockedRange={lockedScoreRange}
        hoveredRange={hoveredScoreRange}
        onLockedRangeChange={setLockedScoreRange}
        onHoveredRangeChange={setHoveredScoreRange}
        isInspectorOpen={Boolean(selectedTile || activeProvinceSummary)}
        open={legendOpen}
        onToggleOpen={handleToggleLegend}
      />

      <TileInspector
        tile={selectedTile}
        provinceSummary={activeProvinceSummary}
        nationalAvg={nationalAvg}
        appMode={appMode}
        onFlyProvince={handleSelectProvince}
        onCompareProvince={() => setCompareOpen(true)}
        onClose={() => {
          setSelectedTile(null);
          setSelectedProvince(null);
        }}
      />

      <Suspense fallback={null}>
        {compareOpen && (
          <ProvinceCompare
            open={compareOpen}
            onClose={() => setCompareOpen(false)}
            provinces={provinces}
            appMode={appMode}
            initialProvinceA={selectedProvince}
            onFlyProvince={handleSelectProvince}
          />
        )}

        {almanacOpen && (
          <AlmanacModal
            open={almanacOpen}
            onClose={() => setAlmanacOpen(false)}
            provinces={provinces}
            totalTiles={tiles.length}
            totalFeatures={featureIndex.length}
          />
        )}
      </Suspense>
    </main>
  );
}

export default App;

import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlyToInterpolator, WebMercatorViewport } from '@deck.gl/core';
import { cellToLatLng } from 'h3-js';
import type {
  AdminMode,
  AppMode,
  BasemapStyle,
  FlightRoutePlan,
  HexTile,
  HexYields,
  HistoricalEra,
  HistoricalSite,
  InfraPathsData,
  ProvinceBordersGeoJson,
  ProvinceSummary,
  QuestDefinition,
  VietnamAirport,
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
import {
  aggregateProvincesForAdminMode,
  mapProvinceTo2025,
  resolveProvinceNameForMode,
  transformBordersForAdminMode,
  transformTilesForAdminMode,
} from './data/admin2025';
import { ERA_META, ERA_ORDER, HISTORICAL_SITE_MAP, HISTORICAL_SITES } from './data/historySites';
import { buildFlightSuggestion } from './data/airports';
import { STORY_TOURS } from './data/storyTours';
import { buildDiscoveryQuests } from './data/quests';
import { MapCanvas } from './components/MapCanvas';
import { TopEmpireBar } from './components/TopEmpireBar';
import { LayerDock } from './components/LayerDock';
import { Minimap } from './components/Minimap';
import { TileInspector } from './components/TileInspector';
import { Leaderboard } from './components/Leaderboard';
import { HistogramLegend } from './components/HistogramLegend';
import { QuestPanel, type QuestFeedback } from './components/QuestPanel';
import { WelcomeModal } from './components/WelcomeModal';

const ProvinceCompare = lazy(() =>
  import('./components/ProvinceCompare').then((m) => ({ default: m.ProvinceCompare })),
);
const AlmanacModal = lazy(() =>
  import('./components/AlmanacModal').then((m) => ({ default: m.AlmanacModal })),
);

const MODE_STORAGE_KEY = 'vi-cil-mode';
const WELCOME_STORAGE_KEY = 'vi-cil-welcome-seen';
const ADMIN_MODE_STORAGE_KEY = 'vi-cil-admin-mode';
const QUESTS_STORAGE_KEY = 'vi-cil-quests-v1';
const HOME_PROVINCE_STORAGE_KEY = 'vi-cil-home-province';

export function App() {
  const initialHash = useMemo(() => parseHashState(), []);
  const initialAdminMode = useMemo<AdminMode>(() => {
    if (initialHash.adminMode) return initialHash.adminMode;
    // A hash without `adm` is a legacy shared link (34 was the default then).
    if (typeof window !== 'undefined' && window.location.hash.length > 1) return '34';
    try {
      const saved = localStorage.getItem(ADMIN_MODE_STORAGE_KEY);
      if (saved === '34' || saved === '63') return saved;
    } catch {
      // ignore storage failure
    }
    return '34';
  }, [initialHash.adminMode]);

  const [tiles, setTiles] = useState<HexTile[]>([]);
  const [provinces, setProvinces] = useState<ProvinceSummary[]>([]);
  const [provinceBorders, setProvinceBorders] = useState<ProvinceBordersGeoJson | null>(null);
  const [provinceBorders34, setProvinceBorders34] = useState<ProvinceBordersGeoJson | null>(null);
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
  const [showHistory, setShowHistory] = useState<boolean>(initialHash.showHistory ?? false);
  const [historyEra, setHistoryEra] = useState<HistoricalEra>('all');
  const [selectedTileH3, setSelectedTileH3] = useState<string | null>(initialHash.h3 ?? null);
  const [adminMode, setAdminMode] = useState<AdminMode>(initialAdminMode);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(() =>
    initialHash.province
      ? resolveProvinceNameForMode(initialHash.province, initialAdminMode)
      : null,
  );
  const [selectedSite, setSelectedSite] = useState<HistoricalSite | null>(null);
  const [homeProvince, setHomeProvince] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem(HOME_PROVINCE_STORAGE_KEY);
      return saved ? resolveProvinceNameForMode(saved, initialAdminMode) : null;
    } catch {
      return null;
    }
  });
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
    return 'explorer';
  });
  const [welcomeOpen, setWelcomeOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(WELCOME_STORAGE_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const handleCloseWelcome = useCallback(() => {
    setWelcomeOpen(false);
    try {
      localStorage.setItem(WELCOME_STORAGE_KEY, '1');
    } catch {
      // ignore storage failure
    }
  }, []);
  const [questPanelOpen, setQuestPanelOpen] = useState<boolean>(false);
  const [activeQuestId, setActiveQuestId] = useState<string>('primary-den-hung');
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
  const [activeTourId, setActiveTourId] = useState<string | null>(null);
  const [tourStepIdx, setTourStepIdx] = useState<number>(0);
  const [compareOpen, setCompareOpen] = useState<boolean>(false);
  const [compareInitA, setCompareInitA] = useState<string | null>(null);
  const [compareInitB, setCompareInitB] = useState<string | null>(null);
  const [almanacOpen, setAlmanacOpen] = useState<boolean>(false);
  const [flightOverlayOpen, setFlightOverlayOpen] = useState<boolean>(false);
  const [flightOriginIata, setFlightOriginIata] = useState<string | null>(null);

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
      fetch(`${base}data/vn_provinces_borders_34.geojson`)
        .then((r) => (r.ok ? (r.json() as Promise<ProvinceBordersGeoJson>) : null))
        .catch(() => null),
      fetch(`${base}data/vn_infra_paths.json`)
        .then((r) => (r.ok ? (r.json() as Promise<InfraPathsData>) : null))
        .catch(() => null),
    ])
      .then(([hexData, provData, bordersData, borders34Data, infraData]) => {
        if (!active) return;
        setTiles(hexData);
        setProvinces(provData);
        setProvinceBorders(bordersData);
        setProvinceBorders34(borders34Data);
        setInfraPaths(infraData);
        if (initialHash.h3) {
          const matched = hexData.find((t) => t.h3 === initialHash.h3);
          if (matched) {
            setSelectedTileH3(matched.h3);
            setSelectedProvince(resolveProvinceNameForMode(matched.province, initialAdminMode));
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
  }, [initialHash.h3, initialAdminMode]);

  const effectiveTiles = useMemo(
    () => transformTilesForAdminMode(tiles, adminMode),
    [tiles, adminMode],
  );

  const effectiveProvinces = useMemo(
    () => aggregateProvincesForAdminMode(provinces, effectiveTiles, adminMode),
    [provinces, effectiveTiles, adminMode],
  );

  const effectiveBorders = useMemo(
    () =>
      adminMode === '34'
        ? (provinceBorders34 ?? transformBordersForAdminMode(provinceBorders, '34'))
        : provinceBorders,
    [provinceBorders, provinceBorders34, adminMode],
  );

  const selectedTile = useMemo(
    () => (selectedTileH3 ? (effectiveTiles.find((t) => t.h3 === selectedTileH3) ?? null) : null),
    [effectiveTiles, selectedTileH3],
  );

  const provinceMap = useMemo<Record<string, ProvinceSummary>>(() => {
    const map: Record<string, ProvinceSummary> = {};
    for (const p of effectiveProvinces) {
      map[p.province] = p;
    }
    return map;
  }, [effectiveProvinces]);

  const discoveryQuests = useMemo(
    () => buildDiscoveryQuests(provinceMap, adminMode),
    [provinceMap, adminMode],
  );

  const nationalAvg = useMemo<HexYields>(() => {
    if (effectiveProvinces.length === 0) {
      return { pop: 0, prod: 0, food: 0, energy: 0, trade: 0 };
    }
    const sum = { pop: 0, prod: 0, food: 0, energy: 0, trade: 0 };
    for (const p of effectiveProvinces) {
      sum.pop += p.avgYields.pop;
      sum.prod += p.avgYields.prod;
      sum.food += p.avgYields.food;
      sum.energy += p.avgYields.energy;
      sum.trade += p.avgYields.trade;
    }
    const n = effectiveProvinces.length;
    return {
      pop: Math.round(sum.pop / n),
      prod: Math.round(sum.prod / n),
      food: Math.round(sum.food / n),
      energy: Math.round(sum.energy / n),
      trade: Math.round(sum.trade / n),
    };
  }, [effectiveProvinces]);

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
    for (const tile of effectiveTiles) {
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
  }, [effectiveTiles]);

  const activeProvinceSummary = selectedProvince ? (provinceMap[selectedProvince] ?? null) : null;
  const leftPanelVisible = questPanelOpen || leaderboardOpen;

  const activeFlightTarget = useMemo(() => {
    if (selectedSite) {
      return {
        targetName: selectedSite.name,
        targetProvince: selectedProvince ?? selectedSite.province,
        targetLat: selectedSite.position[1],
        targetLng: selectedSite.position[0],
        archipelago: selectedSite.archipelago,
      };
    }
    if (selectedTile) {
      const coord = tileCoords.get(selectedTile.h3);
      if (coord) {
        return {
          targetName: selectedTile.archipelago ?? selectedTile.province,
          targetProvince: selectedTile.province,
          targetLat: coord[0],
          targetLng: coord[1],
          archipelago: selectedTile.archipelago,
        };
      }
    }
    if (activeProvinceSummary) {
      return {
        targetName: activeProvinceSummary.province,
        targetProvince: activeProvinceSummary.province,
        targetLat: activeProvinceSummary.center[0],
        targetLng: activeProvinceSummary.center[1],
      };
    }
    return null;
  }, [selectedSite, selectedProvince, selectedTile, tileCoords, activeProvinceSummary]);

  const homeCenter = useMemo<[number, number] | null>(
    () => (homeProvince ? (provinceMap[homeProvince]?.center ?? null) : null),
    [homeProvince, provinceMap],
  );

  const activeFlightPlan = useMemo<FlightRoutePlan | null>(() => {
    if (!flightOverlayOpen || !activeFlightTarget) return null;
    return buildFlightSuggestion({
      ...activeFlightTarget,
      homeCenter,
      preferredOriginIata: flightOriginIata,
    });
  }, [flightOverlayOpen, activeFlightTarget, homeCenter, flightOriginIata]);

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

  const fitFlightCorridor = useCallback(
    (plan: FlightRoutePlan) => {
      const pts: [number, number][] = [
        [plan.origin.lng, plan.origin.lat],
        [plan.destination.lng, plan.destination.lat],
        [plan.targetLng, plan.targetLat],
      ];
      let minLng = Math.min(...pts.map((p) => p[0]));
      let maxLng = Math.max(...pts.map((p) => p[0]));
      let minLat = Math.min(...pts.map((p) => p[1]));
      let maxLat = Math.max(...pts.map((p) => p[1]));

      if (maxLng - minLng < 0.5) {
        const midLng = (minLng + maxLng) / 2;
        minLng = midLng - 0.25;
        maxLng = midLng + 0.25;
      }
      if (maxLat - minLat < 0.5) {
        const midLat = (minLat + maxLat) / 2;
        minLat = midLat - 0.25;
        maxLat = midLat + 0.25;
      }

      const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const height = typeof window !== 'undefined' ? window.innerHeight : 720;
      const rightPad = width >= 640 ? 380 : 36;
      const leftPad = leftPanelVisible && width >= 768 ? 356 : 48;
      const topPad = 76;
      const bottomPad = 96;

      const padding =
        width <= leftPad + rightPad + 100 || height <= topPad + bottomPad + 100
          ? 32
          : { top: topPad, bottom: bottomPad, left: leftPad, right: rightPad };

      try {
        const viewport = new WebMercatorViewport({ width, height }).fitBounds(
          [
            [minLng, minLat],
            [maxLng, maxLat],
          ],
          { padding, maxZoom: 8.2 },
        );
        const targetZoom = Number.isFinite(viewport.zoom)
          ? Math.max(4.6, Math.min(8.2, viewport.zoom))
          : 5.5;
        if (Number.isFinite(viewport.longitude) && Number.isFinite(viewport.latitude)) {
          flyTo(viewport.longitude, viewport.latitude, targetZoom);
        }
      } catch {
        flyTo((minLng + maxLng) / 2, (minLat + maxLat) / 2, 5.5);
      }
    },
    [leftPanelVisible, flyTo],
  );

  const handleToggleFlightPlan = useCallback(() => {
    if (flightOverlayOpen) {
      setFlightOverlayOpen(false);
      return;
    }
    if (!activeFlightTarget) return;
    const plan = buildFlightSuggestion({
      ...activeFlightTarget,
      homeCenter,
      preferredOriginIata: flightOriginIata,
    });
    setFlightOverlayOpen(true);
    fitFlightCorridor(plan);
  }, [flightOverlayOpen, activeFlightTarget, homeCenter, flightOriginIata, fitFlightCorridor]);

  const handleChangeFlightOrigin = useCallback(
    (iata: string) => {
      setFlightOriginIata(iata);
      if (!activeFlightTarget) return;
      const plan = buildFlightSuggestion({
        ...activeFlightTarget,
        homeCenter,
        preferredOriginIata: iata,
      });
      setFlightOverlayOpen(true);
      fitFlightCorridor(plan);
    },
    [activeFlightTarget, homeCenter, fitFlightCorridor],
  );

  const handleZoomToAirport = useCallback(
    (airport: VietnamAirport) => {
      flyTo(airport.lng, airport.lat, 8.8);
    },
    [flyTo],
  );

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

  const handleToggleAdminMode = useCallback(() => {
    const next: AdminMode = adminMode === '34' ? '63' : '34';
    setAdminMode(next);
    setSelectedProvince((p) => (p ? resolveProvinceNameForMode(p, next) : null));
    const resolvedHome = homeProvince ? resolveProvinceNameForMode(homeProvince, next) : null;
    setHomeProvince(resolvedHome);
    try {
      localStorage.setItem(ADMIN_MODE_STORAGE_KEY, next);
      if (resolvedHome) localStorage.setItem(HOME_PROVINCE_STORAGE_KEY, resolvedHome);
    } catch {
      // ignore storage failure
    }
  }, [adminMode, homeProvince]);

  const evaluateQuestAnswer = useCallback(
    (province: string, tile: HexTile | null, site: HistoricalSite | null = null) => {
      if (!questPanelOpen || activeTourId) return;
      const quest = discoveryQuests.find((q) => q.id === activeQuestId);
      if (!quest) return;

      const isMatch = quest.targetArchipelago
        ? tile?.archipelago === quest.targetArchipelago ||
          site?.archipelago === quest.targetArchipelago ||
          (Boolean(site) && site?.id === quest.targetSiteId)
        : site && quest.targetSiteId
          ? site.id === quest.targetSiteId || quest.targetProvinces.includes(province)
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
          message: `Chính xác! Bạn đã tìm đúng ${site?.name ?? tile?.archipelago ?? province}.`,
          takeaway: quest.takeaway,
        });
      } else {
        const provSummary = provinceMap[province];
        let rankDetail = '';
        if (quest.layer === 'pop' && provSummary?.stats?.popRank) {
          rankDetail = ` (hạng #${provSummary.stats.popRank}/${effectiveProvinces.length} về Dân số thực tế)`;
        } else if (quest.layer === 'elevation' && provSummary?.avgElev !== undefined) {
          rankDetail = ` (độ cao TB ${provSummary.avgElev} m)`;
        } else if (quest.layer !== 'overview' && quest.layer !== 'elevation') {
          const pickedRank = provSummary?.ranks[quest.layer];
          if (pickedRank !== undefined) {
            rankDetail = ` (hạng #${pickedRank}/${effectiveProvinces.length} về ${LAYER_META[quest.layer].shortLabel})`;
          }
        }
        setQuestFeedback({
          type: 'retry',
          message: `Bạn vừa chọn ${site?.name ?? tile?.archipelago ?? province}${rankDetail}. Chưa phải mục tiêu — thử xem bảng Top 10 hoặc bấm "Gợi ý" nhé!`,
        });
      }
    },
    [
      questPanelOpen,
      activeTourId,
      activeQuestId,
      provinceMap,
      effectiveProvinces.length,
      discoveryQuests,
    ],
  );

  const handleUseQuestHint = useCallback(
    (quest: QuestDefinition) => {
      handleSelectLayer(quest.layer);
      if (quest.targetSiteId) {
        setShowHistory(true);
      }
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

  const handleToggleHomeProvince = useCallback((province: string) => {
    setHomeProvince((prev) => {
      const next = prev === province ? null : province;
      try {
        if (next) {
          localStorage.setItem(HOME_PROVINCE_STORAGE_KEY, next);
        } else {
          localStorage.removeItem(HOME_PROVINCE_STORAGE_KEY);
        }
      } catch {
        // ignore storage failure
      }
      return next;
    });
  }, []);

  const handleSelectTile = useCallback(
    (tile: HexTile) => {
      setFlightOverlayOpen(false);
      setSelectedSite(null);
      setSelectedTileH3(tile.h3);
      setSelectedProvince(tile.province);
      evaluateQuestAnswer(tile.province, tile, null);
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        setLeaderboardOpen(false);
        setLegendOpen(false);
      }
    },
    [evaluateQuestAnswer],
  );

  const handleSelectProvince = useCallback(
    (province: string) => {
      setFlightOverlayOpen(false);
      const targetProv = provinceMap[province]
        ? province
        : resolveProvinceNameForMode(province, adminMode);
      setSelectedSite(null);
      setSelectedTileH3(null);
      setSelectedProvince(targetProv);
      evaluateQuestAnswer(targetProv, null, null);
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        setLeaderboardOpen(false);
        setLegendOpen(false);
      }
      const summary = provinceMap[targetProv];
      if (summary) {
        flyTo(summary.center[1], summary.center[0], 7.4);
      }
    },
    [provinceMap, adminMode, flyTo, evaluateQuestAnswer],
  );

  const handleSelectSite = useCallback(
    (site: HistoricalSite) => {
      setFlightOverlayOpen(false);
      const targetProv =
        adminMode === '34' ? mapProvinceTo2025(site.province).province : site.province;
      setShowHistory(true);
      // Keep the selected site visible: drop an era filter that would hide it.
      setHistoryEra((prev) => (prev === 'all' || prev === site.era ? prev : 'all'));
      setSelectedSite(site);
      setSelectedTileH3(null);
      setSelectedProvince(targetProv);
      evaluateQuestAnswer(targetProv, null, site);
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        setLeaderboardOpen(false);
        setLegendOpen(false);
      }
      flyTo(site.position[0], site.position[1], 7.8);
    },
    [adminMode, flyTo, evaluateQuestAnswer],
  );

  const applyTourStep = useCallback(
    (tourId: string, stepIdx: number) => {
      const tour = STORY_TOURS.find((t) => t.id === tourId);
      if (!tour) return;
      const clampedIdx = Math.max(0, Math.min(tour.steps.length - 1, stepIdx));
      const step = tour.steps[clampedIdx];
      setActiveTourId(tourId);
      setTourStepIdx(clampedIdx);
      setQuestPanelOpen(true);
      setLeaderboardOpen(false);
      handleSelectLayer(step.layer);
      if (step.showHistory !== undefined) {
        setShowHistory(step.showHistory);
      }
      if (step.era) {
        setHistoryEra(step.era);
      }
      if (step.highlightSiteId && HISTORICAL_SITE_MAP[step.highlightSiteId]) {
        const site = HISTORICAL_SITE_MAP[step.highlightSiteId];
        if (!step.era) {
          setHistoryEra((prev) => (prev === 'all' || prev === site.era ? prev : 'all'));
        }
        setSelectedSite(site);
      } else {
        setSelectedSite(null);
      }
      setSelectedTileH3(null);
      setSelectedProvince(
        step.province
          ? adminMode === '34'
            ? mapProvinceTo2025(step.province).province
            : step.province
          : null,
      );
      flyTo(step.lng, step.lat, step.zoom);
    },
    [adminMode, handleSelectLayer, flyTo],
  );

  const handleStartTour = useCallback(
    (tourId: string) => {
      applyTourStep(tourId, 0);
    },
    [applyTourStep],
  );

  const handleExitTour = useCallback(() => {
    setActiveTourId(null);
    setTourStepIdx(0);
  }, []);

  const handleJumpTile = useCallback(
    (tile: HexTile) => {
      setFlightOverlayOpen(false);
      setSelectedSite(null);
      setSelectedTileH3(tile.h3);
      setSelectedProvince(tile.province);
      evaluateQuestAnswer(tile.province, tile, null);
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        setLeaderboardOpen(false);
        setLegendOpen(false);
      }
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
        showHistory,
        adminMode,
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
    showHistory,
    adminMode,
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
      setAppMode(next.mode ?? 'explorer');
      const nextAdmin: AdminMode = next.adminMode ?? '34';
      setAdminMode(nextAdmin);
      try {
        localStorage.setItem(ADMIN_MODE_STORAGE_KEY, nextAdmin);
      } catch {
        // ignore storage failure
      }
      setHomeProvince((hp) => (hp ? resolveProvinceNameForMode(hp, nextAdmin) : null));
      setShowHistory(next.showHistory ?? false);
      setSelectedSite(null);
      setSelectedProvince(
        next.province ? resolveProvinceNameForMode(next.province, nextAdmin) : null,
      );
      setSelectedTileH3(next.h3 ?? null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global keyboard shortcuts: / to focus search, Esc to close inspector/modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        Boolean(target?.isContentEditable);
      if (e.key === '/' && !isInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        if (target === searchInputRef.current) {
          searchInputRef.current?.blur();
          return;
        }
        setFlightOverlayOpen(false);
        setSelectedSite(null);
        setSelectedTileH3(null);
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
          <p className="text-xs text-slate-300">Đang nạp bản đồ và dữ liệu hạ tầng Việt Nam...</p>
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

  const effectiveScoreRange = lockedScoreRange ?? hoveredScoreRange;
  const inspectorVisible = Boolean(selectedTile || activeProvinceSummary || selectedSite);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0b1116] text-slate-100">
      <MapCanvas
        tiles={effectiveTiles}
        tileCoords={tileCoords}
        provinceMap={provinceMap}
        provinceBorders={effectiveBorders}
        infraPaths={infraPaths}
        viewState={viewState}
        onViewStateChange={setViewState}
        activeLayer={activeLayer}
        adminMode={adminMode}
        basemap={basemap}
        hexOpacity={hexOpacity}
        is3D={is3D}
        showBanners={showBanners}
        showInfra={showInfra}
        showHistory={showHistory}
        historyEra={historyEra}
        selectedTile={selectedTile}
        selectedProvince={selectedProvince}
        selectedSiteId={selectedSite?.id ?? null}
        homeProvince={homeProvince}
        scoreRange={effectiveScoreRange}
        flightPlan={activeFlightPlan}
        onSelectTile={handleSelectTile}
        onSelectProvince={handleSelectProvince}
        onSelectSite={handleSelectSite}
      />

      <TopEmpireBar
        provinces={effectiveProvinces}
        nationalAvg={nationalAvg}
        activeLayer={activeLayer}
        onSelectLayer={handleSelectLayer}
        basemap={basemap}
        hexOpacity={hexOpacity}
        onSelectBasemap={handleSelectBasemap}
        onChangeHexOpacity={setHexOpacity}
        appMode={appMode}
        onToggleAppMode={handleToggleAppMode}
        adminMode={adminMode}
        onToggleAdminMode={handleToggleAdminMode}
        leaderboardOpen={leaderboardOpen}
        onToggleLeaderboard={handleToggleLeaderboard}
        questPanelOpen={questPanelOpen}
        onToggleQuestPanel={handleToggleQuestPanel}
        completedQuestsCount={completedQuests.length}
        totalQuestsCount={discoveryQuests.length}
        onOpenCompare={() => {
          setCompareInitA(selectedProvince ?? homeProvince ?? null);
          setCompareInitB(null);
          setCompareOpen(true);
        }}
        onOpenAlmanac={() => setAlmanacOpen(true)}
        searchInputRef={searchInputRef}
        featureIndex={featureIndex}
        onJumpProvince={handleSelectProvince}
        onJumpTile={handleJumpTile}
        onJumpSite={handleSelectSite}
        onJumpView={flyTo}
      />

      {/* Historical Era Filter Bar when History Layer is enabled */}
      {showHistory && (
        <div
          aria-label="Bộ lọc thời kỳ lịch sử"
          className={`fixed top-[50px] z-[18] flex items-center gap-0.5 sm:gap-1 rounded-full border border-[#8e7645] bg-[#121a24]/94 px-1.5 sm:px-2 py-1 shadow-xl backdrop-blur-md transition-all [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            leftPanelVisible && inspectorVisible
              ? 'hidden lg:flex left-1/2 -translate-x-1/2'
              : leftPanelVisible
                ? 'hidden md:flex md:left-[340px]'
                : inspectorVisible
                  ? 'hidden sm:flex left-3'
                  : 'left-1/2 -translate-x-1/2 max-w-[calc(100vw-1rem)] overflow-x-auto'
          }`}
        >
          {ERA_ORDER.map((eraKey) => {
            const meta = ERA_META[eraKey];
            const count =
              eraKey === 'all'
                ? HISTORICAL_SITES.length
                : HISTORICAL_SITES.filter((s) => s.era === eraKey).length;
            const active = historyEra === eraKey;
            return (
              <button
                key={eraKey}
                type="button"
                onClick={() => setHistoryEra(eraKey)}
                title={`${meta.label} (${meta.period})`}
                className={`inline-flex items-center gap-0.5 sm:gap-1 rounded-full px-2 sm:px-2.5 py-0.5 text-[11px] sm:text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#d4af37] text-[#111822]'
                    : 'text-slate-200 hover:bg-[#1a242d] hover:text-[#f6e3a1]'
                }`}
              >
                <span>{meta.shortLabel}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    active ? 'text-[#111822]/80' : 'text-slate-400'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      )}

      <Leaderboard
        provinces={effectiveProvinces}
        activeLayer={activeLayer}
        selectedProvince={selectedProvince}
        onSelectProvince={handleSelectProvince}
        onClearProvince={() => {
          setFlightOverlayOpen(false);
          setSelectedSite(null);
          setSelectedProvince(null);
          setSelectedTileH3(null);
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
        tours={STORY_TOURS}
        activeTourId={activeTourId}
        tourStepIdx={tourStepIdx}
        onStartTour={handleStartTour}
        onChangeTourStep={(idx) => {
          if (activeTourId) applyTourStep(activeTourId, idx);
        }}
        onExitTour={handleExitTour}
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
        showHistory={showHistory}
        onToggleHistory={() => setShowHistory((v) => !v)}
        inspectorOpen={inspectorVisible}
        onJumpView={flyTo}
      />

      <Minimap
        tiles={effectiveTiles}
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
        tiles={effectiveTiles}
        totalFeatures={featureIndex.length}
        activeLayer={activeLayer}
        lockedRange={lockedScoreRange}
        hoveredRange={hoveredScoreRange}
        onLockedRangeChange={setLockedScoreRange}
        onHoveredRangeChange={setHoveredScoreRange}
        isInspectorOpen={inspectorVisible}
        open={legendOpen}
        onToggleOpen={handleToggleLegend}
      />

      <TileInspector
        tile={selectedTile}
        provinceSummary={activeProvinceSummary}
        selectedSite={selectedSite}
        homeProvince={homeProvince}
        totalProvinces={effectiveProvinces.length}
        adminMode={adminMode}
        nationalAvg={nationalAvg}
        appMode={appMode}
        flightPlan={activeFlightPlan}
        flightOverlayOpen={flightOverlayOpen}
        flightTargetLabel={activeFlightTarget?.targetName ?? activeProvinceSummary?.province ?? ''}
        onToggleFlightPlan={handleToggleFlightPlan}
        onChangeFlightOrigin={handleChangeFlightOrigin}
        onZoomToAirport={handleZoomToAirport}
        onFitFlightCorridor={() => {
          if (activeFlightPlan) fitFlightCorridor(activeFlightPlan);
        }}
        onCompareProvince={(prov) => {
          setCompareInitA(prov);
          setCompareInitB(null);
          setCompareOpen(true);
        }}
        onCompareWithHome={(prov) => {
          setCompareInitA(homeProvince);
          setCompareInitB(prov);
          setCompareOpen(true);
        }}
        onToggleHomeProvince={handleToggleHomeProvince}
        onSelectSite={handleSelectSite}
        onClose={() => {
          setFlightOverlayOpen(false);
          setSelectedSite(null);
          setSelectedTileH3(null);
          setSelectedProvince(null);
        }}
      />

      <Suspense fallback={null}>
        {compareOpen && (
          <ProvinceCompare
            open={compareOpen}
            onClose={() => setCompareOpen(false)}
            provinces={effectiveProvinces}
            tiles={effectiveTiles}
            appMode={appMode}
            adminMode={adminMode}
            homeProvince={homeProvince}
            initialProvinceA={compareInitA ?? selectedProvince}
            initialProvinceB={compareInitB}
            onFlyProvince={handleSelectProvince}
          />
        )}

        {almanacOpen && (
          <AlmanacModal
            open={almanacOpen}
            onClose={() => setAlmanacOpen(false)}
            provinces={effectiveProvinces}
            totalTiles={effectiveTiles.length}
            totalFeatures={featureIndex.length}
            adminMode={adminMode}
            onToggleAdminMode={handleToggleAdminMode}
            onStartTour={handleStartTour}
            onSelectSite={handleSelectSite}
          />
        )}
      </Suspense>
      <WelcomeModal open={welcomeOpen} onClose={handleCloseWelcome} />
    </main>
  );
}

export default App;

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlyToInterpolator } from '@deck.gl/core';
import { cellToLatLng } from 'h3-js';
import type { BasemapStyle, HexTile, HexYields, ProvinceSummary, YieldLayerKey } from './types/hex';
import {
  INITIAL_VIEW_STATE,
  parseHashState,
  writeHashState,
  type MapViewState,
} from './utils/mapMeta';
import { MapCanvas } from './components/MapCanvas';
import { TopEmpireBar } from './components/TopEmpireBar';
import { LayerDock } from './components/LayerDock';
import { Minimap } from './components/Minimap';
import { TileInspector } from './components/TileInspector';
import { Leaderboard } from './components/Leaderboard';
import { HistogramLegend } from './components/HistogramLegend';

function stripVi(str: string): string {
  return str
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function App() {
  const initialHash = useMemo(() => parseHashState(), []);

  const [tiles, setTiles] = useState<HexTile[]>([]);
  const [provinces, setProvinces] = useState<ProvinceSummary[]>([]);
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

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/data/vn_hex_grid.json').then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status} vn_hex_grid.json`);
        return r.json() as Promise<HexTile[]>;
      }),
      fetch('/data/provinces_summary.json').then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status} provinces_summary.json`);
        return r.json() as Promise<ProvinceSummary[]>;
      }),
    ])
      .then(([hexData, provData]) => {
        if (!active) return;
        setTiles(hexData);
        setProvinces(provData);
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
      if (next && typeof window !== 'undefined' && window.innerWidth < 768) {
        setLegendOpen(false);
      }
      return next;
    });
  }, []);

  const handleToggleLegend = useCallback(() => {
    setLegendOpen((prev) => {
      const next = !prev;
      if (next && typeof window !== 'undefined' && window.innerWidth < 768) {
        setLeaderboardOpen(false);
      }
      return next;
    });
  }, []);

  const handleSelectTile = useCallback((tile: HexTile) => {
    setSelectedTile(tile);
    setSelectedProvince(tile.province);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setLeaderboardOpen(false);
      setLegendOpen(false);
    }
  }, []);

  const handleSelectProvince = useCallback(
    (province: string) => {
      setSelectedTile(null);
      setSelectedProvince(province);
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        setLeaderboardOpen(false);
        setLegendOpen(false);
      }
      const summary = provinceMap[province];
      if (summary) {
        flyTo(summary.center[1], summary.center[0], 7.4);
      }
    },
    [provinceMap, flyTo],
  );

  const handleJumpTile = useCallback(
    (tile: HexTile) => {
      setSelectedTile(tile);
      setSelectedProvince(tile.province);
      const coord = tileCoords.get(tile.h3);
      if (coord) {
        flyTo(coord[1], coord[0], 8.8);
      }
    },
    [tileCoords, flyTo],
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
  ]);

  // Global keyboard shortcuts: / to focus search, Esc to close inspector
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

      <LayerDock
        activeLayer={activeLayer}
        onSelectLayer={handleSelectLayer}
        is3D={is3D}
        onToggle3D={handleToggle3D}
        showBanners={showBanners}
        onToggleBanners={() => setShowBanners((v) => !v)}
        showInfra={showInfra}
        onToggleInfra={() => setShowInfra((v) => !v)}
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
        legendOpen={legendOpen}
        onFlyProvince={handleSelectProvince}
        onClose={() => {
          setSelectedTile(null);
          setSelectedProvince(null);
        }}
      />
    </main>
  );
}

export default App;

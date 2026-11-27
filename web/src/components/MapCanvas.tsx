import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import DeckGL from '@deck.gl/react';
import { WebMercatorViewport, type PickingInfo } from '@deck.gl/core';
import { ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import { H3HexagonLayer } from '@deck.gl/geo-layers';
import type { BasemapStyle, HexTile, ProvinceSummary, YieldLayerKey } from '../types/hex';
import {
  BASEMAP_OPTIONS,
  LAYER_META,
  MAJOR_CITIES,
  SOVEREIGNTY_LABELS,
  TERRAIN_LABELS_VI,
  getHexFillColor,
  getTileScore,
  type MapViewState,
  type SovereigntyLabel,
} from '../utils/mapMeta';

const BASEMAP_LAYER_IDS: Record<BasemapStyle, string> = {
  dark: 'basemap-dark',
  satellite: 'basemap-satellite',
  terrain: 'basemap-terrain',
  streets: 'basemap-streets',
};

function createBasemapStyle(initialBasemap: BasemapStyle): maplibregl.StyleSpecification {
  const activeOpt = BASEMAP_OPTIONS.find((o) => o.key === initialBasemap) ?? BASEMAP_OPTIONS[0];
  return {
    version: 8,
    sources: {
      'esri-dark-gray': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 16,
        attribution: '© Esri Dark Gray Canvas',
      },
      'esri-world-imagery': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 18,
        attribution: '© Esri, Maxar, Earthstar Geographics',
      },
      'esri-world-relief': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 13,
        attribution: '© Esri World Shaded Relief',
      },
      'esri-light-gray': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 16,
        attribution: '© Esri Light Gray Canvas',
      },
    },
    layers: [
      {
        id: 'sea-background',
        type: 'background',
        paint: { 'background-color': activeOpt.bgColor },
      },
      {
        id: 'basemap-dark',
        type: 'raster',
        source: 'esri-dark-gray',
        layout: { visibility: initialBasemap === 'dark' ? 'visible' : 'none' },
        paint: {
          'raster-opacity': 0.9,
          'raster-brightness-max': 0.8,
          'raster-contrast': 0.15,
        },
      },
      {
        id: 'basemap-satellite',
        type: 'raster',
        source: 'esri-world-imagery',
        layout: { visibility: initialBasemap === 'satellite' ? 'visible' : 'none' },
        paint: {
          'raster-opacity': 1,
          'raster-brightness-max': 0.96,
        },
      },
      {
        id: 'basemap-terrain',
        type: 'raster',
        source: 'esri-world-relief',
        layout: { visibility: initialBasemap === 'terrain' ? 'visible' : 'none' },
        paint: {
          'raster-opacity': 0.95,
        },
      },
      {
        id: 'basemap-streets',
        type: 'raster',
        source: 'esri-light-gray',
        layout: { visibility: initialBasemap === 'streets' ? 'visible' : 'none' },
        paint: {
          'raster-opacity': 0.96,
        },
      },
    ],
  };
}

function applyBasemapVisibility(map: maplibregl.Map, style: BasemapStyle): void {
  const activeOpt = BASEMAP_OPTIONS.find((o) => o.key === style) ?? BASEMAP_OPTIONS[0];
  if (map.getLayer('sea-background')) {
    map.setPaintProperty('sea-background', 'background-color', activeOpt.bgColor);
  }
  for (const key of Object.keys(BASEMAP_LAYER_IDS) as BasemapStyle[]) {
    const layerId = BASEMAP_LAYER_IDS[key];
    if (map.getLayer(layerId)) {
      map.setLayoutProperty(layerId, 'visibility', key === style ? 'visible' : 'none');
    }
  }
}

interface InfraDot {
  position: [number, number];
  name: string;
  province: string;
  tile: HexTile;
}

interface MapCanvasProps {
  tiles: HexTile[];
  tileCoords: Map<string, [number, number]>;
  provinceMap: Record<string, ProvinceSummary>;
  viewState: MapViewState;
  onViewStateChange: (next: MapViewState) => void;
  activeLayer: YieldLayerKey;
  basemap: BasemapStyle;
  hexOpacity: number;
  is3D: boolean;
  showBanners: boolean;
  showInfra: boolean;
  selectedTile: HexTile | null;
  selectedProvince: string | null;
  scoreRange: [number, number] | null;
  onSelectTile: (tile: HexTile) => void;
  onSelectProvince: (province: string) => void;
}

export function MapCanvas({
  tiles,
  tileCoords,
  provinceMap,
  viewState,
  onViewStateChange,
  activeLayer,
  basemap,
  hexOpacity,
  is3D,
  showBanners,
  showInfra,
  selectedTile,
  selectedProvince,
  scoreRange,
  onSelectTile,
  onSelectProvince,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<maplibregl.Map | null>(null);
  const basemapRef = useRef<BasemapStyle>(basemap);
  basemapRef.current = basemap;

  const [size, setSize] = useState<{ width: number; height: number }>({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
  });
  const [hovered, setHovered] = useState<{
    tile: HexTile;
    x: number;
    y: number;
  } | null>(null);

  // Measure map viewport for City Banner screen projections
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Initialize MapLibre background canvas
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: createBasemapStyle(basemapRef.current),
      center: [viewState.longitude, viewState.latitude],
      zoom: viewState.zoom,
      pitch: viewState.pitch,
      bearing: viewState.bearing,
      interactive: false,
      attributionControl: false,
    });
    map.on('load', () => {
      map.resize();
      applyBasemapVisibility(map, basemapRef.current);
    });
    mapInstanceRef.current = map;
    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Switch active basemap layer dynamically
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !map.getLayer('sea-background')) return;
    applyBasemapVisibility(map, basemap);
  }, [basemap]);

  // Clear hover tooltip when hex overlay is hidden
  useEffect(() => {
    if (hexOpacity <= 0) {
      setHovered(null);
    }
  }, [hexOpacity]);

  // Sync MapLibre camera with Deck.gl viewState
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.jumpTo({
      center: [viewState.longitude, viewState.latitude],
      zoom: viewState.zoom,
      bearing: viewState.bearing,
      pitch: viewState.pitch,
    });
  }, [viewState.longitude, viewState.latitude, viewState.zoom, viewState.bearing, viewState.pitch]);

  const infraDots = useMemo<InfraDot[]>(() => {
    const out: InfraDot[] = [];
    for (const tile of tiles) {
      if (tile.features.length === 0) continue;
      const coord = tileCoords.get(tile.h3);
      if (!coord) continue;
      out.push({
        position: [coord[1], coord[0]],
        name: tile.features[0],
        province: tile.province,
        tile,
      });
    }
    return out;
  }, [tiles, tileCoords]);

  const layers = useMemo(() => {
    const selectedH3 = selectedTile?.h3 ?? null;
    const hoveredH3 = hovered?.tile.h3 ?? null;

    const hexLayer = new H3HexagonLayer<HexTile>({
      id: 'vn-h3-hex-grid',
      data: tiles,
      visible: hexOpacity > 0,
      opacity: hexOpacity,
      pickable: hexOpacity > 0,
      autoHighlight: true,
      highlightColor: [212, 175, 55, 70],
      filled: true,
      stroked: true,
      extruded: is3D,
      elevationScale: is3D ? 420 : 0,
      getHexagon: (d) => d.h3,
      getFillColor: (d) =>
        getHexFillColor(d, activeLayer, d.h3 === selectedH3, selectedProvince, scoreRange),
      getElevation: (d) => getTileScore(d, activeLayer),
      getLineColor: (d) => {
        if (d.h3 === selectedH3) return [255, 255, 255, 255];
        if (d.h3 === hoveredH3) return [246, 227, 161, 240];
        if (selectedProvince && d.province === selectedProvince) return [212, 175, 55, 190];
        if (d.archipelago) return [212, 175, 55, 160];
        return [15, 24, 34, 110];
      },
      lineWidthUnits: 'pixels',
      getLineWidth: (d) => {
        if (d.h3 === selectedH3) return 2.5;
        if (d.h3 === hoveredH3) return 2;
        if (selectedProvince && d.province === selectedProvince) return 1.2;
        return 0.7;
      },
      onHover: (info: PickingInfo<HexTile>) => {
        if (info.object) {
          setHovered({ tile: info.object, x: info.x, y: info.y });
        } else {
          setHovered(null);
        }
      },
      onClick: (info: PickingInfo<HexTile>) => {
        if (info.object) {
          onSelectTile(info.object);
        }
      },
      updateTriggers: {
        getFillColor: [
          activeLayer,
          selectedH3,
          selectedProvince,
          scoreRange?.[0] ?? -1,
          scoreRange?.[1] ?? -1,
        ],
        getElevation: [activeLayer],
        getLineColor: [selectedH3, hoveredH3, selectedProvince],
        getLineWidth: [selectedH3, hoveredH3, selectedProvince],
      },
      transitions: {
        getElevation: 350,
        getFillColor: 260,
      },
    });

    const infraLayer = showInfra
      ? new ScatterplotLayer<InfraDot>({
          id: 'vn-infra-pins',
          data: infraDots,
          pickable: false,
          getPosition: (d) => d.position,
          getRadius: 2400,
          radiusMinPixels: 2.2,
          radiusMaxPixels: 5.5,
          getFillColor: [246, 227, 161, 200],
          getLineColor: [11, 17, 22, 220],
          stroked: true,
          lineWidthMinPixels: 1,
        })
      : null;

    const sovereigntyLayer = new TextLayer<SovereigntyLabel>({
      id: 'vn-sovereignty-labels',
      data: SOVEREIGNTY_LABELS,
      pickable: false,
      getPosition: (d) => d.position,
      getText: (d) => d.text,
      getSize: (d) => d.size,
      getColor: (d) => d.color,
      fontFamily: '"Be Vietnam Pro", system-ui, sans-serif',
      fontWeight: 700,
      characterSet: 'auto',
      outlineWidth: 4,
      outlineColor: [11, 17, 22, 235],
      getTextAnchor: 'middle',
      getAlignmentBaseline: 'center',
      lineHeight: 1.25,
    });

    return [hexLayer, infraLayer, sovereigntyLayer].filter(Boolean);
  }, [
    tiles,
    infraDots,
    activeLayer,
    hexOpacity,
    is3D,
    showInfra,
    selectedTile,
    selectedProvince,
    scoreRange,
    hovered?.tile.h3,
    onSelectTile,
  ]);

  const projectedBanners = useMemo(() => {
    if (!showBanners || size.width <= 0 || size.height <= 0) return [];
    const viewport = new WebMercatorViewport({
      width: size.width,
      height: size.height,
      longitude: viewState.longitude,
      latitude: viewState.latitude,
      zoom: viewState.zoom,
      pitch: viewState.pitch,
      bearing: viewState.bearing,
    });

    return MAJOR_CITIES.filter((c) => viewState.zoom >= c.minZoom)
      .map((city) => {
        const [x, y] = viewport.project(city.position);
        const summary = provinceMap[city.province];
        const score = summary
          ? activeLayer === 'overview'
            ? Math.round(
                (summary.avgYields.pop +
                  summary.avgYields.prod +
                  summary.avgYields.food +
                  summary.avgYields.energy +
                  summary.avgYields.trade) /
                  5,
              )
            : Math.round(summary.avgYields[activeLayer])
          : null;
        return { ...city, x, y, score };
      })
      .filter(
        (b) =>
          Number.isFinite(b.x) &&
          Number.isFinite(b.y) &&
          b.x > 60 &&
          b.x < size.width - 60 &&
          b.y > 70 &&
          b.y < size.height - 90,
      );
  }, [
    showBanners,
    size.width,
    size.height,
    viewState.longitude,
    viewState.latitude,
    viewState.zoom,
    viewState.pitch,
    viewState.bearing,
    provinceMap,
    activeLayer,
  ]);

  const layerAccent = LAYER_META[activeLayer].accent;

  return (
    <div ref={containerRef} className="relative w-full h-full bg-[#0b1116] overflow-hidden">
      <div
        ref={mapContainerRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        className="pointer-events-none"
      />

      <DeckGL
        viewState={viewState}
        onViewStateChange={({ viewState: next }) => {
          onViewStateChange(next as unknown as MapViewState);
        }}
        controller={{ dragRotate: is3D, touchRotate: is3D }}
        layers={layers}
        getCursor={({ isHovering }) => (isHovering ? 'pointer' : 'grab')}
        style={{ position: 'absolute', inset: '0' }}
      />

      {/* Civ-style City Banners */}
      {showBanners && (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          {projectedBanners.map((city) => {
            const isActive = selectedProvince === city.province;
            return (
              <button
                key={city.name}
                type="button"
                onClick={() => onSelectProvince(city.province)}
                style={{
                  transform: `translate(${Math.round(city.x)}px, ${Math.round(city.y)}px) translate(-50%, -100%)`,
                }}
                className={`pointer-events-auto absolute top-0 left-0 inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium shadow-lg transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#222f3b]/95 border-[#f6e3a1] text-[#f6e3a1]'
                    : 'bg-[#141d24]/90 border-[#d4af37]/60 text-slate-100 hover:border-[#f6e3a1]'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-[#d4af37] shrink-0" />
                <span className="whitespace-nowrap">{city.name}</span>
                {city.score !== null && (
                  <span
                    className="rounded px-1 py-0.2 text-[10px] font-semibold tabular-nums bg-[#0b1116]/80"
                    style={{ color: layerAccent }}
                  >
                    {city.score}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Hover Tooltip */}
      {hovered && (
        <div
          style={{
            left: Math.min(size.width - 250, Math.max(12, hovered.x + 14)),
            top: Math.min(size.height - 150, Math.max(64, hovered.y + 14)),
          }}
          className="pointer-events-none fixed z-30 w-56 rounded-lg border border-[#d4af37]/50 bg-[#141d24]/95 px-3 py-2 shadow-xl backdrop-blur-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-xs text-[#f6e3a1] truncate">
              {hovered.tile.archipelago ?? hovered.tile.province}
            </span>
            <span
              className="text-xs font-bold tabular-nums shrink-0"
              style={{ color: layerAccent }}
            >
              {getTileScore(hovered.tile, activeLayer)}/100
            </span>
          </div>
          <p className="text-[11px] text-slate-400 truncate">{hovered.tile.region}</p>
          <p className="text-[11px] text-slate-300 mt-1">
            {TERRAIN_LABELS_VI[hovered.tile.terrain] ?? hovered.tile.terrain} · {hovered.tile.elev} m
          </p>
          {hovered.tile.features.length > 0 && (
            <p className="text-[10px] text-[#d4af37] mt-1 truncate">
              {hovered.tile.features.slice(0, 2).join(' · ')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

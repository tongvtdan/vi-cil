import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { Anchor, Building2, Crown, Landmark, Ship, Wheat } from 'lucide-react';
import maplibregl from 'maplibre-gl';
import DeckGL from '@deck.gl/react';
import { WebMercatorViewport, type PickingInfo } from '@deck.gl/core';
import { GeoJsonLayer, IconLayer, PathLayer, ScatterplotLayer, TextLayer, ArcLayer } from '@deck.gl/layers';
import { H3HexagonLayer } from '@deck.gl/geo-layers';
import { cellToParent, gridDisk } from 'h3-js';
import type {
  AdminMode,
  BasemapStyle,
  FlightRouteLeg,
  FlightRoutePlan,
  HexTile,
  HistoricalEra,
  HistoricalSite,
  InfraPathsData,
  ProvinceBorderProperties,
  ProvinceBordersGeoJson,
  ProvinceSummary,
  YieldLayerKey,
} from '../types/hex';
import { HISTORICAL_SITES } from '../data/historySites';
import { formatFlightDurationVi } from '../data/airports';
import { mapProvinceTo2025 } from '../data/admin2025';
import {
  CIV_SPRITES,
  classifyFeatureSprite,
  getHistoricalSprite,
  type CivSpriteId,
} from '../utils/civSprites';
import {
  BASEMAP_OPTIONS,
  LAYER_META,
  MAJOR_CITIES,
  SOVEREIGNTY_LABELS,
  TERRAIN_LABELS_VI,
  VIETNAM_HIGHWAYS,
  VIETNAM_RAILWAYS,
  VIETNAM_REGIONS,
  VIETNAM_REGIONS_34,
  VIETNAM_WONDERS,
  getHexFillColor,
  getTileScore,
  type MapViewState,
  type RegionLabel,
  type SovereigntyLabel,
  type WonderLandmark,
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
          'raster-opacity': 0.28,
          'raster-brightness-max': 0.55,
          'raster-contrast': 0.25,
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

interface TerrainSpriteDatum {
  position: [number, number];
  sprite: CivSpriteId;
  size: number;
}

interface ResourceBadgeDatum {
  position: [number, number];
  sprite: CivSpriteId;
  name: string;
  parent5: string;
}

interface BathymetryHex {
  h3: string;
  ring: 1 | 2;
}

interface FlightRingDatum {
  position: [number, number];
  fillColor: [number, number, number, number];
  lineColor: [number, number, number, number];
  radius: number;
}

interface FlightIconDatum {
  position: [number, number];
  size: number;
}

interface FlightLabelDatum {
  position: [number, number];
  text: string;
  color: [number, number, number, number];
  borderColor: [number, number, number, number];
  backgroundColor: [number, number, number, number];
  pixelOffset: [number, number];
}

function getCityCrest(province: string): ComponentType<{ className?: string }> {
  if (province === 'Hà Nội') return Crown;
  if (province === 'TP. Hồ Chí Minh') return Building2;
  if (province === 'Hải Phòng' || province === 'Đà Nẵng' || province === 'Khánh Hòa') return Anchor;
  if (province === 'Cần Thơ') return Wheat;
  if (province === 'Thừa Thiên Huế' || province === 'TP. Huế' || province === 'Quảng Ninh') return Landmark;
  return Ship;
}

function tileHashUnit(h3: string): number {
  let h = 5381;
  for (let i = 0; i < h3.length; i++) {
    h = (h * 33) ^ h3.charCodeAt(i);
  }
  return (h >>> 0) / 4294967295;
}

interface MapCanvasProps {
  tiles: HexTile[];
  tileCoords: Map<string, [number, number]>;
  provinceMap: Record<string, ProvinceSummary>;
  provinceBorders: ProvinceBordersGeoJson | null;
  infraPaths: InfraPathsData | null;
  viewState: MapViewState;
  onViewStateChange: (next: MapViewState) => void;
  activeLayer: YieldLayerKey;
  adminMode: AdminMode;
  basemap: BasemapStyle;
  hexOpacity: number;
  is3D: boolean;
  showBanners: boolean;
  showInfra: boolean;
  showHistory: boolean;
  historyEra: HistoricalEra;
  selectedTile: HexTile | null;
  selectedProvince: string | null;
  selectedSiteId: string | null;
  homeProvince: string | null;
  scoreRange: [number, number] | null;
  flightPlan: FlightRoutePlan | null;
  onSelectTile: (tile: HexTile) => void;
  onSelectProvince: (province: string) => void;
  onSelectSite: (site: HistoricalSite) => void;
}

export function MapCanvas({
  tiles,
  tileCoords,
  provinceMap,
  provinceBorders,
  infraPaths,
  viewState,
  onViewStateChange,
  activeLayer,
  adminMode,
  basemap,
  hexOpacity,
  is3D,
  showBanners,
  showInfra,
  showHistory,
  historyEra,
  selectedTile,
  selectedProvince,
  selectedSiteId,
  homeProvince,
  scoreRange,
  flightPlan,
  onSelectTile,
  onSelectProvince,
  onSelectSite,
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
  const [hoveredSite, setHoveredSite] = useState<{
    site: HistoricalSite;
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

  useEffect(() => {
    if (!showHistory) {
      setHoveredSite(null);
    }
  }, [showHistory]);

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

  const coastalRings = useMemo<BathymetryHex[]>(() => {
    if (tiles.length === 0) return [];
    const landSet = new Set(tiles.map((t) => t.h3));
    const ring1Set = new Set<string>();
    for (const tile of tiles) {
      const neighbors = gridDisk(tile.h3, 1);
      for (const n of neighbors) {
        if (!landSet.has(n)) ring1Set.add(n);
      }
    }
    const ring2Set = new Set<string>();
    for (const cell of ring1Set) {
      const neighbors = gridDisk(cell, 1);
      for (const n of neighbors) {
        if (!landSet.has(n) && !ring1Set.has(n)) ring2Set.add(n);
      }
    }
    const out: BathymetryHex[] = [];
    for (const h3 of ring2Set) out.push({ h3, ring: 2 });
    for (const h3 of ring1Set) out.push({ h3, ring: 1 });
    return out;
  }, [tiles]);

  const terrainSprites = useMemo<TerrainSpriteDatum[]>(() => {
    const out: TerrainSpriteDatum[] = [];
    for (const tile of tiles) {
      const coord = tileCoords.get(tile.h3);
      if (!coord) continue;
      const r = tileHashUnit(tile.h3);
      let sprite: CivSpriteId | null = null;
      let size = 6800;

      if (tile.terrain === 'urban' || tile.yields.pop >= 84) {
        sprite = tile.yields.pop >= 82 ? 'city_mega' : 'city_town';
        size = tile.yields.pop >= 82 ? 8400 : 7500;
      } else if (tile.terrain === 'mountain' || tile.elev >= 650) {
        if (tile.elev >= 880 || r < 0.36) {
          sprite = 'mountain';
          size = 7800;
        } else if (r < 0.78) {
          sprite = 'forest';
          size = 6900;
        } else {
          sprite = 'hills';
          size = 6900;
        }
      } else if (tile.terrain === 'highland') {
        if (r < 0.44) sprite = 'forest';
        else if (r < 0.74) sprite = 'hills';
        else if (r < 0.9) sprite = 'farmland';
        size = 6800;
      } else if (tile.terrain === 'delta') {
        if (tile.yields.pop >= 72) {
          sprite = 'city_town';
          size = 7100;
        } else if (r < 0.68) {
          sprite = 'farmland';
          size = 7000;
        } else if (r < 0.82) {
          sprite = 'forest';
          size = 6400;
        }
      } else {
        if (tile.yields.pop >= 74) {
          sprite = 'city_town';
          size = 7100;
        } else if (r < 0.36) {
          sprite = 'forest';
          size = 6700;
        } else if (r < 0.68) {
          sprite = 'farmland';
          size = 6800;
        } else if (r < 0.82) {
          sprite = 'hills';
          size = 6500;
        }
      }

      if (sprite) {
        out.push({
          position: [coord[1], coord[0]],
          sprite,
          size,
        });
      }
    }
    return out;
  }, [tiles, tileCoords]);

  const { fullBadges, regionalBadges, majorHubBadges } = useMemo(() => {
    const full: ResourceBadgeDatum[] = [];
    const regional: ResourceBadgeDatum[] = [];
    const majorHubs: ResourceBadgeDatum[] = [];
    const seenParents5 = new Set<string>();
    const seenParents4 = new Set<string>();
    for (const tile of tiles) {
      if (tile.features.length === 0) continue;
      const coord = tileCoords.get(tile.h3);
      if (!coord) continue;
      const sprite = classifyFeatureSprite(tile.features[0]);
      if (!sprite) continue;
      const parent5 = cellToParent(tile.h3, 5);
      const item: ResourceBadgeDatum = {
        position: [coord[1], coord[0]],
        sprite,
        name: tile.features[0],
        parent5,
      };
      full.push(item);
      const dedupeKey5 = `${parent5}::${sprite}`;
      if (!seenParents5.has(dedupeKey5)) {
        seenParents5.add(dedupeKey5);
        regional.push(item);
      }
      if (sprite === 'res_airport' || sprite === 'res_port') {
        const parent4 = cellToParent(tile.h3, 4);
        const dedupeKey4 = `${parent4}::${sprite}`;
        if (!seenParents4.has(dedupeKey4)) {
          seenParents4.add(dedupeKey4);
          majorHubs.push(item);
        }
      }
    }
    return { fullBadges: full, regionalBadges: regional, majorHubBadges: majorHubs };
  }, [tiles, tileCoords]);

  const zoomTier =
    viewState.zoom >= 7.2 ? 3 : viewState.zoom >= 6.4 ? 2 : viewState.zoom >= 5.6 ? 1 : 0;

  const coastalLayer = useMemo(
    () =>
      basemap === 'dark'
        ? new H3HexagonLayer<BathymetryHex>({
            id: 'vn-coastal-bathymetry',
            data: coastalRings,
            pickable: false,
            filled: true,
            stroked: true,
            extruded: false,
            getHexagon: (d) => d.h3,
            getFillColor: (d) => (d.ring === 1 ? [44, 114, 156, 232] : [26, 74, 112, 196]),
            getLineColor: (d) => (d.ring === 1 ? [84, 162, 206, 95] : [38, 96, 140, 65]),
            lineWidthUnits: 'pixels',
            getLineWidth: 1,
          })
        : null,
    [basemap, coastalRings],
  );

  const hexLayer = useMemo(() => {
    const selectedH3 = selectedTile?.h3 ?? null;
    const hoveredH3 = hovered?.tile.h3 ?? null;

    return new H3HexagonLayer<HexTile>({
      id: 'vn-h3-hex-grid',
      data: tiles,
      visible: hexOpacity > 0,
      opacity: hexOpacity,
      pickable: hexOpacity > 0,
      autoHighlight: true,
      highlightColor: [255, 244, 194, 55],
      filled: true,
      stroked: true,
      extruded: is3D,
      elevationScale: is3D ? 420 : 0,
      getHexagon: (d) => d.h3,
      getFillColor: (d) =>
        getHexFillColor(d, activeLayer, d.h3 === selectedH3, selectedProvince, scoreRange),
      getElevation: (d) =>
        activeLayer === 'elevation'
          ? Math.min(100, Math.round((d.elev / 1800) * 100))
          : getTileScore(d, activeLayer),
      getLineColor: (d) => {
        if (d.h3 === selectedH3) return [246, 212, 102, 255];
        if (d.h3 === hoveredH3) return [255, 250, 224, 255];
        if (selectedProvince && d.province === selectedProvince) return [244, 208, 102, 220];
        if (scoreRange) {
          const score = getTileScore(d, activeLayer);
          if (score >= scoreRange[0] && score <= scoreRange[1]) {
            return [246, 227, 161, 140];
          }
        }
        if (d.archipelago) return [246, 227, 161, 185];
        return activeLayer === 'overview' ? [24, 40, 28, 72] : [18, 28, 38, 105];
      },
      lineWidthUnits: 'pixels',
      getLineWidth: (d) => {
        if (d.h3 === selectedH3) return 3;
        if (d.h3 === hoveredH3) return 2.2;
        if (selectedProvince && d.province === selectedProvince) return 1.4;
        return 0.8;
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
        getLineColor: [
          selectedH3,
          hoveredH3,
          selectedProvince,
          activeLayer,
          scoreRange?.[0] ?? -1,
          scoreRange?.[1] ?? -1,
        ],
        getLineWidth: [selectedH3, hoveredH3, selectedProvince],
      },
      transitions: {
        getElevation: 350,
        getFillColor: 260,
      },
    });
  }, [
    tiles,
    activeLayer,
    hexOpacity,
    is3D,
    selectedTile,
    selectedProvince,
    scoreRange,
    hovered?.tile.h3,
    onSelectTile,
  ]);

  const terrainAndInfraLayers = useMemo(() => {
    const terrainSpriteLayer =
      hexOpacity > 0 && !is3D
        ? new IconLayer<TerrainSpriteDatum>({
            id: 'vn-terrain-sprites',
            data: terrainSprites,
            pickable: false,
            opacity: activeLayer === 'overview' ? Math.min(1, hexOpacity) : Math.min(0.45, hexOpacity),
            getPosition: (d) => d.position,
            getIcon: (d) => CIV_SPRITES[d.sprite],
            sizeUnits: 'meters',
            getSize: (d) => d.size,
            sizeMinPixels: 8,
            sizeMaxPixels: 54,
            alphaCutoff: 0.05,
          })
        : null;

    const activeHighways = infraPaths?.highways ?? VIETNAM_HIGHWAYS;
    const activeRailways = infraPaths?.railways ?? VIETNAM_RAILWAYS;

    const highwayOutlineLayer = showInfra
      ? new PathLayer<[number, number][]>({
          id: 'vn-highways-outline',
          data: activeHighways,
          pickable: false,
          getPath: (d) => d,
          getColor: [74, 52, 32, 215],
          widthUnits: 'pixels',
          getWidth: zoomTier >= 2 ? 4.8 : 2.6,
          capRounded: true,
          jointRounded: true,
        })
      : null;

    const highwayCoreLayer = showInfra
      ? new PathLayer<[number, number][]>({
          id: 'vn-highways-core',
          data: activeHighways,
          pickable: false,
          getPath: (d) => d,
          getColor: [236, 218, 172, 240],
          widthUnits: 'pixels',
          getWidth: zoomTier >= 2 ? 2.5 : 1.3,
          capRounded: true,
          jointRounded: true,
        })
      : null;

    const railwayLayer = showInfra
      ? new PathLayer<[number, number][]>({
          id: 'vn-railways',
          data: activeRailways,
          pickable: false,
          getPath: (d) => d,
          getColor: [62, 42, 30, 225],
          widthUnits: 'pixels',
          getWidth: zoomTier >= 2 ? 2.0 : 1.0,
          capRounded: true,
        })
      : null;

    const activeBadges =
      zoomTier >= 3 ? fullBadges : zoomTier >= 2 ? regionalBadges : majorHubBadges;
    const resourceBadgeLayer = showInfra
      ? new IconLayer<ResourceBadgeDatum>({
          id: 'vn-resource-badges',
          data: activeBadges,
          pickable: false,
          getPosition: (d) => d.position,
          getIcon: (d) => CIV_SPRITES[d.sprite],
          sizeUnits: 'pixels',
          getSize: zoomTier >= 3 ? 21 : zoomTier >= 2 ? 17 : 13,
          sizeMinPixels: 12,
          sizeMaxPixels: 23,
          alphaCutoff: 0.05,
        })
      : null;

    return [
      terrainSpriteLayer,
      highwayOutlineLayer,
      highwayCoreLayer,
      railwayLayer,
      resourceBadgeLayer,
    ].filter(Boolean);
  }, [
    terrainSprites,
    infraPaths,
    fullBadges,
    regionalBadges,
    majorHubBadges,
    activeLayer,
    hexOpacity,
    is3D,
    showInfra,
    zoomTier,
  ]);

  const labelLayers = useMemo(() => {
    const minZoomForTier = zoomTier >= 2 ? 6.4 : zoomTier >= 1 ? 5.6 : 5.1;
    const visibleWonders = VIETNAM_WONDERS.filter((w) => minZoomForTier >= w.minZoom);

    const wonderIconLayer = new IconLayer<WonderLandmark>({
      id: 'vn-wonder-icons',
      data: visibleWonders,
      pickable: false,
      getPosition: (d) => d.position,
      getIcon: (d) => CIV_SPRITES[d.sprite],
      sizeUnits: 'pixels',
      getSize: zoomTier >= 2 ? 40 : 30,
      alphaCutoff: 0.05,
    });

    const wonderLabelLayer = new TextLayer<WonderLandmark>({
      id: 'vn-wonder-labels',
      data: visibleWonders,
      pickable: false,
      getPosition: (d) => d.position,
      getText: (d) => d.name,
      getSize: 11,
      getColor: [246, 227, 161, 255],
      getPixelOffset: [0, 12],
      fontFamily: '"Be Vietnam Pro", system-ui, sans-serif',
      fontWeight: 600,
      characterSet: 'auto',
      background: true,
      getBackgroundColor: [18, 26, 36, 232],
      getBorderColor: [212, 175, 55, 190],
      getBorderWidth: 1,
      backgroundPadding: [6, 3],
      getTextAnchor: 'middle',
      getAlignmentBaseline: 'top',
    });

    const regionLabelLayer =
      zoomTier < 3
        ? new TextLayer<RegionLabel>({
            id: 'vn-region-labels',
            data: adminMode === '34' ? VIETNAM_REGIONS_34 : VIETNAM_REGIONS,
            pickable: false,
            getPosition: (d) => d.position,
            getText: (d) => d.text,
            getAngle: (d) => d.angle,
            getSize: zoomTier >= 1 ? 14 : 12,
            getColor: [246, 234, 198, 210],
            fontFamily: '"Cinzel", "Be Vietnam Pro", serif',
            fontWeight: 700,
            characterSet: 'auto',
            outlineWidth: 4,
            outlineColor: [14, 24, 34, 220],
            getTextAnchor: 'middle',
            getAlignmentBaseline: 'center',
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

    return [wonderIconLayer, wonderLabelLayer, regionLabelLayer, sovereigntyLayer].filter(Boolean);
  }, [zoomTier, adminMode]);

  const provinceBordersLayer = useMemo(() => {
    if (!provinceBorders || hexOpacity <= 0) return null;
    const hoveredProv = hovered?.tile.province ?? null;
    return new GeoJsonLayer<ProvinceBorderProperties>({
      id: 'vn-province-borders',
      data: provinceBorders as unknown as NonNullable<
        ConstructorParameters<typeof GeoJsonLayer<ProvinceBorderProperties>>[0]['data']
      >,
      pickable: false,
      filled: false,
      stroked: true,
      lineWidthUnits: 'pixels',
      getLineColor: (f) => {
        const prov = f.properties?.province;
        if (selectedProvince && prov === selectedProvince) return [246, 227, 161, 240];
        if (homeProvince && prov === homeProvince) return [52, 211, 153, 215];
        if (hoveredProv && prov === hoveredProv) return [255, 250, 224, 150];
        return [212, 175, 55, 42];
      },
      getLineWidth: (f) => {
        const prov = f.properties?.province;
        if (selectedProvince && prov === selectedProvince) return 2.4;
        if (homeProvince && prov === homeProvince) return 2.0;
        if (hoveredProv && prov === hoveredProv) return 1.5;
        return 0.7;
      },
      updateTriggers: {
        getLineColor: [selectedProvince, homeProvince, hoveredProv],
        getLineWidth: [selectedProvince, homeProvince, hoveredProv],
      },
    });
  }, [provinceBorders, hexOpacity, selectedProvince, homeProvince, hovered?.tile.province]);

  const showHistoryLabels = viewState.zoom >= 5.3;
  const largeHistoryIcons = viewState.zoom >= 6.4;

  const historyLayers = useMemo(() => {
    if (!showHistory) return [];
    const filteredSites =
      historyEra === 'all'
        ? HISTORICAL_SITES
        : HISTORICAL_SITES.filter((s) => s.era === historyEra);

    const visibleLabels = filteredSites.filter(
      (s) => showHistoryLabels || s.id === selectedSiteId,
    );

    const iconLayer = new IconLayer<HistoricalSite>({
      id: 'vn-history-icons',
      data: filteredSites,
      pickable: true,
      autoHighlight: true,
      highlightColor: [246, 227, 161, 90],
      getPosition: (d) => d.position,
      getIcon: (d) => CIV_SPRITES[getHistoricalSprite(d.category)],
      sizeUnits: 'pixels',
      getSize: (d) => (d.id === selectedSiteId ? 34 : largeHistoryIcons ? 28 : 23),
      alphaCutoff: 0.05,
      onHover: (info: PickingInfo<HistoricalSite>) => {
        if (info.object) {
          setHoveredSite({ site: info.object, x: info.x, y: info.y });
        } else {
          setHoveredSite(null);
        }
      },
      onClick: (info: PickingInfo<HistoricalSite>) => {
        if (info.object) {
          onSelectSite(info.object);
          return true;
        }
        return false;
      },
      updateTriggers: {
        getSize: [selectedSiteId, largeHistoryIcons],
      },
    });

    const labelLayer = new TextLayer<HistoricalSite>({
      id: 'vn-history-labels',
      data: visibleLabels,
      pickable: false,
      getPosition: (d) => d.position,
      getText: (d) => d.name,
      getSize: 10.5,
      getColor: (d) => (d.id === selectedSiteId ? [255, 248, 220, 255] : [253, 230, 138, 245]),
      getPixelOffset: [0, 16],
      fontFamily: '"Be Vietnam Pro", system-ui, sans-serif',
      fontWeight: 600,
      characterSet: 'auto',
      background: true,
      getBackgroundColor: (d) =>
        d.id === selectedSiteId ? [66, 46, 16, 240] : [16, 23, 32, 228],
      getBorderColor: (d) =>
        d.id === selectedSiteId ? [246, 227, 161, 245] : [212, 175, 55, 165],
      getBorderWidth: 1,
      backgroundPadding: [5, 2],
      getTextAnchor: 'middle',
      getAlignmentBaseline: 'top',
      updateTriggers: {
        getColor: [selectedSiteId],
        getBackgroundColor: [selectedSiteId],
        getBorderColor: [selectedSiteId],
      },
    });

    return [iconLayer, labelLayer];
  }, [showHistory, historyEra, selectedSiteId, showHistoryLabels, largeHistoryIcons, onSelectSite]);

  const flightLayers = useMemo(() => {
    if (!flightPlan) return [];

    const { origin, destination, primaryRoute, alternativeRoutes } = flightPlan;
    const altArcsLayer = new ArcLayer<FlightRouteLeg>({
      id: 'vn-flight-arcs-alt',
      data: alternativeRoutes,
      pickable: false,
      getSourcePosition: (d) => [d.origin.lng, d.origin.lat],
      getTargetPosition: (d) => [d.destination.lng, d.destination.lat],
      getSourceColor: [56, 189, 248, 95],
      getTargetColor: [212, 175, 55, 120],
      getWidth: 2,
      widthUnits: 'pixels',
      greatCircle: true,
      getHeight: 0.28,
      getTilt: (_d, { index }) => (index % 2 === 0 ? -16 : 22),
    });

    const primaryArcLayer = new ArcLayer<FlightRouteLeg>({
      id: 'vn-flight-arc-primary',
      data: [primaryRoute],
      pickable: false,
      getSourcePosition: (d) => [d.origin.lng, d.origin.lat],
      getTargetPosition: (d) => [d.destination.lng, d.destination.lat],
      getSourceColor: [56, 189, 248, 255],
      getTargetColor: [246, 227, 161, 255],
      getWidth: 4.5,
      widthUnits: 'pixels',
      greatCircle: true,
      getHeight: 0.36,
      getTilt: 14,
    });

    const lastMileLayer =
      flightPlan.lastMileKm >= 10
        ? new PathLayer<[number, number][]>({
            id: 'vn-flight-last-mile',
            data: [
              [
                [destination.lng, destination.lat],
                [flightPlan.targetLng, flightPlan.targetLat],
              ],
            ],
            pickable: false,
            getPath: (d) => d,
            getColor: [251, 191, 36, 235],
            widthUnits: 'pixels',
            getWidth: 3,
            capRounded: true,
          })
        : null;

    const ringData: FlightRingDatum[] = [
      {
        position: [origin.lng, origin.lat],
        fillColor: [56, 189, 248, 70],
        lineColor: [56, 189, 248, 255],
        radius: 18,
      },
      {
        position: [destination.lng, destination.lat],
        fillColor: [212, 175, 55, 85],
        lineColor: [246, 227, 161, 255],
        radius: 22,
      },
      ...(flightPlan.lastMileKm >= 10
        ? [
            {
              position: [flightPlan.targetLng, flightPlan.targetLat] as [number, number],
              fillColor: [16, 185, 129, 210] as [number, number, number, number],
              lineColor: [255, 255, 255, 235] as [number, number, number, number],
              radius: 8,
            },
          ]
        : []),
    ];

    const ringsLayer = new ScatterplotLayer<FlightRingDatum>({
      id: 'vn-flight-rings',
      data: ringData,
      pickable: false,
      filled: true,
      stroked: true,
      radiusUnits: 'pixels',
      lineWidthUnits: 'pixels',
      getPosition: (d) => d.position,
      getFillColor: (d) => d.fillColor,
      getLineColor: (d) => d.lineColor,
      getRadius: (d) => d.radius,
      getLineWidth: 2,
    });

    const iconData: FlightIconDatum[] = [
      { position: [origin.lng, origin.lat], size: 30 },
      { position: [destination.lng, destination.lat], size: 34 },
      ...alternativeRoutes.map((leg) => ({
        position: [leg.origin.lng, leg.origin.lat] as [number, number],
        size: 22,
      })),
    ];

    const iconsLayer = new IconLayer<FlightIconDatum>({
      id: 'vn-flight-airport-icons',
      data: iconData,
      pickable: false,
      getPosition: (d) => d.position,
      getIcon: () => CIV_SPRITES.res_airport,
      sizeUnits: 'pixels',
      getSize: (d) => d.size,
      alphaCutoff: 0.05,
    });

    const dx = destination.lng - origin.lng;
    const dy = destination.lat - origin.lat;
    const len = Math.hypot(dx, dy) || 1;
    const midLng = (origin.lng + destination.lng) / 2 - (dy / len) * 0.25;
    const midLat = (origin.lat + destination.lat) / 2 + (dx / len) * 0.25;

    const labelData: FlightLabelDatum[] = [
      {
        position: [origin.lng, origin.lat],
        text: `✈ ${origin.iata} · ${origin.shortName}`,
        color: [224, 242, 254, 255],
        borderColor: [56, 189, 248, 220],
        backgroundColor: [12, 22, 34, 236],
        pixelOffset: [0, -24],
      },
      {
        position: [destination.lng, destination.lat],
        text: `✈ ${destination.iata} · Sân bay gần nhất`,
        color: [255, 248, 220, 255],
        borderColor: [246, 227, 161, 255],
        backgroundColor: [24, 20, 12, 240],
        pixelOffset: [0, 22],
      },
      {
        position: [midLng, midLat],
        text: `${primaryRoute.distanceKm.toLocaleString('vi-VN')} km · ~${formatFlightDurationVi(
          primaryRoute.estimatedMinutes,
        )} · ${primaryRoute.bearingVi}`,
        color: [246, 227, 161, 255],
        borderColor: [212, 175, 55, 220],
        backgroundColor: [16, 23, 32, 238],
        pixelOffset: [0, 0],
      },
      ...(flightPlan.lastMileKm >= 25
        ? [
            {
              position: [
                (destination.lng + flightPlan.targetLng) / 2,
                (destination.lat + flightPlan.targetLat) / 2,
              ] as [number, number],
              text: `Đường bộ ~${flightPlan.lastMileKm} km`,
              color: [253, 230, 138, 255] as [number, number, number, number],
              borderColor: [251, 191, 36, 210] as [number, number, number, number],
              backgroundColor: [18, 24, 32, 232] as [number, number, number, number],
              pixelOffset: [0, -10] as [number, number],
            },
          ]
        : []),
    ];

    const labelsLayer = new TextLayer<FlightLabelDatum>({
      id: 'vn-flight-labels',
      data: labelData,
      pickable: false,
      getPosition: (d) => d.position,
      getText: (d) => d.text,
      getSize: 11,
      getColor: (d) => d.color,
      getPixelOffset: (d) => d.pixelOffset,
      fontFamily: '"Be Vietnam Pro", system-ui, sans-serif',
      fontWeight: 600,
      characterSet: 'auto',
      background: true,
      getBackgroundColor: (d) => d.backgroundColor,
      getBorderColor: (d) => d.borderColor,
      getBorderWidth: 1.2,
      backgroundPadding: [6, 3],
      getTextAnchor: 'middle',
      getAlignmentBaseline: 'center',
    });

    return [
      altArcsLayer,
      primaryArcLayer,
      lastMileLayer,
      ringsLayer,
      iconsLayer,
      labelsLayer,
    ].filter(Boolean);
  }, [flightPlan]);

  const layers = useMemo(
    () =>
      [
        coastalLayer,
        hexLayer,
        provinceBordersLayer,
        ...terrainAndInfraLayers,
        ...labelLayers,
        ...historyLayers,
        ...flightLayers,
      ].filter(Boolean),
    [
      coastalLayer,
      hexLayer,
      provinceBordersLayer,
      terrainAndInfraLayers,
      labelLayers,
      historyLayers,
      flightLayers,
    ],
  );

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
        const mappedProv = provinceMap[city.province]
          ? city.province
          : mapProvinceTo2025(city.province).province;
        const summary = provinceMap[mappedProv];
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
            : activeLayer === 'elevation'
              ? Math.round(summary.avgElev ?? 0)
              : Math.round(summary.avgYields[activeLayer])
          : null;
        return { ...city, province: mappedProv, x, y, score, yields: summary?.avgYields ?? null };
      })
      .filter(
        (b) =>
          Number.isFinite(b.x) &&
          Number.isFinite(b.y) &&
          b.x > 60 &&
          b.x < size.width - 60 &&
          b.y > 54 &&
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

      {/* Civ VI-style City Banners with Left Score Pill + Right Specialty Crest */}
      {showBanners && (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          {projectedBanners.map((city) => {
            const isActive = selectedProvince === city.province;
            const showExpanded = viewState.zoom >= 6.4 && city.yields !== null;
            const CrestIcon = getCityCrest(city.province);
            return (
              <button
                key={city.name}
                type="button"
                onClick={() => onSelectProvince(city.province)}
                style={{
                  transform: `translate(${Math.round(city.x)}px, ${Math.round(city.y)}px) translate(-50%, -100%)`,
                }}
                className="pointer-events-auto absolute top-0 left-0 flex flex-col items-center cursor-pointer group"
              >
                {showExpanded && (
                  <span className="rounded-t border border-b-0 border-[#9c8048] bg-[#1a232e]/95 px-2 py-0.5 text-[11px] font-bold tracking-[0.12em] text-[#f3dca0] shadow">
                    {city.role}
                  </span>
                )}
                <div
                  className={`flex flex-col overflow-hidden border shadow-[0_4px_14px_rgba(0,0,0,0.68)] transition-colors ${
                    showExpanded ? 'rounded-md' : 'rounded-full'
                  } ${
                    isActive
                      ? 'border-[#f6e3a1] bg-[#1e2a38]/96'
                      : 'border-[#9c8048] bg-[#151d27]/95 group-hover:border-[#f6e3a1]'
                  }`}
                >
                  <div className="flex items-center">
                    {city.score !== null && (
                      <span
                        className="flex items-center gap-0.5 px-2 py-0.5 text-[11px] font-bold text-white tabular-nums"
                        style={{ backgroundColor: city.badgeColor }}
                      >
                        <span>
                          {activeLayer === 'elevation' ? `${city.score}m` : city.score}
                        </span>
                        <span className="text-[11px] opacity-85">▲</span>
                      </span>
                    )}
                    <span className="font-display px-2 py-0.5 text-[11px] font-bold tracking-wider text-slate-100 uppercase whitespace-nowrap group-hover:text-[#f6e3a1]">
                      {city.name}
                    </span>
                    <span className="mr-1 flex h-4 w-4 items-center justify-center rounded-full border border-[#8e7645] bg-[#1c2836] text-[#f3dca0] shrink-0">
                      <CrestIcon className="h-2.5 w-2.5" />
                    </span>
                  </div>
                  {showExpanded && city.yields && (
                    <div className="flex items-center justify-center gap-2 border-t border-[#9c8048]/35 bg-[#0e151d]/95 px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                      <span className="inline-flex items-center gap-0.5 text-amber-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                        {Math.round(city.yields.pop)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-orange-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                        {Math.round(city.yields.prod)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        {Math.round(city.yields.food)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-cyan-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                        {Math.round(city.yields.energy)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-purple-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                        {Math.round(city.yields.trade)}
                      </span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Hover Tooltip */}
      {hoveredSite ? (
        <div
          style={{
            left: Math.min(size.width - 260, Math.max(12, hoveredSite.x + 14)),
            top: Math.min(size.height - 140, Math.max(64, hoveredSite.y + 14)),
          }}
          className="pointer-events-none fixed z-30 w-60 rounded-lg border border-[#f6e3a1]/70 bg-[#1a1610]/96 px-3 py-2 shadow-xl backdrop-blur-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-xs text-[#f6e3a1] truncate">
              {hoveredSite.site.name}
            </span>
            <span className="rounded bg-[#d4af37]/20 px-1.5 py-0.5 text-[11px] font-semibold text-[#f3dca0] shrink-0">
              {hoveredSite.site.yearLabel}
            </span>
          </div>
          <p className="text-[11px] text-amber-200/90 mt-0.5">
            {hoveredSite.site.archipelago ??
              (adminMode === '34'
                ? mapProvinceTo2025(hoveredSite.site.province).province
                : hoveredSite.site.province)}{' '}
            · {hoveredSite.site.curriculumTag}
          </p>
          <p className="text-[11px] text-slate-300 mt-1 line-clamp-2">
            {hoveredSite.site.summary}
          </p>
        </div>
      ) : (
        hovered && (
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
                {activeLayer === 'elevation'
                  ? `${hovered.tile.elev} m`
                  : `${getTileScore(hovered.tile, activeLayer)}/100`}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">{hovered.tile.region}</p>
            <p className="text-[11px] text-slate-300 mt-1">
              {TERRAIN_LABELS_VI[hovered.tile.terrain] ?? hovered.tile.terrain} · {hovered.tile.elev} m
            </p>
            {hovered.tile.features.length > 0 && (
              <p className="text-[11px] text-[#d4af37] mt-1 truncate">
                {hovered.tile.features.slice(0, 2).join(' · ')}
              </p>
            )}
          </div>
        )
      )}
    </div>
  );
}

import maplibregl from 'maplibre-gl';
import type { BasemapStyle } from '../types/hex';
import { BASEMAP_OPTIONS } from './mapMeta';

const BASEMAP_LAYER_IDS: Record<BasemapStyle, string> = {
  dark: 'basemap-dark',
  satellite: 'basemap-satellite',
  terrain: 'basemap-terrain',
  streets: 'basemap-streets',
};

export function createBasemapStyle(initialBasemap: BasemapStyle): maplibregl.StyleSpecification {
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

export function applyBasemapVisibility(map: maplibregl.Map, style: BasemapStyle): void {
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

export type YieldKey = 'pop' | 'prod' | 'food' | 'energy' | 'trade';

export type YieldLayerKey = 'overview' | YieldKey;

export type BasemapStyle = 'dark' | 'satellite' | 'terrain' | 'streets';

export type AppMode = 'explorer' | 'analyst';

export interface HexYields {
  pop: number;
  prod: number;
  food: number;
  energy: number;
  trade: number;
}

export interface HexTile {
  h3: string;
  province: string;
  region: string;
  terrain: string;
  elev: number;
  yields: HexYields;
  features: string[];
  archipelago?: string;
}

export interface ProvinceSummary {
  province: string;
  region: string;
  center: [number, number];
  hexCount: number;
  avgYields: HexYields;
  maxYields: HexYields;
  ranks: HexYields;
  topFeatures: string[];
}

export interface QuestDefinition {
  id: string;
  title: string;
  prompt: string;
  layer: YieldLayerKey;
  targetProvinces: string[];
  targetArchipelago?: string;
  hint: string;
  takeaway: string;
}

export interface ProvinceBorderProperties {
  province: string;
  region: string;
  is_archipelago: boolean;
  archipelago: string | null;
}

export interface ProvinceBordersFeature {
  type: 'Feature';
  properties: ProvinceBorderProperties;
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: unknown;
  };
}

export interface ProvinceBordersGeoJson {
  type: 'FeatureCollection';
  features: ProvinceBordersFeature[];
}

export interface InfraPathsData {
  highways: [number, number][][];
  railways: [number, number][][];
}

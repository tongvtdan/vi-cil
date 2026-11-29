export type YieldKey = 'pop' | 'prod' | 'food' | 'energy' | 'trade';

export type YieldLayerKey = 'overview' | 'elevation' | YieldKey;

export type AdminMode = '34' | '63';

export type BasemapStyle = 'dark' | 'satellite' | 'terrain' | 'streets';

export type AppMode = 'explorer' | 'analyst';

export type HistoricalEra = 'all' | 'ancient' | 'feudal' | 'modern';

export type HistoricalCategory = 'capital' | 'battle' | 'heritage' | 'maritime';

export type GradeBand = 'all' | 'primary' | 'middle' | 'high';

export interface HistoricalSite {
  id: string;
  name: string;
  province: string;
  archipelago?: string;
  position: [number, number];
  era: Exclude<HistoricalEra, 'all'>;
  yearLabel: string;
  category: HistoricalCategory;
  grades: Exclude<GradeBand, 'all'>[];
  curriculumTag: string;
  summary: string;
  geoConnection: string;
}

export interface StoryTourStep {
  title: string;
  subtitle: string;
  province?: string;
  archipelago?: string;
  lng: number;
  lat: number;
  zoom: number;
  layer: YieldLayerKey;
  showHistory?: boolean;
  era?: HistoricalEra;
  highlightSiteId?: string;
  narration: string;
  takeaway: string;
}

export interface StoryTour {
  id: string;
  title: string;
  shortTitle: string;
  gradeLabel: string;
  description: string;
  steps: StoryTourStep[];
}

export interface QuestQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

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
  oldProvince?: string;
  oldRegion?: string;
  terrain: string;
  elev: number;
  yields: HexYields;
  features: string[];
  archipelago?: string;
}

export interface ProvinceRealStats {
  population: number;
  popSharePct: number;
  areaKm2: number;
  areaSharePct: number;
  densityKm2: number;
  popRank: number;
  areaRank: number;
  grdpBillionUsd?: number;
  grdpSharePct?: number;
  grdpPerCapitaUsd?: number;
  grdpPerCapitaMvnd?: number;
  grdpPerCapitaRank?: number;
  hdi?: number;
  hdiRank?: number;
  urbanRatePct?: number;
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
  avgElev?: number;
  mergedFrom?: string[];
  stats?: ProvinceRealStats;
}

export interface QuestDefinition {
  id: string;
  title: string;
  prompt: string;
  layer: YieldLayerKey;
  targetProvinces: string[];
  targetArchipelago?: string;
  targetSiteId?: string;
  gradeBand: Exclude<GradeBand, 'all'>;
  curriculumTag: string;
  hint: string;
  takeaway: string;
  quiz?: QuestQuiz;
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

export interface VietnamAirport {
  iata: string;
  icao: string;
  name: string;
  shortName: string;
  province63: string;
  lat: number;
  lng: number;
  international: boolean;
  isHub?: boolean;
}

export interface FlightRouteLeg {
  origin: VietnamAirport;
  destination: VietnamAirport;
  distanceKm: number;
  estimatedMinutes: number;
  bearingDeg: number;
  bearingVi: string;
  isHomeOrigin?: boolean;
}

export interface FlightRoutePlan {
  targetKind: 'province' | 'tile' | 'site';
  targetName: string;
  targetProvince: string;
  targetLat: number;
  targetLng: number;
  archipelago?: string;
  archipelagoNote?: string;
  destination: VietnamAirport;
  lastMileKm: number;
  lastMileBearingDeg: number;
  lastMileBearingVi: string;
  origin: VietnamAirport;
  primaryRoute: FlightRouteLeg;
  alternativeRoutes: FlightRouteLeg[];
  suggestedOrigins: (VietnamAirport & { isHomeOrigin?: boolean })[];
}

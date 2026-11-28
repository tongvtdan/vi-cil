import type { MapViewState as DeckMapViewState } from '@deck.gl/core';
import type {
  AdminMode,
  AppMode,
  BasemapStyle,
  HexTile,
  ProvinceSummary,
  YieldKey,
  YieldLayerKey,
} from '../types/hex';

export type Rgba = [number, number, number, number];

export type MapViewState = DeckMapViewState;

export interface BasemapOption {
  key: BasemapStyle;
  label: string;
  shortLabel: string;
  description: string;
  bgColor: string;
  swatchStyle: string;
}

export const BASEMAP_OPTIONS: BasemapOption[] = [
  {
    key: 'dark',
    label: 'Bản đồ trò chơi',
    shortLabel: 'Trò chơi',
    description: 'Đại dương xanh thẳm, thềm lục địa & địa hình nổi 2.5D',
    bgColor: '#122b44',
    swatchStyle: 'linear-gradient(135deg, #122b44 0%, #2d729c 38%, #6d9c49 72%, #d4af37 100%)',
  },
  {
    key: 'satellite',
    label: 'Vệ tinh thật',
    shortLabel: 'Vệ tinh',
    description: 'Ảnh vệ tinh thực tế Esri World Imagery',
    bgColor: '#091624',
    swatchStyle: 'linear-gradient(135deg, #0b2438 0%, #1e4d3b 58%, #6d8f52 100%)',
  },
  {
    key: 'terrain',
    label: 'Địa hình',
    shortLabel: 'Địa hình',
    description: 'Địa hình đồi núi & đồng bằng tự nhiên',
    bgColor: '#c8dceb',
    swatchStyle: 'linear-gradient(135deg, #9ec5df 0%, #99b885 55%, #b9a47a 100%)',
  },
  {
    key: 'streets',
    label: 'Đường phố',
    shortLabel: 'Đường phố',
    description: 'Mạng lưới giao thông & sông ngòi nền sáng',
    bgColor: '#d5e6f0',
    swatchStyle: 'linear-gradient(135deg, #cfe1ee 0%, #ebe7dc 60%, #f7f4eb 100%)',
  },
];

export const HEX_OPACITY_PRESETS: { value: number; label: string }[] = [
  { value: 1, label: 'Đậm 100%' },
  { value: 0.55, label: 'Mờ 55%' },
  { value: 0, label: 'Ẩn lưới' },
];

export const INITIAL_VIEW_STATE: MapViewState = {
  longitude: 108.2,
  latitude: 15.8,
  zoom: 5.1,
  pitch: 0,
  bearing: 0,
};

export interface LayerMeta {
  key: YieldLayerKey;
  label: string;
  shortLabel: string;
  description: string;
  accent: string;
  stops: Rgba[];
}

export const YIELD_KEYS: YieldKey[] = ['pop', 'prod', 'food', 'energy', 'trade'];

export const STUDENT_YIELD_LABELS: Record<YieldKey, { label: string; shortLabel: string }> = {
  pop: { label: 'Dân cư & Đô thị', shortLabel: 'Dân cư' },
  prod: { label: 'Nhà máy & KCN', shortLabel: 'Nhà máy' },
  food: { label: 'Lúa gạo & Nông sản', shortLabel: 'Lúa gạo' },
  energy: { label: 'Điện & Năng lượng', shortLabel: 'Điện lực' },
  trade: { label: 'Cảng & Sân bay', shortLabel: 'Cảng/Bay' },
};

export function formatPopulationVi(pop: number, compact = false): string {
  if (pop >= 1_000_000) {
    const val = (pop / 1_000_000).toLocaleString('vi-VN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return compact ? `${val} tr` : `${val} triệu`;
  }
  const val = Math.round(pop / 1_000).toLocaleString('vi-VN');
  return compact ? `${val} N` : `${val} nghìn`;
}

export function formatAreaVi(areaKm2: number): string {
  return `${Math.round(areaKm2).toLocaleString('vi-VN')} km²`;
}

export function formatDensityVi(densityKm2: number): string {
  return `${Math.round(densityKm2).toLocaleString('vi-VN')} người/km²`;
}

export const LAYER_META: Record<YieldLayerKey, LayerMeta> = {
  overview: {
    key: 'overview',
    label: 'Tổng quan Đế chế',
    shortLabel: 'Tổng quan',
    description: 'Địa hình tự nhiên kết hợp mức độ phát triển tổng hợp của từng vùng lãnh thổ.',
    accent: '#d4af37',
    stops: [
      [36, 72, 62, 225],
      [60, 114, 78, 228],
      [112, 148, 86, 232],
      [212, 175, 55, 240],
    ],
  },
  elevation: {
    key: 'elevation',
    label: 'Địa hình & Độ cao Atlat',
    shortLabel: 'Độ cao',
    description:
      'Phân tầng độ cao địa hình thực tế SRTM90m: đồng bằng xanh lục (<50m), trung du, cao nguyên và núi cao (>1000m).',
    accent: '#84cc16',
    stops: [
      [34, 139, 94, 220],
      [132, 189, 86, 230],
      [230, 198, 86, 235],
      [217, 119, 54, 242],
      [153, 52, 36, 250],
    ],
  },
  pop: {
    key: 'pop',
    label: 'Dân số & Đô thị',
    shortLabel: 'Dân số',
    description: 'Mật độ dân cư, phân cấp thành phố, thị xã và các vùng đô thị trọng điểm.',
    accent: '#f59e0b',
    stops: [
      [26, 36, 52, 215],
      [94, 62, 34, 225],
      [180, 102, 30, 235],
      [245, 158, 11, 245],
      [254, 224, 130, 250],
    ],
  },
  prod: {
    key: 'prod',
    label: 'Sản xuất & Công nghiệp',
    shortLabel: 'Công nghiệp',
    description: 'Mạng lưới khu công nghiệp, khu chế xuất, cảng hàng hóa và trục cao tốc.',
    accent: '#ea580c',
    stops: [
      [28, 30, 44, 215],
      [88, 38, 32, 225],
      [168, 60, 24, 235],
      [234, 88, 12, 245],
      [253, 186, 116, 250],
    ],
  },
  food: {
    key: 'food',
    label: 'Lương thực & Nông nghiệp',
    shortLabel: 'Nông nghiệp',
    description: 'Vựa lúa đồng bằng sông Cửu Long, đồng bằng sông Hồng, cao nguyên và ngư trường.',
    accent: '#22c55e',
    stops: [
      [24, 38, 34, 215],
      [28, 78, 52, 225],
      [34, 132, 74, 235],
      [52, 196, 98, 242],
      [163, 230, 110, 250],
    ],
  },
  energy: {
    key: 'energy',
    label: 'Năng lượng & Hạ tầng',
    shortLabel: 'Năng lượng',
    description: 'Phân bố thủy điện, nhiệt điện, điện mặt trời và điện gió trên toàn quốc.',
    accent: '#06b6d4',
    stops: [
      [19, 34, 48, 215],
      [16, 78, 104, 225],
      [14, 132, 166, 235],
      [34, 202, 224, 245],
      [165, 243, 252, 250],
    ],
  },
  trade: {
    key: 'trade',
    label: 'Giao thương & Kết nối',
    shortLabel: 'Giao thương',
    description: 'Cảng biển, sân bay, cửa khẩu biên giới, đường sắt và cao tốc liên vùng.',
    accent: '#a855f7',
    stops: [
      [28, 26, 48, 215],
      [78, 42, 118, 225],
      [126, 58, 184, 235],
      [176, 92, 242, 245],
      [233, 192, 255, 250],
    ],
  },
};

export const TERRAIN_LABELS_VI: Record<string, string> = {
  urban: 'Đô thị trung tâm',
  delta: 'Đồng bằng châu thổ',
  coastal: 'Duyên hải ven biển',
  highland: 'Cao nguyên',
  mountain: 'Miền núi',
  plains: 'Trung du & Đồng bằng',
  island: 'Biển đảo',
};

const TERRAIN_BASE_COLORS: Record<string, [number, number, number]> = {
  urban: [164, 154, 132],
  delta: [142, 180, 82],
  coastal: [118, 162, 92],
  highland: [172, 158, 92],
  mountain: [112, 128, 98],
  plains: [108, 158, 78],
  island: [102, 170, 96],
};

export function stripVi(str: string): string {
  return str
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function hashH3(h3: string): number {
  let h = 2166136261;
  for (let i = 0; i < h3.length; i++) {
    h ^= h3.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

export interface SovereigntyLabel {
  text: string;
  position: [number, number];
  size: number;
  color: Rgba;
}

export const SOVEREIGNTY_LABELS: SovereigntyLabel[] = [
  {
    text: 'QUẦN ĐẢO HOÀNG SA\n(Đà Nẵng)',
    position: [112.0, 16.75],
    size: 13,
    color: [246, 227, 161, 255],
  },
  {
    text: 'QUẦN ĐẢO TRƯỜNG SA\n(Khánh Hòa)',
    position: [114.5, 10.38],
    size: 13,
    color: [246, 227, 161, 255],
  },
  {
    text: 'BIỂN ĐÔNG',
    position: [112.2, 13.4],
    size: 12,
    color: [176, 214, 242, 225],
  },
];

export interface CityBannerTarget {
  name: string;
  province: string;
  position: [number, number];
  minZoom: number;
  role: string;
  badgeColor: string;
}

export const MAJOR_CITIES: CityBannerTarget[] = [
  { name: 'Hà Nội', province: 'Hà Nội', position: [105.8342, 21.0278], minZoom: 4, role: 'THỦ ĐÔ', badgeColor: '#0e7490' },
  { name: 'TP. Hồ Chí Minh', province: 'TP. Hồ Chí Minh', position: [106.6297, 10.8231], minZoom: 4, role: 'SIÊU ĐÔ THỊ', badgeColor: '#0f766e' },
  { name: 'Đà Nẵng', province: 'Đà Nẵng', position: [108.2022, 16.0544], minZoom: 4, role: 'TRUNG TÂM MIỀN TRUNG', badgeColor: '#0284c7' },
  { name: 'Hải Phòng', province: 'Hải Phòng', position: [106.6881, 20.68], minZoom: 5.8, role: 'CẢNG BIỂN BẮC', badgeColor: '#15803d' },
  { name: 'Cần Thơ', province: 'Cần Thơ', position: [105.7469, 10.0452], minZoom: 4, role: 'VỰA LÚA NAM BỘ', badgeColor: '#16a34a' },
  { name: 'Huế', province: 'Thừa Thiên Huế', position: [107.5909, 16.4637], minZoom: 5.8, role: 'CỐ ĐÔ', badgeColor: '#7e22ce' },
  { name: 'Nha Trang', province: 'Khánh Hòa', position: [109.1967, 12.2388], minZoom: 5.8, role: 'DU LỊCH BIỂN', badgeColor: '#0369a1' },
  { name: 'Buôn Ma Thuột', province: 'Đắk Lắk', position: [108.0378, 12.6667], minZoom: 5.8, role: 'TÂY NGUYÊN', badgeColor: '#b45309' },
  { name: 'Hạ Long', province: 'Quảng Ninh', position: [107.32, 21.04], minZoom: 6.2, role: 'VỊNH DI SẢN', badgeColor: '#0f766e' },
  { name: 'Vinh', province: 'Nghệ An', position: [105.6813, 18.6796], minZoom: 6.0, role: 'BẮC TRUNG BỘ', badgeColor: '#b91c1c' },
];

export interface RegionLabel {
  text: string;
  position: [number, number];
  angle: number;
}

export const VIETNAM_REGIONS: RegionLabel[] = [
  { text: 'TÂY BẮC', position: [103.85, 21.65], angle: -18 },
  { text: 'ĐÔNG BẮC', position: [106.15, 22.15], angle: 10 },
  { text: 'ĐỒNG BẰNG SÔNG HỒNG', position: [106.1, 20.55], angle: -8 },
  { text: 'BẮC TRUNG BỘ', position: [105.65, 18.15], angle: -52 },
  { text: 'DUYÊN HẢI NAM TRUNG BỘ', position: [108.75, 13.75], angle: -65 },
  { text: 'TÂY NGUYÊN', position: [108.05, 13.45], angle: -5 },
  { text: 'ĐÔNG NAM BỘ', position: [106.95, 11.35], angle: 12 },
  { text: 'ĐỒNG BẰNG SÔNG CỬU LONG', position: [105.45, 9.75], angle: 8 },
];

export const VIETNAM_REGIONS_34: RegionLabel[] = [
  { text: 'TRUNG DU & MIỀN NÚI PHÍA BẮC', position: [104.85, 22.05], angle: -6 },
  { text: 'ĐỒNG BẰNG SÔNG HỒNG', position: [106.15, 20.55], angle: -8 },
  { text: 'BẮC TRUNG BỘ', position: [105.65, 18.15], angle: -52 },
  { text: 'NAM TRUNG BỘ & TÂY NGUYÊN', position: [108.35, 13.75], angle: -28 },
  { text: 'ĐÔNG NAM BỘ', position: [106.95, 11.35], angle: 12 },
  { text: 'ĐỒNG BẰNG SÔNG CỬU LONG', position: [105.45, 9.75], angle: 8 },
];

export interface WonderLandmark {
  name: string;
  position: [number, number];
  sprite: 'wonder_landmark' | 'wonder_lighthouse';
  minZoom: number;
}

export const VIETNAM_WONDERS: WonderLandmark[] = [
  { name: 'Tháp Rùa', position: [105.852, 21.028], sprite: 'wonder_landmark', minZoom: 5.6 },
  { name: 'Vịnh Hạ Long', position: [107.45, 20.84], sprite: 'wonder_landmark', minZoom: 5.5 },
  { name: 'Kinh thành Huế', position: [107.578, 16.469], sprite: 'wonder_landmark', minZoom: 5.6 },
  { name: 'Cầu Rồng', position: [108.227, 16.061], sprite: 'wonder_landmark', minZoom: 5.8 },
  { name: 'Landmark 81', position: [106.722, 10.795], sprite: 'wonder_landmark', minZoom: 5.6 },
  { name: 'Cột mốc Hoàng Sa', position: [112.0, 16.25], sprite: 'wonder_lighthouse', minZoom: 6.2 },
  { name: 'Hải đăng Trường Sa', position: [114.5, 9.75], sprite: 'wonder_lighthouse', minZoom: 6.2 },
];

export const VIETNAM_HIGHWAYS: [number, number][][] = [
  // Trục Bắc - Nam (QL1A / CT01)
  [
    [106.72, 21.95],
    [106.35, 21.35],
    [105.85, 21.02],
    [105.95, 20.25],
    [105.78, 19.81],
    [105.68, 18.68],
    [106.32, 17.47],
    [107.18, 16.82],
    [107.59, 16.46],
    [108.21, 16.05],
    [108.8, 15.12],
    [109.21, 13.78],
    [109.3, 13.09],
    [109.19, 12.24],
    [108.11, 10.93],
    [107.18, 10.92],
    [106.66, 10.78],
    [106.36, 10.36],
    [105.76, 10.04],
    [105.15, 9.18],
  ],
  // Hà Nội - Hải Phòng - Hạ Long
  [
    [105.85, 21.02],
    [106.32, 20.94],
    [106.69, 20.85],
    [107.04, 20.95],
    [107.96, 21.52],
  ],
  // Hà Nội - Lào Cai
  [
    [105.85, 21.02],
    [105.38, 21.32],
    [104.88, 21.71],
    [103.97, 22.49],
  ],
  // TP.HCM - Vũng Tàu
  [
    [106.66, 10.78],
    [107.09, 10.4],
  ],
  // Tây Nguyên (Buôn Ma Thuột - Pleiku - Đà Lạt - TP.HCM)
  [
    [108.0, 13.98],
    [108.04, 12.67],
    [108.44, 11.94],
    [106.66, 10.78],
  ],
];

export const VIETNAM_RAILWAYS: [number, number][][] = [
  // Đường sắt Thống Nhất Bắc - Nam
  [
    [105.85, 21.03],
    [105.92, 20.43],
    [105.77, 19.8],
    [105.68, 18.67],
    [106.59, 17.46],
    [107.58, 16.46],
    [108.21, 16.06],
    [108.78, 15.12],
    [109.16, 13.78],
    [109.18, 12.24],
    [108.1, 11.04],
    [106.82, 10.95],
    [106.68, 10.78],
  ],
  // Đường sắt Hà Nội - Hải Phòng
  [
    [105.85, 21.03],
    [106.33, 20.94],
    [106.68, 20.85],
  ],
];

export function elevationToScore(elev: number): number {
  const e = Math.max(0, elev);
  if (e <= 50) return Math.round((e / 50) * 20);
  if (e <= 200) return Math.round(20 + ((e - 50) / 150) * 20);
  if (e <= 500) return Math.round(40 + ((e - 200) / 300) * 20);
  if (e <= 1000) return Math.round(60 + ((e - 500) / 500) * 20);
  return Math.min(100, Math.round(80 + ((e - 1000) / 1500) * 20));
}

export function scoreToElevationLabel(score: number): string {
  const s = Math.max(0, Math.min(100, score));
  if (s <= 20) return `${Math.round((s / 20) * 50)}m`;
  if (s <= 40) return `${Math.round(50 + ((s - 20) / 20) * 150)}m`;
  if (s <= 60) return `${Math.round(200 + ((s - 40) / 20) * 300)}m`;
  if (s <= 80) return `${Math.round(500 + ((s - 60) / 20) * 500)}m`;
  if (s >= 100) return '1000m+';
  return `${Math.round(1000 + ((s - 80) / 20) * 1500)}m`;
}

export function getTileScore(tile: HexTile, layer: YieldLayerKey): number {
  const { pop, prod, food, energy, trade } = tile.yields;
  if (layer === 'overview') {
    return Math.round((pop + prod + food + energy + trade) / 5);
  }
  if (layer === 'elevation') {
    return elevationToScore(tile.elev);
  }
  return tile.yields[layer];
}

export function getProvinceLayerScore(summary: ProvinceSummary, layer: YieldLayerKey): number {
  const { pop, prod, food, energy, trade } = summary.avgYields;
  if (layer === 'overview') {
    return Math.round(((pop + prod + food + energy + trade) / 5) * 10) / 10;
  }
  if (layer === 'elevation') {
    return elevationToScore(summary.avgElev ?? 0);
  }
  return summary.avgYields[layer];
}

export function getLayerScoreColor(layer: YieldLayerKey, score: number): string {
  const [r, g, b] = interpolateStops(LAYER_META[layer].stops, score / 100);
  return `rgb(${r}, ${g}, ${b})`;
}

export function interpolateStops(stops: Rgba[], ratio: number): Rgba {
  const t = Math.max(0, Math.min(1, ratio));
  if (stops.length === 1) return stops[0];
  const scaled = t * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  const a = stops[idx];
  const b = stops[idx + 1];
  return [
    Math.round(a[0] + (b[0] - a[0]) * frac),
    Math.round(a[1] + (b[1] - a[1]) * frac),
    Math.round(a[2] + (b[2] - a[2]) * frac),
    Math.round(a[3] + (b[3] - a[3]) * frac),
  ];
}

export function getHexFillColor(
  tile: HexTile,
  layer: YieldLayerKey,
  isSelected: boolean,
  selectedProvince: string | null,
  scoreRange?: [number, number] | null,
): Rgba {
  let color: Rgba;
  if (layer === 'overview') {
    const base = TERRAIN_BASE_COLORS[tile.terrain] ?? [96, 146, 72];
    const score = getTileScore(tile, 'overview');
    const jitter = 0.9 + hashH3(tile.h3) * 0.2;
    const boost = (0.86 + (score / 100) * 0.24) * jitter;
    color = [
      Math.min(255, Math.round(base[0] * boost)),
      Math.min(255, Math.round(base[1] * boost)),
      Math.min(255, Math.round(base[2] * boost)),
      242,
    ];
  } else if (layer === 'elevation') {
    const score = elevationToScore(tile.elev);
    color = interpolateStops(LAYER_META.elevation.stops, score / 100);
  } else {
    const val = tile.yields[layer];
    color = interpolateStops(LAYER_META[layer].stops, val / 100);
  }

  if (isSelected) {
    return [
      Math.min(255, color[0] + 38),
      Math.min(255, color[1] + 38),
      Math.min(255, color[2] + 38),
      255,
    ];
  }

  let outOfRange = false;
  if (scoreRange) {
    const score = getTileScore(tile, layer);
    if (score < scoreRange[0] || score > scoreRange[1]) {
      outOfRange = true;
      color = [
        Math.round(color[0] * 0.42),
        Math.round(color[1] * 0.42),
        Math.round(color[2] * 0.42),
        45,
      ];
    }
  }

  if (selectedProvince && tile.province !== selectedProvince) {
    const dimmedAlpha = Math.round(color[3] * 0.42);
    return [
      color[0],
      color[1],
      color[2],
      outOfRange ? Math.min(color[3], dimmedAlpha) : dimmedAlpha,
    ];
  }

  return color;
}

export interface HashState {
  lng?: number;
  latitude?: number;
  zoom?: number;
  layer?: YieldLayerKey;
  is3D?: boolean;
  province?: string | null;
  h3?: string | null;
  basemap?: BasemapStyle;
  hexOpacity?: number;
  mode?: AppMode;
  showHistory?: boolean;
  adminMode?: AdminMode;
}

const VALID_LAYERS: YieldLayerKey[] = [
  'overview',
  'elevation',
  'pop',
  'prod',
  'food',
  'energy',
  'trade',
];
const VALID_BASEMAPS: BasemapStyle[] = ['dark', 'satellite', 'terrain', 'streets'];

export function parseHashState(): HashState {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw) return {};
  const params = new URLSearchParams(raw);
  const out: HashState = {};

  const lat = Number(params.get('lat'));
  const lng = Number(params.get('lng'));
  const z = Number(params.get('z'));
  if (Number.isFinite(lat) && lat >= 4 && lat <= 26) out.latitude = lat;
  if (Number.isFinite(lng) && lng >= 98 && lng <= 120) out.lng = lng;
  if (Number.isFinite(z) && z >= 3 && z <= 14) out.zoom = z;

  const layer = params.get('layer') as YieldLayerKey | null;
  if (layer && VALID_LAYERS.includes(layer)) out.layer = layer;

  const d3 = params.get('d3');
  if (d3 === '1' || d3 === '0') out.is3D = d3 === '1';

  const prov = params.get('prov');
  if (prov) out.province = prov;

  const h3 = params.get('h3');
  if (h3) out.h3 = h3;

  const bm = params.get('bm') as BasemapStyle | null;
  if (bm && VALID_BASEMAPS.includes(bm)) out.basemap = bm;

  const hoRaw = params.get('ho');
  if (hoRaw !== null && hoRaw !== '') {
    const hoNum = Number(hoRaw);
    if (Number.isFinite(hoNum) && hoNum >= 0 && hoNum <= 100) {
      out.hexOpacity = Math.round(hoNum) / 100;
    }
  }

  const m = params.get('m');
  if (m === 'explorer' || m === 'analyst') {
    out.mode = m;
  } else if (Array.from(params.keys()).length > 0) {
    // A link without `m` was shared before student mode became the default: keep the analyst view.
    out.mode = 'analyst';
  }

  const hist = params.get('hist');
  if (hist === '1' || hist === '0') out.showHistory = hist === '1';

  const adm = params.get('adm');
  if (adm === '34' || adm === '63') out.adminMode = adm;

  return out;
}

export function writeHashState(state: {
  latitude: number;
  longitude: number;
  zoom: number;
  layer: YieldLayerKey;
  is3D: boolean;
  province: string | null;
  h3: string | null;
  basemap: BasemapStyle;
  hexOpacity: number;
  mode: AppMode;
  showHistory: boolean;
  adminMode: AdminMode;
}): void {
  const params = new URLSearchParams();
  params.set('lat', state.latitude.toFixed(3));
  params.set('lng', state.longitude.toFixed(3));
  params.set('z', state.zoom.toFixed(2));
  params.set('layer', state.layer);
  params.set('d3', state.is3D ? '1' : '0');
  if (state.province) params.set('prov', state.province);
  if (state.h3) params.set('h3', state.h3);
  const hoPct = Math.round(state.hexOpacity * 100);
  if (state.basemap !== 'dark' || hoPct !== 100) {
    params.set('bm', state.basemap);
    params.set('ho', String(hoPct));
  }
  // Explorer (student) is the default; always write the mode so shared links are explicit.
  params.set('m', state.mode);
  if (state.showHistory) {
    params.set('hist', '1');
  }
  // Always written so shared links never depend on the recipient's saved preference.
  params.set('adm', state.adminMode);
  const nextHash = `#${params.toString()}`;
  if (window.location.hash !== nextHash) {
    window.history.replaceState(null, '', nextHash);
  }
}

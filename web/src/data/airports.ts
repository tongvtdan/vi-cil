import type { FlightRouteLeg, FlightRoutePlan, VietnamAirport } from '../types/hex';

/**
 * 22 cảng hàng không dân dụng / thương mại đang khai thác tại Việt Nam.
 * Tọa độ và mã định danh lấy trực tiếp từ dữ liệu OpenStreetMap trong pipeline/cache/osm_airports.json.
 */
export const VIETNAM_AIRPORTS: VietnamAirport[] = [
  {
    iata: 'HAN',
    icao: 'VVNB',
    name: 'Sân bay Quốc tế Nội Bài',
    shortName: 'Nội Bài',
    province63: 'Hà Nội',
    lat: 21.2193,
    lng: 105.8023,
    international: true,
    isHub: true,
  },
  {
    iata: 'SGN',
    icao: 'VVTS',
    name: 'Sân bay quốc tế Tân Sơn Nhất',
    shortName: 'Tân Sơn Nhất',
    province63: 'TP. Hồ Chí Minh',
    lat: 10.8181,
    lng: 106.6557,
    international: true,
    isHub: true,
  },
  {
    iata: 'DAD',
    icao: 'VVDN',
    name: 'Sân bay quốc tế Đà Nẵng',
    shortName: 'Đà Nẵng',
    province63: 'Đà Nẵng',
    lat: 16.0429,
    lng: 108.1984,
    international: true,
    isHub: true,
  },
  {
    iata: 'CXR',
    icao: 'VVCR',
    name: 'Sân bay quốc tế Cam Ranh',
    shortName: 'Cam Ranh',
    province63: 'Khánh Hòa',
    lat: 11.9975,
    lng: 109.2189,
    international: true,
  },
  {
    iata: 'PQC',
    icao: 'VVPQ',
    name: 'Sân bay quốc tế Phú Quốc',
    shortName: 'Phú Quốc',
    province63: 'Kiên Giang',
    lat: 10.1722,
    lng: 103.9926,
    international: true,
  },
  {
    iata: 'HPH',
    icao: 'VVCI',
    name: 'Sân bay quốc tế Cát Bi',
    shortName: 'Cát Bi',
    province63: 'Hải Phòng',
    lat: 20.8175,
    lng: 106.7227,
    international: true,
  },
  {
    iata: 'VDO',
    icao: 'VVVD',
    name: 'Sân bay quốc tế Vân Đồn',
    shortName: 'Vân Đồn',
    province63: 'Quảng Ninh',
    lat: 21.118,
    lng: 107.4145,
    international: true,
  },
  {
    iata: 'HUI',
    icao: 'VVPB',
    name: 'Sân bay quốc tế Phú Bài',
    shortName: 'Phú Bài',
    province63: 'Thừa Thiên Huế',
    lat: 16.3984,
    lng: 107.7046,
    international: true,
  },
  {
    iata: 'VCA',
    icao: 'VVCT',
    name: 'Sân bay quốc tế Cần Thơ',
    shortName: 'Cần Thơ',
    province63: 'Cần Thơ',
    lat: 10.083,
    lng: 105.7091,
    international: true,
  },
  {
    iata: 'VII',
    icao: 'VVVH',
    name: 'Sân bay quốc tế Vinh',
    shortName: 'Vinh',
    province63: 'Nghệ An',
    lat: 18.7386,
    lng: 105.6697,
    international: true,
  },
  {
    iata: 'DLI',
    icao: 'VVDL',
    name: 'Sân bay quốc tế Liên Khương',
    shortName: 'Liên Khương',
    province63: 'Lâm Đồng',
    lat: 11.7504,
    lng: 108.3582,
    international: true,
  },
  {
    iata: 'BMV',
    icao: 'VVBM',
    name: 'Sân bay Buôn Ma Thuột',
    shortName: 'Buôn Ma Thuột',
    province63: 'Đắk Lắk',
    lat: 12.6669,
    lng: 108.1191,
    international: false,
  },
  {
    iata: 'UIH',
    icao: 'VVPC',
    name: 'Sân bay Phù Cát',
    shortName: 'Phù Cát',
    province63: 'Bình Định',
    lat: 13.957,
    lng: 109.0469,
    international: false,
  },
  {
    iata: 'PXU',
    icao: 'VVPK',
    name: 'Sân bay Pleiku',
    shortName: 'Pleiku',
    province63: 'Gia Lai',
    lat: 14.0069,
    lng: 108.0143,
    international: false,
  },
  {
    iata: 'THD',
    icao: 'VVTX',
    name: 'Sân bay Thọ Xuân',
    shortName: 'Thọ Xuân',
    province63: 'Thanh Hóa',
    lat: 19.9023,
    lng: 105.4688,
    international: false,
  },
  {
    iata: 'VDH',
    icao: 'VVDH',
    name: 'Sân bay Đồng Hới',
    shortName: 'Đồng Hới',
    province63: 'Quảng Bình',
    lat: 17.5129,
    lng: 106.5969,
    international: false,
  },
  {
    iata: 'VCL',
    icao: 'VVCA',
    name: 'Sân bay Chu Lai',
    shortName: 'Chu Lai',
    province63: 'Quảng Nam',
    lat: 15.4062,
    lng: 108.7057,
    international: false,
  },
  {
    iata: 'TBB',
    icao: 'VVTH',
    name: 'Sân bay Tuy Hòa',
    shortName: 'Tuy Hòa',
    province63: 'Phú Yên',
    lat: 13.048,
    lng: 109.3354,
    international: false,
  },
  {
    iata: 'DIN',
    icao: 'VVDB',
    name: 'Sân bay Điện Biên',
    shortName: 'Điện Biên',
    province63: 'Điện Biên',
    lat: 21.3934,
    lng: 103.0025,
    international: false,
  },
  {
    iata: 'VCS',
    icao: 'VVCS',
    name: 'Sân bay Côn Đảo',
    shortName: 'Côn Đảo',
    province63: 'Bà Rịa - Vũng Tàu',
    lat: 8.7321,
    lng: 106.6327,
    international: false,
  },
  {
    iata: 'VKG',
    icao: 'VVRG',
    name: 'Sân bay Rạch Giá',
    shortName: 'Rạch Giá',
    province63: 'Kiên Giang',
    lat: 9.9582,
    lng: 105.1325,
    international: false,
  },
  {
    iata: 'CAH',
    icao: 'VVCM',
    name: 'Sân bay Cà Mau',
    shortName: 'Cà Mau',
    province63: 'Cà Mau',
    lat: 9.1769,
    lng: 105.1779,
    international: false,
  },
];

const TO_RAD = Math.PI / 180;
const TO_DEG = 180 / Math.PI;
const EARTH_RADIUS_KM = 6371;

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = (lat2 - lat1) * TO_RAD;
  const dLng = (lng2 - lng1) * TO_RAD;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * TO_RAD) * Math.cos(lat2 * TO_RAD) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function initialBearingDeg(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const phi1 = lat1 * TO_RAD;
  const phi2 = lat2 * TO_RAD;
  const dLambda = (lng2 - lng1) * TO_RAD;
  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  const deg = (Math.atan2(y, x) * TO_DEG + 360) % 360;
  return Math.round(deg) % 360;
}

const COMPASS_VI = [
  'Bắc',
  'Đông Bắc',
  'Đông',
  'Đông Nam',
  'Nam',
  'Tây Nam',
  'Tây',
  'Tây Bắc',
] as const;

export function bearingToVietnamese(deg: number): string {
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return COMPASS_VI[idx];
}

export function estimateFlightMinutes(distanceKm: number): number {
  return Math.max(35, Math.round(((distanceKm / 780) * 60 + 25) / 5) * 5);
}

export function formatFlightDurationVi(minutes: number): string {
  if (minutes < 60) return `${minutes} phút`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${h} giờ`;
  return `${h}g ${m}p`;
}

export function findNearestAirport(
  lat: number,
  lng: number,
): {
  airport: VietnamAirport;
  distanceKm: number;
  bearingDeg: number;
  bearingVi: string;
} {
  let best = VIETNAM_AIRPORTS[0];
  let bestDist = Infinity;
  for (const ap of VIETNAM_AIRPORTS) {
    const d = haversineKm(lat, lng, ap.lat, ap.lng);
    if (d < bestDist) {
      bestDist = d;
      best = ap;
    }
  }
  const bearingDeg = initialBearingDeg(best.lat, best.lng, lat, lng);
  return {
    airport: best,
    distanceKm: Math.round(bestDist),
    bearingDeg,
    bearingVi: bearingToVietnamese(bearingDeg),
  };
}

function makeFlightLeg(
  origin: VietnamAirport,
  destination: VietnamAirport,
  isHomeOrigin?: boolean,
): FlightRouteLeg {
  const distanceKm = Math.round(haversineKm(origin.lat, origin.lng, destination.lat, destination.lng));
  const bearingDeg = initialBearingDeg(origin.lat, origin.lng, destination.lat, destination.lng);
  return {
    origin,
    destination,
    distanceKm,
    estimatedMinutes: estimateFlightMinutes(distanceKm),
    bearingDeg,
    bearingVi: bearingToVietnamese(bearingDeg),
    isHomeOrigin,
  };
}

const HUB_IATAS = ['HAN', 'DAD', 'SGN'] as const;

export function buildFlightSuggestion(params: {
  targetKind: FlightRoutePlan['targetKind'];
  targetName: string;
  targetProvince: string;
  targetLat: number;
  targetLng: number;
  archipelago?: string;
  homeCenter?: [number, number] | null;
  preferredOriginIata?: string | null;
}): FlightRoutePlan {
  const {
    targetKind,
    targetName,
    targetProvince,
    targetLat,
    targetLng,
    archipelago,
    homeCenter,
    preferredOriginIata,
  } = params;

  let nearest = findNearestAirport(targetLat, targetLng);
  // Archipelagos: use the documented mainland hub so the plan matches the note below.
  const forcedIata = archipelago?.includes('Trường Sa')
    ? 'CXR'
    : archipelago?.includes('Hoàng Sa')
      ? 'DAD'
      : null;
  const forced = forcedIata ? VIETNAM_AIRPORTS.find((a) => a.iata === forcedIata) : undefined;
  if (forced) {
    const bearingDeg = initialBearingDeg(forced.lat, forced.lng, targetLat, targetLng);
    nearest = {
      airport: forced,
      distanceKm: Math.round(haversineKm(targetLat, targetLng, forced.lat, forced.lng)),
      bearingDeg,
      bearingVi: bearingToVietnamese(bearingDeg),
    };
  }
  const destination = nearest.airport;

  let archipelagoNote: string | undefined;
  if (archipelago?.includes('Trường Sa')) {
    archipelagoNote =
      'Quần đảo Trường Sa không có đường bay thương mại dân dụng trực tiếp; kết nối gần nhất từ đất liền qua Sân bay quốc tế Cam Ranh (CXR). Trên đảo Trường Sa Lớn có Sân bay Trường Sa (VVSA) phục vụ quốc phòng – dân sinh.';
  } else if (archipelago?.includes('Hoàng Sa')) {
    archipelagoNote =
      'Quần đảo Hoàng Sa thuộc TP. Đà Nẵng, không có đường bay thương mại dân dụng trực tiếp; đầu mối hàng không gần nhất trên đất liền là Sân bay quốc tế Đà Nẵng (DAD).';
  }

  const suggestedOrigins: (VietnamAirport & { isHomeOrigin?: boolean })[] = [];
  const seenIatas = new Set<string>();

  if (homeCenter) {
    const homeNearest = findNearestAirport(homeCenter[0], homeCenter[1]).airport;
    if (homeNearest.iata !== destination.iata) {
      suggestedOrigins.push({ ...homeNearest, isHomeOrigin: true });
      seenIatas.add(homeNearest.iata);
    }
  }

  for (const hubIata of HUB_IATAS) {
    if (hubIata === destination.iata || seenIatas.has(hubIata)) continue;
    const hub = VIETNAM_AIRPORTS.find((ap) => ap.iata === hubIata);
    if (hub) {
      suggestedOrigins.push({ ...hub });
      seenIatas.add(hub.iata);
    }
  }

  const preferred = preferredOriginIata
    ? VIETNAM_AIRPORTS.find(
        (ap) => ap.iata === preferredOriginIata && ap.iata !== destination.iata,
      )
    : undefined;

  const originEntry: VietnamAirport & { isHomeOrigin?: boolean } =
    (preferred
      ? suggestedOrigins.find((o) => o.iata === preferred.iata) ?? preferred
      : undefined) ?? suggestedOrigins[0];

  const primaryRoute = makeFlightLeg(originEntry, destination, originEntry.isHomeOrigin);

  const alternativeRoutes = suggestedOrigins
    .filter((o) => o.iata !== originEntry.iata)
    .map((o) => makeFlightLeg(o, destination, o.isHomeOrigin));

  return {
    targetKind,
    targetName,
    targetProvince,
    targetLat,
    targetLng,
    archipelago,
    archipelagoNote,
    destination,
    lastMileKm: nearest.distanceKm,
    lastMileBearingDeg: nearest.bearingDeg,
    lastMileBearingVi: nearest.bearingVi,
    origin: originEntry,
    primaryRoute,
    alternativeRoutes,
    suggestedOrigins,
  };
}

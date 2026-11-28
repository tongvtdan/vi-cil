import type { HistoricalCategory } from '../types/hex';

export type CivSpriteId =
  | 'mountain'
  | 'hills'
  | 'forest'
  | 'farmland'
  | 'city_mega'
  | 'city_town'
  | 'res_airport'
  | 'res_port'
  | 'res_energy'
  | 'res_industry'
  | 'res_border'
  | 'wonder_landmark'
  | 'wonder_lighthouse'
  | 'hist_capital'
  | 'hist_battle'
  | 'hist_heritage'
  | 'hist_maritime';

export interface CivSpriteSpec {
  url: string;
  width: number;
  height: number;
  anchorY: number;
}

function svgUri(body: string, w = 64, h = 64): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const CIV_SPRITES: Record<CivSpriteId, CivSpriteSpec> = {
  mountain: {
    width: 64,
    height: 64,
    anchorY: 50,
    url: svgUri(`
      <ellipse cx="32" cy="52" rx="25" ry="7" fill="rgba(10,18,14,0.34)"/>
      <!-- Left peak -->
      <polygon points="7,50 21,20 33,50" fill="#6b7668"/>
      <polygon points="21,20 33,50 23,50" fill="#465046"/>
      <polygon points="17,29 21,20 25,29 22,27 19,30" fill="#eef3f7"/>
      <!-- Right peak -->
      <polygon points="31,50 45,22 57,50" fill="#748070"/>
      <polygon points="45,22 57,50 47,50" fill="#485248"/>
      <polygon points="41,30 45,22 49,30 46,28 43,31" fill="#f1f5f9"/>
      <!-- Center tall peak -->
      <polygon points="16,52 33,10 50,52" fill="#899482"/>
      <polygon points="33,10 50,52 35,52" fill="#4d574b"/>
      <polygon points="27,24 33,10 39,24 35,21 32,25 29,22" fill="#ffffff"/>
    `),
  },
  hills: {
    width: 64,
    height: 64,
    anchorY: 46,
    url: svgUri(`
      <ellipse cx="32" cy="48" rx="23" ry="6" fill="rgba(16,24,14,0.22)"/>
      <path d="M8,46 Q20,24 34,46 Z" fill="#8c9d58"/>
      <path d="M22,47 Q38,20 56,47 Z" fill="#9fb063"/>
      <path d="M38,26 Q47,34 56,47 L38,47 Z" fill="#6d7e42" opacity="0.72"/>
      <path d="M12,48 Q26,33 42,48 Z" fill="#7c8f4b"/>
    `),
  },
  forest: {
    width: 64,
    height: 64,
    anchorY: 48,
    url: svgUri(`
      <ellipse cx="32" cy="50" rx="23" ry="7" fill="rgba(8,18,10,0.30)"/>
      <!-- Back trees -->
      <circle cx="20" cy="28" r="10" fill="#2b4e26"/>
      <circle cx="43" cy="28" r="10" fill="#2e5428"/>
      <circle cx="32" cy="22" r="11" fill="#3a6730"/>
      <circle cx="30" cy="19" r="6" fill="#528640" opacity="0.7"/>
      <!-- Front trees -->
      <rect x="17" y="40" width="3" height="8" fill="#4b3624"/>
      <circle cx="18.5" cy="36" r="9" fill="#3c6b32"/>
      <circle cx="16.5" cy="33" r="4.5" fill="#5d9247" opacity="0.75"/>
      <rect x="44" y="40" width="3" height="8" fill="#4b3624"/>
      <circle cx="45.5" cy="36" r="9" fill="#37622e"/>
      <circle cx="43.5" cy="33" r="4.5" fill="#568941" opacity="0.75"/>
      <rect x="30.5" y="42" width="3.5" height="9" fill="#4b3624"/>
      <circle cx="32" cy="35" r="10.5" fill="#477a3a"/>
      <circle cx="29.5" cy="31.5" r="5.5" fill="#699f4f" opacity="0.8"/>
    `),
  },
  farmland: {
    width: 64,
    height: 64,
    anchorY: 36,
    url: svgUri(`
      <!-- Isometric patchwork crop rows -->
      <polygon points="32,14 54,28 32,42 10,28" fill="#7aa647" stroke="#5c8233" stroke-width="1.2"/>
      <polygon points="32,14 43,21 21,35 10,28" fill="#9bc052"/>
      <polygon points="32,28 54,42 32,56 10,42" fill="#c7ad52" stroke="#998237" stroke-width="1.2"/>
      <line x1="16" y1="31" x2="38" y2="17" stroke="#b6d66a" stroke-width="1.5"/>
      <line x1="21" y1="35" x2="43" y2="21" stroke="#b6d66a" stroke-width="1.5"/>
      <line x1="17" y1="45" x2="39" y2="31" stroke="#e2cb74" stroke-width="1.5"/>
      <line x1="23" y1="49" x2="45" y2="35" stroke="#e2cb74" stroke-width="1.5"/>
      <!-- Tiny farm barn -->
      <rect x="28" y="25" width="7" height="5" fill="#b44b3a"/>
      <polygon points="27,25 31.5,21.5 36,25" fill="#e6cfa0"/>
    `),
  },
  city_mega: {
    width: 64,
    height: 64,
    anchorY: 50,
    url: svgUri(`
      <ellipse cx="32" cy="52" rx="25" ry="8" fill="rgba(10,14,20,0.45)"/>
      <!-- Back towers -->
      <rect x="13" y="22" width="10" height="27" fill="#7f95aa" stroke="#22303e" stroke-width="0.9"/>
      <rect x="19" y="22" width="4" height="27" fill="#51667a"/>
      <rect x="39" y="20" width="10" height="29" fill="#8ea4b8" stroke="#22303e" stroke-width="0.9"/>
      <rect x="45" y="20" width="4" height="29" fill="#556b80"/>
      <!-- Tall center skyscraper -->
      <rect x="25" y="10" width="13" height="41" fill="#a8bed1" stroke="#1b2733" stroke-width="1"/>
      <rect x="33" y="10" width="5" height="41" fill="#637b91"/>
      <line x1="31.5" y1="4" x2="31.5" y2="10" stroke="#f6e3a1" stroke-width="1.6"/>
      <!-- Windows -->
      <g fill="#f6e3a1" opacity="0.82">
        <rect x="27" y="14" width="2" height="2.5"/><rect x="30" y="14" width="2" height="2.5"/>
        <rect x="27" y="19" width="2" height="2.5"/><rect x="30" y="19" width="2" height="2.5"/>
        <rect x="27" y="24" width="2" height="2.5"/><rect x="30" y="24" width="2" height="2.5"/>
        <rect x="27" y="29" width="2" height="2.5"/><rect x="30" y="29" width="2" height="2.5"/>
        <rect x="15" y="26" width="2" height="2"/><rect x="41" y="24" width="2" height="2"/>
      </g>
      <!-- Foreground mid-rises -->
      <rect x="8" y="34" width="11" height="16" fill="#c7b59b" stroke="#2a2f36" stroke-width="0.8"/>
      <rect x="44" y="33" width="11" height="17" fill="#b8a78f" stroke="#2a2f36" stroke-width="0.8"/>
      <rect x="20" y="36" width="10" height="15" fill="#9fb2c4" stroke="#22303e" stroke-width="0.8"/>
      <rect x="34" y="35" width="11" height="16" fill="#d4c2a3" stroke="#2a2f36" stroke-width="0.8"/>
    `),
  },
  city_town: {
    width: 64,
    height: 64,
    anchorY: 48,
    url: svgUri(`
      <ellipse cx="32" cy="50" rx="22" ry="7" fill="rgba(10,14,20,0.34)"/>
      <rect x="14" y="29" width="11" height="18" fill="#cbd5df" stroke="#2b3846" stroke-width="0.9"/>
      <polygon points="13,29 19.5,24 26,29" fill="#b5523b"/>
      <rect x="28" y="23" width="12" height="25" fill="#b7c6d4" stroke="#2b3846" stroke-width="0.9"/>
      <rect x="36" y="23" width="4" height="25" fill="#778c9e"/>
      <rect x="41" y="32" width="10" height="16" fill="#dfd0b8" stroke="#35312c" stroke-width="0.9"/>
      <polygon points="40,32 46,27 52,32" fill="#b5523b"/>
      <rect x="20" y="38" width="11" height="11" fill="#e5d7be" stroke="#35312c" stroke-width="0.9"/>
      <polygon points="19,38 25.5,33.5 32,38" fill="#c45c43"/>
    `),
  },
  res_airport: {
    width: 36,
    height: 36,
    anchorY: 18,
    url: svgUri(`
      <circle cx="18" cy="18" r="15.5" fill="#151e29" stroke="#d4af37" stroke-width="2.2"/>
      <path d="M18 7 L20.2 14.5 L27.5 18 L27.5 20 L20.2 18.5 L20.2 24 L23 26.2 L23 27.8 L18 26.5 L13 27.8 L13 26.2 L15.8 24 L15.8 18.5 L8.5 20 L8.5 18 L15.8 14.5 Z" fill="#7dd3fc"/>
    `, 36, 36),
  },
  res_port: {
    width: 36,
    height: 36,
    anchorY: 18,
    url: svgUri(`
      <circle cx="18" cy="18" r="15.5" fill="#151e29" stroke="#d4af37" stroke-width="2.2"/>
      <circle cx="18" cy="11.5" r="2.2" fill="none" stroke="#93c5fd" stroke-width="1.8"/>
      <line x1="18" y1="13.5" x2="18" y2="25.5" stroke="#93c5fd" stroke-width="2"/>
      <line x1="13.5" y1="16.5" x2="22.5" y2="16.5" stroke="#93c5fd" stroke-width="1.8"/>
      <path d="M10.5 20.5 C11.5 24.8 14.5 26.5 18 26.5 C21.5 26.5 24.5 24.8 25.5 20.5" fill="none" stroke="#93c5fd" stroke-width="2" stroke-linecap="round"/>
    `, 36, 36),
  },
  res_energy: {
    width: 36,
    height: 36,
    anchorY: 18,
    url: svgUri(`
      <circle cx="18" cy="18" r="15.5" fill="#151e29" stroke="#d4af37" stroke-width="2.2"/>
      <polygon points="19.5,7.5 11.5,19 17.5,19 16,28.5 24.5,16.5 18.5,16.5" fill="#38bdf8"/>
    `, 36, 36),
  },
  res_industry: {
    width: 36,
    height: 36,
    anchorY: 18,
    url: svgUri(`
      <circle cx="18" cy="18" r="15.5" fill="#151e29" stroke="#d4af37" stroke-width="2.2"/>
      <path d="M10 25 L10 16 L15 19 L15 16 L20 19 L20 15 L26 15 L26 25 Z" fill="#fb923c"/>
      <rect x="21.5" y="9.5" width="3" height="5.5" fill="#fed7aa"/>
    `, 36, 36),
  },
  res_border: {
    width: 36,
    height: 36,
    anchorY: 18,
    url: svgUri(`
      <circle cx="18" cy="18" r="15.5" fill="#151e29" stroke="#d4af37" stroke-width="2.2"/>
      <path d="M10 25 L10 15 L18 10 L26 15 L26 25 M14.5 25 L14.5 18 L21.5 18 L21.5 25" fill="none" stroke="#f6e3a1" stroke-width="2" stroke-linejoin="round"/>
    `, 36, 36),
  },
  wonder_landmark: {
    width: 56,
    height: 56,
    anchorY: 46,
    url: svgUri(`
      <ellipse cx="28" cy="48" rx="18" ry="5.5" fill="rgba(10,16,22,0.45)"/>
      <rect x="15" y="40" width="26" height="6" rx="2" fill="#b68d3a" stroke="#f6e3a1" stroke-width="1"/>
      <polygon points="19,40 22,22 34,22 37,40" fill="#d4af37" stroke="#5f4717" stroke-width="1"/>
      <polygon points="21,22 28,11 35,22" fill="#f6e3a1" stroke="#7c5e20" stroke-width="1"/>
      <polygon points="28,4 29.6,8 33.8,8.3 30.5,11 31.6,15 28,12.8 24.4,15 25.5,11 22.2,8.3 26.4,8" fill="#fde047"/>
    `, 56, 56),
  },
  wonder_lighthouse: {
    width: 56,
    height: 56,
    anchorY: 46,
    url: svgUri(`
      <ellipse cx="28" cy="47" rx="19" ry="6" fill="#2f85a6" stroke="#f6e3a1" stroke-width="1.2"/>
      <ellipse cx="28" cy="45" rx="14" ry="4" fill="#d8c084"/>
      <polygon points="23,44 25,18 31,18 33,44" fill="#f8fafc" stroke="#1e293b" stroke-width="0.9"/>
      <polygon points="24,36 32,36 31.4,30 24.6,30" fill="#dc2626"/>
      <polygon points="24.8,24 31.2,24 30.9,19 25.1,19" fill="#dc2626"/>
      <rect x="24.5" y="14" width="7" height="4.5" fill="#fef08a" stroke="#1e293b" stroke-width="0.8"/>
      <polygon points="23.5,14 28,9.5 32.5,14" fill="#dc2626"/>
      <polygon points="36,12 48,8 48,17" fill="#fef08a" opacity="0.55"/>
    `, 56, 56),
  },
  hist_capital: {
    width: 44,
    height: 44,
    anchorY: 22,
    url: svgUri(`
      <circle cx="22" cy="22" r="19" fill="#1b160c" stroke="#f6e3a1" stroke-width="2.4"/>
      <circle cx="22" cy="22" r="15.5" fill="#3a290f" stroke="#d4af37" stroke-width="1"/>
      <path d="M12 28 L13.5 16 L18 21 L22 13 L26 21 L30.5 16 L32 28 Z" fill="#f6e3a1" stroke="#854d0e" stroke-width="1" stroke-linejoin="round"/>
      <rect x="12" y="28" width="20" height="3.2" rx="1" fill="#d4af37"/>
    `, 44, 44),
  },
  hist_battle: {
    width: 44,
    height: 44,
    anchorY: 22,
    url: svgUri(`
      <circle cx="22" cy="22" r="19" fill="#2a1114" stroke="#f87171" stroke-width="2.4"/>
      <path d="M22 10 L31 14 V22 C31 27.8 27 32 22 34 C17 32 13 27.8 13 22 V14 Z" fill="#b91c1c" stroke="#fde047" stroke-width="1.3"/>
      <polygon points="22,15 23.6,19.4 28.2,19.6 24.5,22.4 25.8,26.8 22,24.2 18.2,26.8 19.5,22.4 15.8,19.6 20.4,19.4" fill="#fef08a"/>
    `, 44, 44),
  },
  hist_heritage: {
    width: 44,
    height: 44,
    anchorY: 22,
    url: svgUri(`
      <circle cx="22" cy="22" r="19" fill="#1d1810" stroke="#fbbf24" stroke-width="2.4"/>
      <path d="M10 21 Q22 12 34 21 L31 23 H13 Z" fill="#f59e0b" stroke="#fef3c7" stroke-width="1"/>
      <rect x="14.5" y="23" width="2.4" height="8" fill="#fde68a"/>
      <rect x="20.8" y="23" width="2.4" height="8" fill="#fde68a"/>
      <rect x="27.1" y="23" width="2.4" height="8" fill="#fde68a"/>
      <rect x="12" y="31" width="20" height="2.6" rx="1" fill="#d97706"/>
    `, 44, 44),
  },
  hist_maritime: {
    width: 44,
    height: 44,
    anchorY: 22,
    url: svgUri(`
      <circle cx="22" cy="22" r="19" fill="#0d2238" stroke="#38bdf8" stroke-width="2.4"/>
      <circle cx="22" cy="22" r="15.5" fill="#103152" stroke="#f6e3a1" stroke-width="1"/>
      <polygon points="22,10 25.2,20.5 34,22 25.2,23.5 22,34 18.8,23.5 10,22 18.8,20.5" fill="#f6e3a1"/>
      <circle cx="22" cy="22" r="3" fill="#0ea5e9" stroke="#ffffff" stroke-width="1"/>
    `, 44, 44),
  },
};

export function getHistoricalSprite(category: HistoricalCategory): CivSpriteId {
  switch (category) {
    case 'capital':
      return 'hist_capital';
    case 'battle':
      return 'hist_battle';
    case 'maritime':
      return 'hist_maritime';
    default:
      return 'hist_heritage';
  }
}

export function classifyFeatureSprite(featureName: string): CivSpriteId | null {
  const lower = featureName.toLowerCase();
  if (lower.includes('sân bay')) return 'res_airport';
  if (lower.includes('cảng') || lower.includes('bến')) return 'res_port';
  if (lower.includes('điện') || lower.includes('power')) return 'res_energy';
  if (lower.includes('cửa khẩu')) return 'res_border';
  if (
    lower.includes('kcn') ||
    lower.includes('kcx') ||
    lower.includes('công nghiệp') ||
    lower.includes('nhà máy') ||
    lower.includes('xi măng')
  ) {
    return 'res_industry';
  }
  return null;
}

import type { CivSpriteId } from '../../utils/civSprites';

export interface TerrainSpriteDatum {
  position: [number, number];
  sprite: CivSpriteId;
  size: number;
}

export interface ResourceBadgeDatum {
  position: [number, number];
  sprite: CivSpriteId;
  name: string;
  parent5: string;
}

export interface BathymetryHex {
  h3: string;
  ring: 1 | 2;
}

export interface FlightRingDatum {
  position: [number, number];
  fillColor: [number, number, number, number];
  lineColor: [number, number, number, number];
  radius: number;
}

export interface FlightIconDatum {
  position: [number, number];
  size: number;
}

export interface FlightLabelDatum {
  position: [number, number];
  text: string;
  color: [number, number, number, number];
  borderColor: [number, number, number, number];
  backgroundColor: [number, number, number, number];
  pixelOffset: [number, number];
}

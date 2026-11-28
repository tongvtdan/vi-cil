/** Deterministic 0–1 hash of a tile id, used for stable pseudo-random jitter. */
export function tileHashUnit(h3: string): number {
  let h = 5381;
  for (let i = 0; i < h3.length; i++) {
    h = (h * 33) ^ h3.charCodeAt(i);
  }
  return (h >>> 0) / 4294967295;
}

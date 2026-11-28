import { useEffect, useRef, useState } from 'react';
import { Minimize2, Maximize2 } from 'lucide-react';
import type { HexTile, YieldLayerKey } from '../types/hex';
import { getHexFillColor, type MapViewState } from '../utils/mapMeta';

interface MinimapProps {
  tiles: HexTile[];
  tileCoords: Map<string, [number, number]>;
  activeLayer: YieldLayerKey;
  selectedProvince: string | null;
  scoreRange?: [number, number] | null;
  viewState: MapViewState;
  onJumpTo: (lng: number, lat: number) => void;
}

const LON_MIN = 101.8;
const LON_MAX = 117.2;
const LAT_MIN = 6.8;
const LAT_MAX = 23.8;
const WIDTH = 166;
const HEIGHT = 198;

function projectToCanvas(lat: number, lng: number): [number, number] {
  const x = ((lng - LON_MIN) / (LON_MAX - LON_MIN)) * WIDTH;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * HEIGHT;
  return [x, y];
}

function unprojectFromCanvas(x: number, y: number): [number, number] {
  const lng = LON_MIN + (x / WIDTH) * (LON_MAX - LON_MIN);
  const lat = LAT_MAX - (y / HEIGHT) * (LAT_MAX - LAT_MIN);
  return [lng, lat];
}

export function Minimap({
  tiles,
  tileCoords,
  activeLayer,
  selectedProvince,
  scoreRange = null,
  viewState,
  onJumpTo,
}: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (collapsed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = WIDTH * dpr;
    canvas.height = HEIGHT * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#122b44';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    for (const tile of tiles) {
      const coord = tileCoords.get(tile.h3);
      if (!coord) continue;
      const [x, y] = projectToCanvas(coord[0], coord[1]);
      const [r, g, b, a] = getHexFillColor(tile, activeLayer, false, selectedProvince, scoreRange);
      ctx.fillStyle = `rgba(${r},${g},${b},${(a / 255).toFixed(2)})`;
      ctx.fillRect(x - 1, y - 1, 2.2, 2.2);
    }

    // Sovereignty micro-labels on minimap
    ctx.font = '600 8px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = 'rgba(246, 227, 161, 0.85)';
    const [hsX, hsY] = projectToCanvas(16.5, 112.0);
    ctx.fillText('Hoàng Sa', Math.min(WIDTH - 42, hsX + 4), hsY + 3);
    const [tsX, tsY] = projectToCanvas(10.0, 114.5);
    ctx.fillText('Trường Sa', Math.min(WIDTH - 46, tsX - 18), tsY + 11);

    // Viewport bounding indicator
    const spanLon = 360 / Math.pow(2, viewState.zoom);
    const spanLat = spanLon * 0.72;
    const [x1, y1] = projectToCanvas(
      viewState.latitude + spanLat * 0.45,
      viewState.longitude - spanLon * 0.65,
    );
    const [x2, y2] = projectToCanvas(
      viewState.latitude - spanLat * 0.45,
      viewState.longitude + spanLon * 0.65,
    );

    const rx = Math.max(1, Math.min(WIDTH - 8, x1));
    const ry = Math.max(1, Math.min(HEIGHT - 8, y1));
    const rw = Math.max(8, Math.min(WIDTH - rx - 1, x2 - x1));
    const rh = Math.max(8, Math.min(HEIGHT - ry - 1, y2 - y1));

    ctx.strokeStyle = '#f6e3a1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rx, ry, rw, rh);
  }, [
    tiles,
    tileCoords,
    activeLayer,
    selectedProvince,
    scoreRange?.[0],
    scoreRange?.[1],
    viewState.latitude,
    viewState.longitude,
    viewState.zoom,
    collapsed,
  ]);

  const handlePointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(WIDTH, clientX - rect.left));
    const y = Math.max(0, Math.min(HEIGHT, clientY - rect.top));
    const [lng, lat] = unprojectFromCanvas(x, y);
    onJumpTo(lng, lat);
  };

  return (
    <aside className="hidden md:block group fixed bottom-3 left-3 z-20 rounded-sm border-[1.5px] border-[#8e7645] bg-[#122b44] shadow-[0_6px_22px_rgba(0,0,0,0.72)] overflow-hidden">
      <button
        type="button"
        onClick={() => setCollapsed((v) => !v)}
        className={`absolute right-1 top-1 z-10 rounded border border-[#8e7645]/70 bg-[#121a24]/85 p-1 text-[#f3dca0] transition-opacity cursor-pointer ${
          collapsed ? 'opacity-100 static m-1 inline-flex items-center gap-1 px-2 text-[11px]' : 'opacity-0 group-hover:opacity-100'
        }`}
        aria-label={collapsed ? 'Mở bản đồ thu nhỏ' : 'Thu gọn bản đồ thu nhỏ'}
        title={collapsed ? 'Mở bản đồ thu nhỏ' : 'Thu gọn'}
      >
        {collapsed ? (
          <>
            <Maximize2 className="h-3 w-3" />
            <span>Bản đồ nhỏ</span>
          </>
        ) : (
          <Minimize2 className="h-3 w-3" />
        )}
      </button>
      {!collapsed && (
        <canvas
          ref={canvasRef}
          style={{ width: WIDTH, height: HEIGHT }}
          className="block cursor-crosshair select-none"
          onMouseDown={(e) => {
            setDragging(true);
            handlePointer(e.clientX, e.clientY);
          }}
          onMouseMove={(e) => {
            if (dragging) handlePointer(e.clientX, e.clientY);
          }}
          onMouseUp={() => setDragging(false)}
          onMouseLeave={() => setDragging(false)}
        />
      )}
    </aside>
  );
}

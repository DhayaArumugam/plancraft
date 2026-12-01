import type { FloorPlanData, Point2D, WallItem } from "@/shared/types/floor-plan";
import type { ProjectStats } from "@/shared/types/project";
import { sqCmToSqM } from "@/lib/units";

export function distanceBetween(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function wallLength(wall: Pick<WallItem, "x1" | "y1" | "x2" | "y2">): number {
  return Math.hypot(wall.x2 - wall.x1, wall.y2 - wall.y1);
}

export function wallAngleDeg(wall: Pick<WallItem, "x1" | "y1" | "x2" | "y2">): number {
  return (Math.atan2(wall.y2 - wall.y1, wall.x2 - wall.x1) * 180) / Math.PI;
}

export function projectPointToSegment(
  point: Point2D,
  a: Point2D,
  b: Point2D
): { projected: Point2D; distance: number; t: number } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    return { projected: { ...a }, distance: distanceBetween(point, a), t: 0 };
  }
  let t = ((point.x - a.x) * dx + (point.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projected = {
    x: a.x + t * dx,
    y: a.y + t * dy,
  };
  return {
    projected,
    distance: distanceBetween(point, projected),
    t,
  };
}

export function findNearestWall(
  point: Point2D,
  walls: WallItem[],
  maxDistance = 45
): { wall: WallItem; projected: Point2D; angle: number; distance: number } | null {
  let best: {
    wall: WallItem;
    projected: Point2D;
    angle: number;
    distance: number;
  } | null = null;

  for (const wall of walls) {
    const res = projectPointToSegment(
      point,
      { x: wall.x1, y: wall.y1 },
      { x: wall.x2, y: wall.y2 }
    );
    if (res.distance <= maxDistance && (!best || res.distance < best.distance)) {
      best = {
        wall,
        projected: res.projected,
        angle: wallAngleDeg(wall),
        distance: res.distance,
      };
    }
  }
  return best;
}

export function computePlanStats(plan: FloorPlanData): ProjectStats {
  const totalSqCm = plan.rooms.reduce(
    (sum, room) => sum + Math.max(0, room.width) * Math.max(0, room.height),
    0
  );

  return {
    totalAreaSqM: sqCmToSqM(totalSqCm),
    wallCount: plan.walls.length,
    roomCount: plan.rooms.length,
    doorCount: plan.doors.length,
    windowCount: plan.windows.length,
    furnitureCount: plan.furniture.length,
  };
}

export function generateFloorPlanSvg(plan: FloorPlanData): string {
  const width = 400;
  const height = 260;

  const xs: number[] = [];
  const ys: number[] = [];

  for (const r of plan.rooms) {
    xs.push(r.x, r.x + r.width);
    ys.push(r.y, r.y + r.height);
  }
  for (const w of plan.walls) {
    xs.push(w.x1, w.x2);
    ys.push(w.y1, w.y2);
  }
  for (const f of plan.furniture) {
    xs.push(f.x - f.width / 2, f.x + f.width / 2);
    ys.push(f.y - f.depth / 2, f.y + f.depth / 2);
  }

  if (xs.length === 0 || ys.length === 0) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#f8fafc"/><text x="200" y="135" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#94a3b8">Empty Floor Plan</text></svg>`;
  }

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const spanX = Math.max(100, maxX - minX);
  const spanY = Math.max(100, maxY - minY);
  const pad = 24;
  const scale = Math.min((width - pad * 2) / spanX, (height - pad * 2) / spanY);
  const offsetX = (width - spanX * scale) / 2 - minX * scale;
  const offsetY = (height - spanY * scale) / 2 - minY * scale;

  const tx = (x: number) => (x * scale + offsetX).toFixed(1);
  const ty = (y: number) => (y * scale + offsetY).toFixed(1);

  const roomsSvg = plan.rooms
    .map(
      (r) =>
        `<rect x="${tx(r.x)}" y="${ty(r.y)}" width="${(r.width * scale).toFixed(1)}" height="${(r.height * scale).toFixed(1)}" fill="${r.fill}" stroke="#cbd5e1" stroke-width="1"/>`
    )
    .join("");

  const furnitureSvg = plan.furniture
    .map(
      (f) =>
        `<rect x="${tx(f.x - f.width / 2)}" y="${ty(f.y - f.depth / 2)}" width="${Math.max(2, f.width * scale).toFixed(1)}" height="${Math.max(2, f.depth * scale).toFixed(1)}" fill="${f.color}" fill-opacity="0.35" stroke="${f.color}" stroke-width="1" rx="1"/>`
    )
    .join("");

  const wallsSvg = plan.walls
    .map(
      (w) =>
        `<line x1="${tx(w.x1)}" y1="${ty(w.y1)}" x2="${tx(w.x2)}" y2="${ty(w.y2)}" stroke="#1e293b" stroke-width="${Math.max(2, w.thickness * scale).toFixed(1)}" stroke-linecap="square"/>`
    )
    .join("");

  const windowsSvg = plan.windows
    .map(
      (win) =>
        `<circle cx="${tx(win.x)}" cy="${ty(win.y)}" r="3" fill="#38bdf8"/>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#f8fafc"/>${roomsSvg}${furnitureSvg}${wallsSvg}${windowsSvg}</svg>`;
}

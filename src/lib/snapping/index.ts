import type { Point2D, WallItem } from "@/shared/types/floor-plan";
import { distanceBetween } from "@/lib/geometry";

export interface SnapResult {
  point: Point2D;
  snappedTo: "endpoint" | "grid" | "none";
}

export function snapValueToGrid(value: number, gridSize: number): number {
  if (gridSize <= 0) return value;
  return Math.round(value / gridSize) * gridSize;
}

export function snapPoint(
  raw: Point2D,
  options: {
    gridSize: number;
    snapToGrid: boolean;
    snapToEndpoints: boolean;
    walls: WallItem[];
    endpointThreshold?: number;
  }
): SnapResult {
  const threshold = options.endpointThreshold ?? 18;

  if (options.snapToEndpoints && options.walls.length > 0) {
    let closest: Point2D | null = null;
    let bestDist = threshold;

    for (const wall of options.walls) {
      const p1 = { x: wall.x1, y: wall.y1 };
      const p2 = { x: wall.x2, y: wall.y2 };
      const d1 = distanceBetween(raw, p1);
      if (d1 < bestDist) {
        bestDist = d1;
        closest = p1;
      }
      const d2 = distanceBetween(raw, p2);
      if (d2 < bestDist) {
        bestDist = d2;
        closest = p2;
      }
    }

    if (closest) {
      return { point: { ...closest }, snappedTo: "endpoint" };
    }
  }

  if (options.snapToGrid) {
    return {
      point: {
        x: snapValueToGrid(raw.x, options.gridSize),
        y: snapValueToGrid(raw.y, options.gridSize),
      },
      snappedTo: "grid",
    };
  }

  return {
    point: { x: Math.round(raw.x), y: Math.round(raw.y) },
    snappedTo: "none",
  };
}

/**
 * Constrains `end` relative to `start` to 45-degree increments when Shift is held.
 */
export function constrainAngle(start: Point2D, end: Point2D): Point2D {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy);
  if (len === 0) return end;
  const angle = Math.atan2(dy, dx);
  const snappedAngle = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4);
  return {
    x: Math.round(start.x + Math.cos(snappedAngle) * len),
    y: Math.round(start.y + Math.sin(snappedAngle) * len),
  };
}

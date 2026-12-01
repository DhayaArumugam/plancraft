"use client";

import React from "react";
import { Group, Layer, Line, Rect } from "react-konva";
import type { WallItem, WindowItem } from "@/shared/types/floor-plan";
import { findNearestWall } from "@/lib/geometry";
import { useEditorStore } from "@/frontend/store/editor-store";
import { useSelectionStore } from "@/frontend/store/selection-store";

interface WindowLayerProps {
  windows: WindowItem[];
  walls: WallItem[];
  canInteract: boolean;
}

export function WindowLayer({ windows, walls, canInteract }: WindowLayerProps) {
  const selected = useSelectionStore((s) => s.selected);
  const select = useSelectionStore((s) => s.select);
  const updateWindow = useEditorStore((s) => s.updateWindow);
  const recordSnapshot = useEditorStore((s) => s.recordSnapshot);

  return (
    <Layer>
      {windows.map((win) => {
        const isSelected =
          selected?.type === "window" && selected.id === win.id;
        const w = win.width;
        const t = win.thickness || 16;

        return (
          <Group
            key={win.id}
            x={win.x}
            y={win.y}
            rotation={win.angle}
            draggable={canInteract}
            onClick={(e) => {
              if (!canInteract) return;
              e.cancelBubble = true;
              select({ type: "window", id: win.id });
            }}
            onTap={(e) => {
              if (!canInteract) return;
              e.cancelBubble = true;
              select({ type: "window", id: win.id });
            }}
            onDragStart={() => {
              recordSnapshot();
              select({ type: "window", id: win.id });
            }}
            onDragEnd={(e) => {
              const x = e.target.x();
              const y = e.target.y();
              const nearest = findNearestWall({ x, y }, walls, 60);
              if (nearest) {
                updateWindow(win.id, {
                  x: Math.round(nearest.projected.x),
                  y: Math.round(nearest.projected.y),
                  angle: Math.round(nearest.angle),
                  wallId: nearest.wall.id,
                });
              } else {
                updateWindow(win.id, { x: Math.round(x), y: Math.round(y) });
              }
            }}
          >
            <Rect
              x={-w / 2}
              y={-t / 2 - 2}
              width={w}
              height={t + 4}
              fill="#e0f2fe"
              stroke={isSelected ? "#2563eb" : "#0284c7"}
              strokeWidth={isSelected ? 2.5 : 1.5}
            />
            <Line
              points={[-w / 2, -2, w / 2, -2]}
              stroke="#0369a1"
              strokeWidth={1.2}
            />
            <Line
              points={[-w / 2, 2, w / 2, 2]}
              stroke="#0369a1"
              strokeWidth={1.2}
            />
          </Group>
        );
      })}
    </Layer>
  );
}

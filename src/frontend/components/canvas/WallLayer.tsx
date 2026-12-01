"use client";

import React from "react";
import { Group, Label, Layer, Line, Tag, Text } from "react-konva";
import type { WallItem } from "@/shared/types/floor-plan";
import type { MeasurementUnit } from "@/shared/types/user";
import { wallAngleDeg, wallLength } from "@/lib/geometry";
import { formatLength } from "@/lib/units";
import { snapValueToGrid } from "@/lib/snapping";
import { useEditorStore } from "@/frontend/store/editor-store";
import { useSelectionStore } from "@/frontend/store/selection-store";

interface WallLayerProps {
  walls: WallItem[];
  unit: MeasurementUnit;
  gridSize: number;
  snapToGrid: boolean;
  showDimensions: boolean;
  canInteract: boolean;
}

export function WallLayer({
  walls,
  unit,
  gridSize,
  snapToGrid,
  showDimensions,
  canInteract,
}: WallLayerProps) {
  const selected = useSelectionStore((s) => s.selected);
  const select = useSelectionStore((s) => s.select);
  const updateWall = useEditorStore((s) => s.updateWall);
  const recordSnapshot = useEditorStore((s) => s.recordSnapshot);

  return (
    <Layer>
      {walls.map((wall) => {
        const isSelected =
          selected?.type === "wall" && selected.id === wall.id;
        const len = wallLength(wall);
        const midX = (wall.x1 + wall.x2) / 2;
        const midY = (wall.y1 + wall.y2) / 2;
        let angle = wallAngleDeg(wall);
        if (angle > 90 || angle < -90) {
          angle += 180;
        }

        return (
          <Group
            key={wall.id}
            draggable={canInteract}
            onClick={(e) => {
              if (!canInteract) return;
              e.cancelBubble = true;
              select({ type: "wall", id: wall.id });
            }}
            onTap={(e) => {
              if (!canInteract) return;
              e.cancelBubble = true;
              select({ type: "wall", id: wall.id });
            }}
            onDragStart={() => {
              recordSnapshot();
              select({ type: "wall", id: wall.id });
            }}
            onDragEnd={(e) => {
              const rawDx = e.target.x();
              const rawDy = e.target.y();
              const dx = snapToGrid
                ? snapValueToGrid(rawDx, gridSize)
                : Math.round(rawDx);
              const dy = snapToGrid
                ? snapValueToGrid(rawDy, gridSize)
                : Math.round(rawDy);
              e.target.position({ x: 0, y: 0 });
              updateWall(wall.id, {
                x1: wall.x1 + dx,
                y1: wall.y1 + dy,
                x2: wall.x2 + dx,
                y2: wall.y2 + dy,
              });
            }}
          >
            {/* Wide invisible hit target for easy selection */}
            <Line
              points={[wall.x1, wall.y1, wall.x2, wall.y2]}
              stroke="transparent"
              strokeWidth={Math.max(24, wall.thickness + 10)}
              lineCap="square"
            />
            {/* Highlight halo when selected */}
            {isSelected && (
              <Line
                points={[wall.x1, wall.y1, wall.x2, wall.y2]}
                stroke="#3b82f6"
                strokeWidth={wall.thickness + 8}
                opacity={0.35}
                lineCap="square"
                listening={false}
              />
            )}
            {/* Main wall body */}
            <Line
              points={[wall.x1, wall.y1, wall.x2, wall.y2]}
              stroke={wall.color || "#1e293b"}
              strokeWidth={wall.thickness}
              lineCap="square"
              listening={false}
            />
            {/* Architectural dimension callout */}
            {showDimensions && len >= 30 && (
              <Label
                x={midX}
                y={midY}
                rotation={angle}
                offsetY={wall.thickness / 2 + 16}
                listening={false}
              >
                <Tag
                  fill="#ffffff"
                  stroke="#cbd5e1"
                  strokeWidth={1}
                  cornerRadius={3}
                  opacity={0.92}
                />
                <Text
                  text={formatLength(len, unit)}
                  fontSize={10}
                  fontStyle="600"
                  fill="#0f172a"
                  padding={3}
                />
              </Label>
            )}
          </Group>
        );
      })}
    </Layer>
  );
}

"use client";

import React from "react";
import { Arc, Group, Layer, Line, Rect } from "react-konva";
import type { DoorItem, WallItem } from "@/shared/types/floor-plan";
import { findNearestWall } from "@/lib/geometry";
import { useEditorStore } from "@/frontend/store/editor-store";
import { useSelectionStore } from "@/frontend/store/selection-store";

interface DoorLayerProps {
  doors: DoorItem[];
  walls: WallItem[];
  canInteract: boolean;
}

export function DoorLayer({ doors, walls, canInteract }: DoorLayerProps) {
  const selected = useSelectionStore((s) => s.selected);
  const select = useSelectionStore((s) => s.select);
  const updateDoor = useEditorStore((s) => s.updateDoor);
  const recordSnapshot = useEditorStore((s) => s.recordSnapshot);

  return (
    <Layer>
      {doors.map((door) => {
        const isSelected =
          selected?.type === "door" && selected.id === door.id;
        const w = door.width;
        const isRight = door.swing.startsWith("right");
        const isOut = door.swing.endsWith("out");

        const hingeX = isRight ? w / 2 : -w / 2;
        const dirX = isRight ? -1 : 1;
        const dirY = isOut ? -1 : 1;

        const leafEndX = hingeX;
        const leafEndY = dirY * w;

        let arcRotation = 0;
        if (!isRight && !isOut) arcRotation = 0;
        if (!isRight && isOut) arcRotation = -90;
        if (isRight && !isOut) arcRotation = 90;
        if (isRight && isOut) arcRotation = 180;

        return (
          <Group
            key={door.id}
            x={door.x}
            y={door.y}
            rotation={door.angle}
            draggable={canInteract}
            onClick={(e) => {
              if (!canInteract) return;
              e.cancelBubble = true;
              select({ type: "door", id: door.id });
            }}
            onTap={(e) => {
              if (!canInteract) return;
              e.cancelBubble = true;
              select({ type: "door", id: door.id });
            }}
            onDragStart={() => {
              recordSnapshot();
              select({ type: "door", id: door.id });
            }}
            onDragEnd={(e) => {
              const x = e.target.x();
              const y = e.target.y();
              const nearest = findNearestWall({ x, y }, walls, 60);
              if (nearest) {
                updateDoor(door.id, {
                  x: Math.round(nearest.projected.x),
                  y: Math.round(nearest.projected.y),
                  angle: Math.round(nearest.angle),
                  wallId: nearest.wall.id,
                });
              } else {
                updateDoor(door.id, { x: Math.round(x), y: Math.round(y) });
              }
            }}
          >
            {/* Cutout gap over wall */}
            <Rect
              x={-w / 2}
              y={-12}
              width={w}
              height={24}
              fill="#ffffff"
              stroke={isSelected ? "#2563eb" : undefined}
              strokeWidth={isSelected ? 1.5 : 0}
            />
            {/* Jamb ticks */}
            <Line
              points={[-w / 2, -10, -w / 2, 10]}
              stroke="#0f172a"
              strokeWidth={2}
            />
            <Line
              points={[w / 2, -10, w / 2, 10]}
              stroke="#0f172a"
              strokeWidth={2}
            />
            {/* Swing arc */}
            <Arc
              x={hingeX}
              y={0}
              innerRadius={w}
              outerRadius={w}
              angle={90}
              rotation={arcRotation}
              stroke="#64748b"
              strokeWidth={1.2}
              dash={[4, 4]}
            />
            {/* Door leaf */}
            <Line
              points={[hingeX, 0, leafEndX + dirX * 0.01, leafEndY]}
              stroke={isSelected ? "#2563eb" : "#0f172a"}
              strokeWidth={3.5}
              lineCap="round"
            />
          </Group>
        );
      })}
    </Layer>
  );
}

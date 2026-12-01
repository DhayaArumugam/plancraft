"use client";

import React from "react";
import { Group, Layer, Rect, Text } from "react-konva";
import type { RoomItem } from "@/shared/types/floor-plan";
import type { MeasurementUnit } from "@/shared/types/user";
import { formatAreaFromSqCm, formatLength } from "@/lib/units";
import { snapValueToGrid } from "@/lib/snapping";
import { useEditorStore } from "@/frontend/store/editor-store";
import { useSelectionStore } from "@/frontend/store/selection-store";

interface RoomLayerProps {
  rooms: RoomItem[];
  unit: MeasurementUnit;
  gridSize: number;
  snapToGrid: boolean;
  showAreaLabels: boolean;
  canInteract: boolean;
}

export function RoomLayer({
  rooms,
  unit,
  gridSize,
  snapToGrid,
  showAreaLabels,
  canInteract,
}: RoomLayerProps) {
  const selected = useSelectionStore((s) => s.selected);
  const select = useSelectionStore((s) => s.select);
  const updateRoom = useEditorStore((s) => s.updateRoom);
  const recordSnapshot = useEditorStore((s) => s.recordSnapshot);

  return (
    <Layer>
      {rooms.map((room) => {
        const isSelected =
          selected?.type === "room" && selected.id === room.id;
        const areaText = formatAreaFromSqCm(room.width * room.height, unit);
        const dimText = `${formatLength(room.width, unit)} × ${formatLength(
          room.height,
          unit
        )}`;

        return (
          <Group
            key={room.id}
            x={room.x}
            y={room.y}
            draggable={canInteract}
            onClick={(e) => {
              if (!canInteract) return;
              e.cancelBubble = true;
              select({ type: "room", id: room.id });
            }}
            onTap={(e) => {
              if (!canInteract) return;
              e.cancelBubble = true;
              select({ type: "room", id: room.id });
            }}
            onDragStart={() => {
              recordSnapshot();
              select({ type: "room", id: room.id });
            }}
            onDragEnd={(e) => {
              const rawX = e.target.x();
              const rawY = e.target.y();
              const x = snapToGrid ? snapValueToGrid(rawX, gridSize) : Math.round(rawX);
              const y = snapToGrid ? snapValueToGrid(rawY, gridSize) : Math.round(rawY);
              e.target.position({ x, y });
              updateRoom(room.id, { x, y });
            }}
          >
            <Rect
              width={room.width}
              height={room.height}
              fill={room.fill}
              opacity={0.78}
              stroke={isSelected ? "#2563eb" : "#94a3b8"}
              strokeWidth={isSelected ? 2.5 : 1}
              dash={isSelected ? [6, 4] : undefined}
            />
            <Text
              x={8}
              y={Math.max(8, room.height / 2 - (showAreaLabels ? 20 : 8))}
              width={Math.max(40, room.width - 16)}
              text={room.name}
              fontSize={14}
              fontStyle="bold"
              fill="#0f172a"
              align="center"
              listening={false}
            />
            {showAreaLabels && (
              <>
                <Text
                  x={8}
                  y={Math.max(24, room.height / 2 - 2)}
                  width={Math.max(40, room.width - 16)}
                  text={areaText}
                  fontSize={12}
                  fill="#334155"
                  align="center"
                  listening={false}
                />
                <Text
                  x={8}
                  y={Math.max(38, room.height / 2 + 14)}
                  width={Math.max(40, room.width - 16)}
                  text={dimText}
                  fontSize={10}
                  fill="#64748b"
                  align="center"
                  listening={false}
                />
              </>
            )}
          </Group>
        );
      })}
    </Layer>
  );
}

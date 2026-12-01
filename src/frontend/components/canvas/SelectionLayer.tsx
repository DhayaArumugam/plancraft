"use client";

import React from "react";
import { Circle, Group, Label, Layer, Line, Rect, Tag, Text } from "react-konva";
import type {
  AnnotationItem,
  EditorTool,
  MeasurementItem,
  RoomItem,
  WallItem,
} from "@/shared/types/floor-plan";
import type { MeasurementUnit } from "@/shared/types/user";
import { distanceBetween } from "@/lib/geometry";
import { formatAreaFromSqCm, formatLength } from "@/lib/units";
import { snapPoint, snapValueToGrid } from "@/lib/snapping";
import { useEditorStore } from "@/frontend/store/editor-store";
import { useSelectionStore } from "@/frontend/store/selection-store";

interface SelectionLayerProps {
  activeTool: EditorTool;
  walls: WallItem[];
  rooms: RoomItem[];
  annotations: AnnotationItem[];
  measurements: MeasurementItem[];
  unit: MeasurementUnit;
  gridSize: number;
  snapToGrid: boolean;
  snapToEndpoints: boolean;
  wallThickness: number;
}

export function SelectionLayer({
  activeTool,
  walls,
  rooms,
  annotations,
  measurements,
  unit,
  gridSize,
  snapToGrid,
  snapToEndpoints,
  wallThickness,
}: SelectionLayerProps) {
  const selected = useSelectionStore((s) => s.selected);
  const select = useSelectionStore((s) => s.select);
  const draftStart = useSelectionStore((s) => s.draftStart);
  const draftCurrent = useSelectionStore((s) => s.draftCurrent);
  const pointerWorld = useSelectionStore((s) => s.pointerWorld);
  const snapKind = useSelectionStore((s) => s.snapKind);

  const updateWall = useEditorStore((s) => s.updateWall);
  const updateRoom = useEditorStore((s) => s.updateRoom);
  const updateAnnotation = useEditorStore((s) => s.updateAnnotation);
  const recordSnapshot = useEditorStore((s) => s.recordSnapshot);

  const selectedWall =
    selected?.type === "wall"
      ? walls.find((w) => w.id === selected.id)
      : undefined;

  const selectedRoom =
    selected?.type === "room"
      ? rooms.find((r) => r.id === selected.id)
      : undefined;

  const showSnapMarker =
    activeTool === "wall" ||
    activeTool === "room" ||
    activeTool === "measure";

  return (
    <Layer>
      {/* Text Annotations */}
      {annotations.map((note) => {
        const isSel =
          selected?.type === "annotation" && selected.id === note.id;
        return (
          <Group
            key={note.id}
            x={note.x}
            y={note.y}
            draggable={activeTool === "select"}
            onClick={(e) => {
              if (activeTool !== "select") return;
              e.cancelBubble = true;
              select({ type: "annotation", id: note.id });
            }}
            onDragStart={() => recordSnapshot()}
            onDragEnd={(e) => {
              updateAnnotation(note.id, {
                x: Math.round(e.target.x()),
                y: Math.round(e.target.y()),
              });
            }}
          >
            <Label>
              <Tag
                fill={isSel ? "#eff6ff" : "#ffffff"}
                stroke={isSel ? "#2563eb" : "#cbd5e1"}
                strokeWidth={isSel ? 1.5 : 1}
                cornerRadius={4}
              />
              <Text
                text={note.text}
                fontSize={note.fontSize || 14}
                fill={note.color || "#0f172a"}
                padding={6}
              />
            </Label>
          </Group>
        );
      })}

      {/* Permanent Measurements */}
      {measurements.map((m) => {
        const isSel =
          selected?.type === "measurement" && selected.id === m.id;
        const len = distanceBetween({ x: m.x1, y: m.y1 }, { x: m.x2, y: m.y2 });
        const midX = (m.x1 + m.x2) / 2;
        const midY = (m.y1 + m.y2) / 2;
        return (
          <Group
            key={m.id}
            onClick={(e) => {
              if (activeTool !== "select") return;
              e.cancelBubble = true;
              select({ type: "measurement", id: m.id });
            }}
          >
            <Line
              points={[m.x1, m.y1, m.x2, m.y2]}
              stroke={isSel ? "#2563eb" : "#ea580c"}
              strokeWidth={2}
              dash={[6, 4]}
            />
            <Circle x={m.x1} y={m.y1} radius={4} fill="#ea580c" />
            <Circle x={m.x2} y={m.y2} radius={4} fill="#ea580c" />
            <Label x={midX} y={midY} offsetY={16}>
              <Tag fill="#fff7ed" stroke="#fb923c" strokeWidth={1} cornerRadius={3} />
              <Text
                text={m.label || formatLength(len, unit)}
                fontSize={11}
                fontStyle="bold"
                fill="#9a3412"
                padding={3}
              />
            </Label>
          </Group>
        );
      })}

      {/* Wall endpoint resize handles */}
      {selectedWall && activeTool === "select" && (
        <>
          <Circle
            x={selectedWall.x1}
            y={selectedWall.y1}
            radius={8}
            fill="#ffffff"
            stroke="#2563eb"
            strokeWidth={2.5}
            draggable
            onDragStart={() => recordSnapshot()}
            onDragMove={(e) => {
              const snapped = snapPoint(
                { x: e.target.x(), y: e.target.y() },
                {
                  gridSize,
                  snapToGrid,
                  snapToEndpoints,
                  walls: walls.filter((w) => w.id !== selectedWall.id),
                }
              );
              e.target.position(snapped.point);
              updateWall(selectedWall.id, {
                x1: snapped.point.x,
                y1: snapped.point.y,
              });
            }}
          />
          <Circle
            x={selectedWall.x2}
            y={selectedWall.y2}
            radius={8}
            fill="#ffffff"
            stroke="#2563eb"
            strokeWidth={2.5}
            draggable
            onDragStart={() => recordSnapshot()}
            onDragMove={(e) => {
              const snapped = snapPoint(
                { x: e.target.x(), y: e.target.y() },
                {
                  gridSize,
                  snapToGrid,
                  snapToEndpoints,
                  walls: walls.filter((w) => w.id !== selectedWall.id),
                }
              );
              e.target.position(snapped.point);
              updateWall(selectedWall.id, {
                x2: snapped.point.x,
                y2: snapped.point.y,
              });
            }}
          />
        </>
      )}

      {/* Room bottom-right resize handle */}
      {selectedRoom && activeTool === "select" && (
        <Rect
          x={selectedRoom.x + selectedRoom.width - 7}
          y={selectedRoom.y + selectedRoom.height - 7}
          width={14}
          height={14}
          fill="#2563eb"
          stroke="#ffffff"
          strokeWidth={2}
          cornerRadius={2}
          draggable
          onDragStart={() => recordSnapshot()}
          onDragMove={(e) => {
            const rawX = e.target.x() + 7;
            const rawY = e.target.y() + 7;
            const snappedX = snapToGrid
              ? snapValueToGrid(rawX, gridSize)
              : Math.round(rawX);
            const snappedY = snapToGrid
              ? snapValueToGrid(rawY, gridSize)
              : Math.round(rawY);
            const nextW = Math.max(50, snappedX - selectedRoom.x);
            const nextH = Math.max(50, snappedY - selectedRoom.y);
            e.target.position({
              x: selectedRoom.x + nextW - 7,
              y: selectedRoom.y + nextH - 7,
            });
            updateRoom(selectedRoom.id, { width: nextW, height: nextH });
          }}
        />
      )}

      {/* Draft Wall Preview */}
      {activeTool === "wall" && draftStart && draftCurrent && (
        <Group listening={false}>
          <Line
            points={[draftStart.x, draftStart.y, draftCurrent.x, draftCurrent.y]}
            stroke="#2563eb"
            strokeWidth={wallThickness}
            opacity={0.55}
            lineCap="square"
          />
          <Label
            x={(draftStart.x + draftCurrent.x) / 2}
            y={(draftStart.y + draftCurrent.y) / 2 - 20}
          >
            <Tag fill="#1d4ed8" cornerRadius={4} />
            <Text
              text={formatLength(distanceBetween(draftStart, draftCurrent), unit)}
              fontSize={12}
              fontStyle="bold"
              fill="#ffffff"
              padding={4}
            />
          </Label>
        </Group>
      )}

      {/* Draft Room Preview */}
      {activeTool === "room" && draftStart && draftCurrent && (
        <Group listening={false}>
          <Rect
            x={Math.min(draftStart.x, draftCurrent.x)}
            y={Math.min(draftStart.y, draftCurrent.y)}
            width={Math.abs(draftCurrent.x - draftStart.x)}
            height={Math.abs(draftCurrent.y - draftStart.y)}
            fill="#93c5fd"
            opacity={0.35}
            stroke="#2563eb"
            strokeWidth={2}
            dash={[6, 4]}
          />
          <Label
            x={(draftStart.x + draftCurrent.x) / 2}
            y={(draftStart.y + draftCurrent.y) / 2}
          >
            <Tag fill="#1d4ed8" cornerRadius={4} />
            <Text
              text={`${formatLength(
                Math.abs(draftCurrent.x - draftStart.x),
                unit
              )} × ${formatLength(
                Math.abs(draftCurrent.y - draftStart.y),
                unit
              )} (${formatAreaFromSqCm(
                Math.abs(draftCurrent.x - draftStart.x) *
                  Math.abs(draftCurrent.y - draftStart.y),
                unit
              )})`}
              fontSize={11}
              fontStyle="bold"
              fill="#ffffff"
              padding={4}
            />
          </Label>
        </Group>
      )}

      {/* Draft Measure Preview */}
      {activeTool === "measure" && draftStart && draftCurrent && (
        <Group listening={false}>
          <Line
            points={[draftStart.x, draftStart.y, draftCurrent.x, draftCurrent.y]}
            stroke="#ea580c"
            strokeWidth={2.5}
            dash={[6, 4]}
          />
          <Label
            x={(draftStart.x + draftCurrent.x) / 2}
            y={(draftStart.y + draftCurrent.y) / 2 - 20}
          >
            <Tag fill="#ea580c" cornerRadius={4} />
            <Text
              text={formatLength(distanceBetween(draftStart, draftCurrent), unit)}
              fontSize={12}
              fontStyle="bold"
              fill="#ffffff"
              padding={4}
            />
          </Label>
        </Group>
      )}

      {/* Snap Indicator */}
      {showSnapMarker && (
        <Circle
          x={pointerWorld.x}
          y={pointerWorld.y}
          radius={snapKind === "endpoint" ? 7 : 4.5}
          stroke={snapKind === "endpoint" ? "#10b981" : "#3b82f6"}
          strokeWidth={2}
          fill={snapKind === "endpoint" ? "rgba(16,185,129,0.2)" : "transparent"}
          listening={false}
        />
      )}
    </Layer>
  );
}

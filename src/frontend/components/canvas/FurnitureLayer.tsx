"use client";

import React from "react";
import { Circle, Group, Layer, Line, Rect, Text } from "react-konva";
import type { FurnitureItem } from "@/shared/types/floor-plan";
import { snapValueToGrid } from "@/lib/snapping";
import { useEditorStore } from "@/frontend/store/editor-store";
import { useSelectionStore } from "@/frontend/store/selection-store";

interface FurnitureLayerProps {
  furniture: FurnitureItem[];
  gridSize: number;
  snapToGrid: boolean;
  canInteract: boolean;
}

function FurnitureSymbol({ item, isSelected }: { item: FurnitureItem; isSelected: boolean }) {
  const w = item.width;
  const d = item.depth;
  const hw = w / 2;
  const hd = d / 2;
  const stroke = isSelected ? "#2563eb" : item.color || "#475569";

  switch (item.kind) {
    case "bed-queen":
    case "bed-single": {
      const pillowCount = item.kind === "bed-queen" ? 2 : 1;
      const pw = (w - 24) / pillowCount;
      return (
        <>
          <Rect x={-hw} y={-hd} width={w} height={d} fill="#eef2ff" stroke={stroke} strokeWidth={2} cornerRadius={4} />
          {/* Headboard */}
          <Rect x={-hw} y={-hd} width={w} height={14} fill={stroke} cornerRadius={[4, 4, 0, 0]} />
          {/* Pillows */}
          {Array.from({ length: pillowCount }).map((_, idx) => (
            <Rect
              key={idx}
              x={-hw + 8 + idx * (pw + 8)}
              y={-hd + 20}
              width={pw}
              height={28}
              fill="#ffffff"
              stroke={stroke}
              strokeWidth={1.2}
              cornerRadius={4}
            />
          ))}
          {/* Blanket fold */}
          <Line points={[-hw, -hd + 62, hw, -hd + 62]} stroke={stroke} strokeWidth={1.4} dash={[4, 3]} />
        </>
      );
    }

    case "sofa-3seat":
    case "armchair":
      return (
        <>
          <Rect x={-hw} y={-hd} width={w} height={d} fill="#f1f5f9" stroke={stroke} strokeWidth={2} cornerRadius={6} />
          {/* Backrest */}
          <Rect x={-hw + 4} y={-hd + 4} width={w - 8} height={18} fill="#cbd5e1" stroke={stroke} strokeWidth={1} cornerRadius={3} />
          {/* Armrests */}
          <Rect x={-hw + 2} y={-hd + 4} width={14} height={d - 8} fill="#cbd5e1" stroke={stroke} strokeWidth={1} cornerRadius={3} />
          <Rect x={hw - 16} y={-hd + 4} width={14} height={d - 8} fill="#cbd5e1" stroke={stroke} strokeWidth={1} cornerRadius={3} />
        </>
      );

    case "stove":
      return (
        <>
          <Rect x={-hw} y={-hd} width={w} height={d} fill="#f8fafc" stroke={stroke} strokeWidth={2} cornerRadius={2} />
          <Circle x={-hw * 0.42} y={-hd * 0.38} radius={Math.min(w, d) * 0.16} stroke="#334155" strokeWidth={1.5} />
          <Circle x={hw * 0.42} y={-hd * 0.38} radius={Math.min(w, d) * 0.14} stroke="#334155" strokeWidth={1.5} />
          <Circle x={-hw * 0.42} y={hd * 0.38} radius={Math.min(w, d) * 0.14} stroke="#334155" strokeWidth={1.5} />
          <Circle x={hw * 0.42} y={hd * 0.38} radius={Math.min(w, d) * 0.16} stroke="#334155" strokeWidth={1.5} />
        </>
      );

    case "toilet":
      return (
        <>
          <Rect x={-hw} y={-hd} width={w} height={d * 0.32} fill="#e0f2fe" stroke={stroke} strokeWidth={1.8} cornerRadius={3} />
          <Rect x={-hw + 4} y={-hd + d * 0.34} width={w - 8} height={d * 0.64} fill="#ffffff" stroke={stroke} strokeWidth={1.8} cornerRadius={w / 2} />
        </>
      );

    case "bathtub":
      return (
        <>
          <Rect x={-hw} y={-hd} width={w} height={d} fill="#e0f2fe" stroke={stroke} strokeWidth={2} cornerRadius={6} />
          <Rect x={-hw + 10} y={-hd + 10} width={w - 20} height={d - 20} fill="#ffffff" stroke={stroke} strokeWidth={1.3} cornerRadius={20} />
          <Circle x={-hw + 24} y={0} radius={5} fill="#0284c7" />
        </>
      );

    case "kitchen-sink":
    case "bath-sink":
      return (
        <>
          <Rect x={-hw} y={-hd} width={w} height={d} fill="#f0f9ff" stroke={stroke} strokeWidth={1.8} cornerRadius={4} />
          <Rect x={-hw + 8} y={-hd + 8} width={w - 16} height={d - 16} fill="#ffffff" stroke={stroke} strokeWidth={1.2} cornerRadius={6} />
          <Circle x={0} y={-hd + 14} radius={3.5} fill="#0284c7" />
        </>
      );

    case "plant":
      return (
        <>
          <Circle x={0} y={0} radius={Math.min(w, d) * 0.45} fill="#dcfce7" stroke="#16a34a" strokeWidth={2} />
          <Circle x={0} y={0} radius={Math.min(w, d) * 0.22} fill="#22c55e" opacity={0.65} />
        </>
      );

    case "rug":
      return (
        <Rect
          x={-hw}
          y={-hd}
          width={w}
          height={d}
          fill="#f1f5f9"
          opacity={0.75}
          stroke={stroke}
          strokeWidth={1.5}
          dash={[6, 4]}
          cornerRadius={3}
        />
      );

    default:
      return (
        <Rect
          x={-hw}
          y={-hd}
          width={w}
          height={d}
          fill="#f8fafc"
          stroke={stroke}
          strokeWidth={1.8}
          cornerRadius={4}
        />
      );
  }
}

export function FurnitureLayer({
  furniture,
  gridSize,
  snapToGrid,
  canInteract,
}: FurnitureLayerProps) {
  const selected = useSelectionStore((s) => s.selected);
  const select = useSelectionStore((s) => s.select);
  const updateFurniture = useEditorStore((s) => s.updateFurniture);
  const recordSnapshot = useEditorStore((s) => s.recordSnapshot);

  return (
    <Layer>
      {furniture.map((item) => {
        const isSelected =
          selected?.type === "furniture" && selected.id === item.id;

        return (
          <Group
            key={item.id}
            x={item.x}
            y={item.y}
            rotation={item.rotation}
            draggable={canInteract}
            onClick={(e) => {
              if (!canInteract) return;
              e.cancelBubble = true;
              select({ type: "furniture", id: item.id });
            }}
            onTap={(e) => {
              if (!canInteract) return;
              e.cancelBubble = true;
              select({ type: "furniture", id: item.id });
            }}
            onDragStart={() => {
              recordSnapshot();
              select({ type: "furniture", id: item.id });
            }}
            onDragEnd={(e) => {
              const rawX = e.target.x();
              const rawY = e.target.y();
              const x = snapToGrid
                ? snapValueToGrid(rawX, Math.max(5, gridSize / 2))
                : Math.round(rawX);
              const y = snapToGrid
                ? snapValueToGrid(rawY, Math.max(5, gridSize / 2))
                : Math.round(rawY);
              e.target.position({ x, y });
              updateFurniture(item.id, { x, y });
            }}
          >
            <FurnitureSymbol item={item} isSelected={isSelected} />
            {item.kind !== "plant" && (
              <Text
                x={-item.width / 2 + 4}
                y={-6}
                width={Math.max(20, item.width - 8)}
                text={item.label}
                fontSize={10}
                fill="#334155"
                align="center"
                listening={false}
              />
            )}
            {isSelected && (
              <Rect
                x={-item.width / 2 - 4}
                y={-item.depth / 2 - 4}
                width={item.width + 8}
                height={item.depth + 8}
                stroke="#2563eb"
                strokeWidth={1.5}
                dash={[4, 3]}
                listening={false}
              />
            )}
          </Group>
        );
      })}
    </Layer>
  );
}

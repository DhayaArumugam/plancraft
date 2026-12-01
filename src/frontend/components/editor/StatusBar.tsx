"use client";

import React from "react";
import { useEditorStore } from "@/frontend/store/editor-store";
import { useSelectionStore } from "@/frontend/store/selection-store";
import { computePlanStats } from "@/lib/geometry";
import { formatLength } from "@/lib/units";

const TOOL_HINTS: Record<string, string> = {
  select: "Click elements to inspect/edit · Drag to move · Del to remove",
  pan: "Drag canvas to pan · Scroll wheel to zoom",
  wall: "Click start & end (or drag) to draw wall · Hold Shift for 45° snap",
  room: "Click & drag to draw a rectangular room zone",
  door: "Click near a wall to snap & place a door",
  window: "Click near a wall to snap & place a window",
  furniture: "Click anywhere on the plan to place selected furniture",
  measure: "Click two points to add a dimension measurement",
  text: "Click anywhere to add a text annotation",
};

export function StatusBar() {
  const floorPlan = useEditorStore((s) => s.floorPlan);
  const activeTool = useEditorStore((s) => s.activeTool);
  const zoom = useEditorStore((s) => s.zoom);
  const pointerWorld = useSelectionStore((s) => s.pointerWorld);
  const snapKind = useSelectionStore((s) => s.snapKind);

  const stats = computePlanStats(floorPlan);

  return (
    <footer className="flex h-7 shrink-0 items-center justify-between border-t bg-background px-3 text-[11px] text-muted-foreground">
      <div className="flex items-center gap-3 truncate">
        <span className="font-medium text-foreground uppercase tracking-wide">
          {activeTool}
        </span>
        <span className="hidden sm:inline truncate">
          {TOOL_HINTS[activeTool]}
        </span>
      </div>

      <div className="flex items-center gap-3 shrink-0 font-mono">
        {snapKind !== "none" && (
          <span
            className={`hidden md:inline rounded px-1.5 py-0.5 text-[10px] font-sans font-medium ${
              snapKind === "endpoint"
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-sky-500/15 text-sky-700 dark:text-sky-300"
            }`}
          >
            Snap: {snapKind}
          </span>
        )}
        <span>
          X: {formatLength(pointerWorld.x, floorPlan.settings.unit)} · Y:{" "}
          {formatLength(pointerWorld.y, floorPlan.settings.unit)}
        </span>
        <span className="hidden sm:inline">
          Area: {stats.totalAreaSqM} m²
        </span>
        <span>{Math.round(zoom * 100)}%</span>
      </div>
    </footer>
  );
}

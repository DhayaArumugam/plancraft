"use client";

import React from "react";
import {
  Grid3X3,
  Magnet,
  Maximize2,
  Ruler,
  Tag,
  Trash2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/frontend/components/ui/button";
import { useEditorStore } from "@/frontend/store/editor-store";
import type { MeasurementUnit } from "@/shared/types/user";

export function EditorToolbar() {
  const settings = useEditorStore((s) => s.floorPlan.settings);
  const updateSettings = useEditorStore((s) => s.updateSettings);
  const activeWallThickness = useEditorStore((s) => s.activeWallThickness);
  const setActiveWallThickness = useEditorStore((s) => s.setActiveWallThickness);
  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);
  const resetViewport = useEditorStore((s) => s.resetViewport);
  const clearCanvas = useEditorStore((s) => s.clearCanvas);

  return (
    <div className="flex h-10 shrink-0 items-center justify-between border-b bg-muted/30 px-3 text-xs gap-2 overflow-x-auto">
      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground font-medium">Unit:</span>
          <select
            aria-label="Measurement unit"
            value={settings.unit}
            onChange={(e) =>
              updateSettings({ unit: e.target.value as MeasurementUnit })
            }
            className="h-7 rounded border bg-background px-1.5 text-xs font-medium"
          >
            <option value="m">Meters (m)</option>
            <option value="cm">Centimeters (cm)</option>
            <option value="ft">Feet (ft)</option>
          </select>
        </div>

        <div className="h-4 w-px bg-border" />

        <div className="flex items-center gap-1">
          <span className="text-muted-foreground font-medium hidden sm:inline">
            Wall:
          </span>
          {[12, 15, 20].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveWallThickness(t)}
              className={`h-6 rounded px-2 font-medium transition-colors ${
                activeWallThickness === t
                  ? "bg-primary text-primary-foreground"
                  : "bg-background border hover:bg-muted"
              }`}
              title={`Wall thickness ${t} cm`}
            >
              {t}cm
            </button>
          ))}
        </div>

        <div className="h-4 w-px bg-border" />

        <Button
          type="button"
          variant={settings.showGrid ? "secondary" : "ghost"}
          size="xs"
          onClick={() => updateSettings({ showGrid: !settings.showGrid })}
          title="Toggle grid"
        >
          <Grid3X3 className="size-3.5" />
          <span className="hidden md:inline">Grid</span>
        </Button>

        <Button
          type="button"
          variant={settings.snapToGrid ? "secondary" : "ghost"}
          size="xs"
          onClick={() => updateSettings({ snapToGrid: !settings.snapToGrid })}
          title="Toggle grid snapping"
        >
          <Magnet className="size-3.5" />
          <span className="hidden md:inline">Snap</span>
        </Button>

        <Button
          type="button"
          variant={settings.showDimensions ? "secondary" : "ghost"}
          size="xs"
          onClick={() =>
            updateSettings({ showDimensions: !settings.showDimensions })
          }
          title="Show wall dimensions"
        >
          <Ruler className="size-3.5" />
          <span className="hidden lg:inline">Dimensions</span>
        </Button>

        <Button
          type="button"
          variant={settings.showAreaLabels ? "secondary" : "ghost"}
          size="xs"
          onClick={() =>
            updateSettings({ showAreaLabels: !settings.showAreaLabels })
          }
          title="Show room area labels"
        >
          <Tag className="size-3.5" />
          <span className="hidden lg:inline">Areas</span>
        </Button>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => setZoom(zoom - 0.12)}
          title="Zoom out"
        >
          <ZoomOut className="size-3.5" />
        </Button>
        <span className="w-11 text-center font-mono text-[11px] font-medium">
          {Math.round(zoom * 100)}%
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => setZoom(zoom + 0.12)}
          title="Zoom in"
        >
          <ZoomIn className="size-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={resetViewport}
          title="Reset view"
        >
          <Maximize2 className="size-3.5" />
        </Button>

        <div className="h-4 w-px bg-border mx-1" />

        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => {
            if (window.confirm("Clear all elements from the canvas?")) {
              clearCanvas();
            }
          }}
          className="text-destructive hover:text-destructive"
          title="Clear canvas"
        >
          <Trash2 className="size-3.5" />
          <span className="hidden xl:inline">Clear</span>
        </Button>
      </div>
    </div>
  );
}

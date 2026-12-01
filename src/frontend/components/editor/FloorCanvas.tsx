"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Stage } from "react-konva";
import type Konva from "konva";
import { GridLayer } from "@/frontend/components/canvas/GridLayer";
import { RoomLayer } from "@/frontend/components/canvas/RoomLayer";
import { WallLayer } from "@/frontend/components/canvas/WallLayer";
import { DoorLayer } from "@/frontend/components/canvas/DoorLayer";
import { WindowLayer } from "@/frontend/components/canvas/WindowLayer";
import { FurnitureLayer } from "@/frontend/components/canvas/FurnitureLayer";
import { SelectionLayer } from "@/frontend/components/canvas/SelectionLayer";
import { useEditorStore } from "@/frontend/store/editor-store";
import { useSelectionStore } from "@/frontend/store/selection-store";
import { distanceBetween, findNearestWall } from "@/lib/geometry";
import { constrainAngle, snapPoint } from "@/lib/snapping";
import {
  DOOR_DEFAULT_WIDTH,
  ROOM_CATEGORY_META,
  WINDOW_DEFAULT_WIDTH,
} from "@/shared/constants";
import type { Point2D } from "@/shared/types/floor-plan";

interface FloorCanvasProps {
  onStageReady?: (stage: Konva.Stage | null) => void;
}

export function FloorCanvas({ onStageReady }: FloorCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const [size, setSize] = useState({ width: 960, height: 640 });
  const [textDraftPos, setTextDraftPos] = useState<Point2D | null>(null);
  const [textInputValue, setTextInputValue] = useState("");
  const isPanningRef = useRef(false);
  const panStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const mouseDownWorldRef = useRef<Point2D | null>(null);

  const floorPlan = useEditorStore((s) => s.floorPlan);
  const activeTool = useEditorStore((s) => s.activeTool);
  const activeWallThickness = useEditorStore((s) => s.activeWallThickness);
  const activeFurniturePreset = useEditorStore((s) => s.activeFurniturePreset);
  const zoom = useEditorStore((s) => s.zoom);
  const panX = useEditorStore((s) => s.panX);
  const panY = useEditorStore((s) => s.panY);
  const setViewport = useEditorStore((s) => s.setViewport);

  const addWall = useEditorStore((s) => s.addWall);
  const addRoom = useEditorStore((s) => s.addRoom);
  const addDoor = useEditorStore((s) => s.addDoor);
  const addWindow = useEditorStore((s) => s.addWindow);
  const addFurniture = useEditorStore((s) => s.addFurniture);
  const addAnnotation = useEditorStore((s) => s.addAnnotation);
  const addMeasurement = useEditorStore((s) => s.addMeasurement);
  const setActiveTool = useEditorStore((s) => s.setActiveTool);

  const select = useSelectionStore((s) => s.select);
  const draftStart = useSelectionStore((s) => s.draftStart);
  const draftCurrent = useSelectionStore((s) => s.draftCurrent);
  const setDraft = useSelectionStore((s) => s.setDraft);
  const setPointerWorld = useSelectionStore((s) => s.setPointerWorld);

  useEffect(() => {
    onStageReady?.(stageRef.current);
    return () => onStageReady?.(null);
  }, [onStageReady]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      setSize({
        width: Math.max(320, el.clientWidth),
        height: Math.max(300, el.clientHeight),
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const getRawWorldPoint = useCallback((): Point2D | null => {
    const stage = stageRef.current;
    if (!stage) return null;
    const pointer = stage.getPointerPosition();
    if (!pointer) return null;
    return {
      x: (pointer.x - panX) / zoom,
      y: (pointer.y - panY) / zoom,
    };
  }, [panX, panY, zoom]);

  const getSnappedPoint = useCallback(
    (raw: Point2D, shiftKey = false, anchor?: Point2D | null) => {
      const snapped = snapPoint(raw, {
        gridSize: floorPlan.settings.gridSize,
        snapToGrid: floorPlan.settings.snapToGrid,
        snapToEndpoints: floorPlan.settings.snapToEndpoints,
        walls: floorPlan.walls,
      });
      if (shiftKey && anchor) {
        return {
          point: constrainAngle(anchor, snapped.point),
          snappedTo: snapped.snappedTo,
        };
      }
      return snapped;
    },
    [
      floorPlan.settings.gridSize,
      floorPlan.settings.snapToEndpoints,
      floorPlan.settings.snapToGrid,
      floorPlan.walls,
    ]
  );

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const scaleBy = 1.08;
    const oldZoom = zoom;
    const nextZoom = Math.max(
      0.2,
      Math.min(3, e.evt.deltaY < 0 ? oldZoom * scaleBy : oldZoom / scaleBy)
    );

    const mousePointTo = {
      x: (pointer.x - panX) / oldZoom,
      y: (pointer.y - panY) / oldZoom,
    };

    const nextPanX = pointer.x - mousePointTo.x * nextZoom;
    const nextPanY = pointer.y - mousePointTo.y * nextZoom;
    setViewport(nextZoom, nextPanX, nextPanY);
  };

  const finalizeDraft = useCallback(
    (start: Point2D, end: Point2D) => {
      const dist = distanceBetween(start, end);
      if (activeTool === "wall" && dist >= 15) {
        const id = addWall({
          x1: start.x,
          y1: start.y,
          x2: end.x,
          y2: end.y,
          thickness: activeWallThickness,
        });
        select({ type: "wall", id });
      } else if (activeTool === "room") {
        const x = Math.min(start.x, end.x);
        const y = Math.min(start.y, end.y);
        const w = Math.abs(end.x - start.x);
        const h = Math.abs(end.y - start.y);
        if (w >= 40 && h >= 40) {
          const roomNum = floorPlan.rooms.length + 1;
          const id = addRoom({
            name: `Room ${roomNum}`,
            category: "other",
            x,
            y,
            width: w,
            height: h,
            fill: ROOM_CATEGORY_META.other.defaultFill,
          });
          select({ type: "room", id });
        }
      } else if (activeTool === "measure" && dist >= 10) {
        const id = addMeasurement({
          x1: start.x,
          y1: start.y,
          x2: end.x,
          y2: end.y,
        });
        select({ type: "measurement", id });
      }
    },
    [
      activeTool,
      activeWallThickness,
      addMeasurement,
      addRoom,
      addWall,
      floorPlan.rooms.length,
      select,
    ]
  );

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    const evt = e.evt;
    const stage = stageRef.current;
    if (!stage) return;

    // Middle mouse or Pan tool
    if (evt.button === 1 || activeTool === "pan") {
      isPanningRef.current = true;
      const pointer = stage.getPointerPosition();
      if (pointer) {
        panStartRef.current = {
          x: pointer.x,
          y: pointer.y,
          panX,
          panY,
        };
      }
      return;
    }

    if (evt.button !== 0) return;

    const raw = getRawWorldPoint();
    if (!raw) return;

    if (activeTool === "select") {
      if (e.target === stage) {
        select(null);
      }
      return;
    }

    const snapped = getSnappedPoint(raw, evt.shiftKey, draftStart);

    if (
      activeTool === "wall" ||
      activeTool === "room" ||
      activeTool === "measure"
    ) {
      if (!draftStart) {
        mouseDownWorldRef.current = snapped.point;
        setDraft(snapped.point, snapped.point);
      } else {
        finalizeDraft(draftStart, snapped.point);
        setDraft(null, null);
        mouseDownWorldRef.current = null;
      }
      return;
    }

    if (activeTool === "door") {
      const nearest = findNearestWall(raw, floorPlan.walls, 55);
      const id = addDoor({
        wallId: nearest?.wall.id,
        x: Math.round(nearest ? nearest.projected.x : snapped.point.x),
        y: Math.round(nearest ? nearest.projected.y : snapped.point.y),
        width: DOOR_DEFAULT_WIDTH,
        angle: nearest ? Math.round(nearest.angle) : 0,
        swing: "left-in",
      });
      select({ type: "door", id });
      return;
    }

    if (activeTool === "window") {
      const nearest = findNearestWall(raw, floorPlan.walls, 55);
      const id = addWindow({
        wallId: nearest?.wall.id,
        x: Math.round(nearest ? nearest.projected.x : snapped.point.x),
        y: Math.round(nearest ? nearest.projected.y : snapped.point.y),
        width: WINDOW_DEFAULT_WIDTH,
        thickness: nearest?.wall.thickness ?? 16,
        angle: nearest ? Math.round(nearest.angle) : 0,
      });
      select({ type: "window", id });
      return;
    }

    if (activeTool === "furniture") {
      const id = addFurniture({
        kind: activeFurniturePreset.kind,
        label: activeFurniturePreset.label,
        category: activeFurniturePreset.category,
        x: snapped.point.x,
        y: snapped.point.y,
        width: activeFurniturePreset.width,
        depth: activeFurniturePreset.depth,
        rotation: 0,
        color: activeFurniturePreset.color,
      });
      select({ type: "furniture", id });
      setActiveTool("select");
      return;
    }

    if (activeTool === "text") {
      setTextDraftPos(snapped.point);
      setTextInputValue("");
    }
  };

  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    const stage = stageRef.current;
    if (!stage) return;

    if (isPanningRef.current) {
      const pointer = stage.getPointerPosition();
      if (!pointer) return;
      const dx = pointer.x - panStartRef.current.x;
      const dy = pointer.y - panStartRef.current.y;
      setViewport(zoom, panStartRef.current.panX + dx, panStartRef.current.panY + dy);
      return;
    }

    const raw = getRawWorldPoint();
    if (!raw) return;

    const snapped = getSnappedPoint(raw, e.evt.shiftKey, draftStart);
    setPointerWorld(snapped.point, snapped.snappedTo);

    if (draftStart) {
      setDraft(draftStart, snapped.point);
    }
  };

  const handleMouseUp = () => {
    if (isPanningRef.current) {
      isPanningRef.current = false;
      return;
    }

    if (
      draftStart &&
      draftCurrent &&
      mouseDownWorldRef.current &&
      (activeTool === "wall" ||
        activeTool === "room" ||
        activeTool === "measure")
    ) {
      const dragDist = distanceBetween(mouseDownWorldRef.current, draftCurrent);
      // If the user dragged >= 20 cm, treat as drag-to-draw and finalize immediately
      if (dragDist >= 20) {
        finalizeDraft(draftStart, draftCurrent);
        setDraft(null, null);
        mouseDownWorldRef.current = null;
      }
    }
  };

  const cursorClass =
    activeTool === "pan"
      ? "cursor-grab active:cursor-grabbing"
      : activeTool === "select"
        ? "cursor-default"
        : "cursor-crosshair";

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden bg-slate-100 dark:bg-slate-900 select-none ${cursorClass}`}
    >
      <Stage
        ref={stageRef}
        width={size.width}
        height={size.height}
        x={panX}
        y={panY}
        scaleX={zoom}
        scaleY={zoom}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        <GridLayer
          width={floorPlan.settings.canvasWidth}
          height={floorPlan.settings.canvasHeight}
          gridSize={floorPlan.settings.gridSize}
          showGrid={floorPlan.settings.showGrid}
        />
        <RoomLayer
          rooms={floorPlan.rooms}
          unit={floorPlan.settings.unit}
          gridSize={floorPlan.settings.gridSize}
          snapToGrid={floorPlan.settings.snapToGrid}
          showAreaLabels={floorPlan.settings.showAreaLabels}
          canInteract={activeTool === "select"}
        />
        <WallLayer
          walls={floorPlan.walls}
          unit={floorPlan.settings.unit}
          gridSize={floorPlan.settings.gridSize}
          snapToGrid={floorPlan.settings.snapToGrid}
          showDimensions={floorPlan.settings.showDimensions}
          canInteract={activeTool === "select"}
        />
        <DoorLayer
          doors={floorPlan.doors}
          walls={floorPlan.walls}
          canInteract={activeTool === "select"}
        />
        <WindowLayer
          windows={floorPlan.windows}
          walls={floorPlan.walls}
          canInteract={activeTool === "select"}
        />
        <FurnitureLayer
          furniture={floorPlan.furniture}
          gridSize={floorPlan.settings.gridSize}
          snapToGrid={floorPlan.settings.snapToGrid}
          canInteract={activeTool === "select"}
        />
        <SelectionLayer
          activeTool={activeTool}
          walls={floorPlan.walls}
          rooms={floorPlan.rooms}
          annotations={floorPlan.annotations}
          measurements={floorPlan.measurements}
          unit={floorPlan.settings.unit}
          gridSize={floorPlan.settings.gridSize}
          snapToGrid={floorPlan.settings.snapToGrid}
          snapToEndpoints={floorPlan.settings.snapToEndpoints}
          wallThickness={activeWallThickness}
        />
      </Stage>

      {/* Inline floating text-note popover */}
      {textDraftPos && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (textInputValue.trim()) {
              const id = addAnnotation({
                text: textInputValue.trim(),
                x: textDraftPos.x,
                y: textDraftPos.y,
                fontSize: 14,
                color: "#0f172a",
              });
              select({ type: "annotation", id });
            }
            setTextDraftPos(null);
            setTextInputValue("");
            setActiveTool("select");
          }}
          className="absolute z-20 flex items-center gap-2 rounded-lg border bg-popover p-2 shadow-lg"
          style={{
            left: Math.min(size.width - 260, Math.max(12, textDraftPos.x * zoom + panX)),
            top: Math.min(size.height - 60, Math.max(12, textDraftPos.y * zoom + panY)),
          }}
        >
          <input
            type="text"
            autoFocus
            value={textInputValue}
            onChange={(e) => setTextInputValue(e.target.value)}
            placeholder="Label text..."
            aria-label="Floor plan label text"
            className="h-8 w-44 rounded border bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            type="submit"
            className="h-8 rounded bg-primary px-2.5 text-xs font-medium text-primary-foreground"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => setTextDraftPos(null)}
            className="h-8 rounded border px-2 text-xs"
          >
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}

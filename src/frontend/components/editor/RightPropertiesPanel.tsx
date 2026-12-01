"use client";

import React from "react";
import { Copy, RotateCw, Trash2 } from "lucide-react";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { useEditorStore } from "@/frontend/store/editor-store";
import { useSelectionStore } from "@/frontend/store/selection-store";
import { computePlanStats, wallLength } from "@/lib/geometry";
import { formatAreaFromSqCm, formatLength } from "@/lib/units";
import { ROOM_CATEGORY_META } from "@/shared/constants";
import type { DoorSwing, RoomCategory } from "@/shared/types/floor-plan";

export function RightPropertiesPanel() {
  const floorPlan = useEditorStore((s) => s.floorPlan);
  const updateSettings = useEditorStore((s) => s.updateSettings);
  const setLevelName = useEditorStore((s) => s.setLevelName);
  const updateWall = useEditorStore((s) => s.updateWall);
  const updateRoom = useEditorStore((s) => s.updateRoom);
  const updateDoor = useEditorStore((s) => s.updateDoor);
  const updateWindow = useEditorStore((s) => s.updateWindow);
  const updateFurniture = useEditorStore((s) => s.updateFurniture);
  const updateAnnotation = useEditorStore((s) => s.updateAnnotation);
  const deleteEntity = useEditorStore((s) => s.deleteEntity);
  const duplicateEntity = useEditorStore((s) => s.duplicateEntity);

  const selected = useSelectionStore((s) => s.selected);
  const stats = computePlanStats(floorPlan);

  const selectedWall =
    selected?.type === "wall"
      ? floorPlan.walls.find((w) => w.id === selected.id)
      : undefined;
  const selectedRoom =
    selected?.type === "room"
      ? floorPlan.rooms.find((r) => r.id === selected.id)
      : undefined;
  const selectedDoor =
    selected?.type === "door"
      ? floorPlan.doors.find((d) => d.id === selected.id)
      : undefined;
  const selectedWindow =
    selected?.type === "window"
      ? floorPlan.windows.find((w) => w.id === selected.id)
      : undefined;
  const selectedFurniture =
    selected?.type === "furniture"
      ? floorPlan.furniture.find((f) => f.id === selected.id)
      : undefined;
  const selectedAnnotation =
    selected?.type === "annotation"
      ? floorPlan.annotations.find((a) => a.id === selected.id)
      : undefined;
  const selectedMeasurement =
    selected?.type === "measurement"
      ? floorPlan.measurements.find((m) => m.id === selected.id)
      : undefined;

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-l bg-background overflow-y-auto p-3.5 text-xs space-y-4">
      {!selected && (
        <>
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Plan Overview
            </h2>
            <div className="space-y-2">
              <label className="block space-y-1">
                <span className="text-muted-foreground">Level / Floor Name</span>
                <Input
                  value={floorPlan.levelName}
                  onChange={(e) => setLevelName(e.target.value)}
                  className="h-8 text-xs"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border p-2.5">
              <p className="text-[11px] text-muted-foreground">Total Area</p>
              <p className="text-base font-bold">{stats.totalAreaSqM} m²</p>
            </div>
            <div className="rounded-lg border p-2.5">
              <p className="text-[11px] text-muted-foreground">Rooms</p>
              <p className="text-base font-bold">{stats.roomCount}</p>
            </div>
            <div className="rounded-lg border p-2.5">
              <p className="text-[11px] text-muted-foreground">Walls</p>
              <p className="text-base font-bold">{stats.wallCount}</p>
            </div>
            <div className="rounded-lg border p-2.5">
              <p className="text-[11px] text-muted-foreground">Fixtures</p>
              <p className="text-base font-bold">
                {stats.furnitureCount + stats.doorCount + stats.windowCount}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 border-t pt-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Canvas & Snapping
            </h2>
            <label className="block space-y-1">
              <span className="text-muted-foreground">Grid Step (cm)</span>
              <select
                value={floorPlan.settings.gridSize}
                onChange={(e) =>
                  updateSettings({ gridSize: Number(e.target.value) })
                }
                className="h-8 w-full rounded border bg-background px-2 text-xs"
              >
                <option value={10}>10 cm (Fine)</option>
                <option value={25}>25 cm (Standard)</option>
                <option value={50}>50 cm (Coarse)</option>
                <option value={100}>100 cm (1 m)</option>
              </select>
            </label>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span>Snap to Wall Endpoints</span>
              <input
                type="checkbox"
                checked={floorPlan.settings.snapToEndpoints}
                onChange={(e) =>
                  updateSettings({ snapToEndpoints: e.target.checked })
                }
                className="accent-primary"
              />
            </label>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span>Snap to Grid</span>
              <input
                type="checkbox"
                checked={floorPlan.settings.snapToGrid}
                onChange={(e) =>
                  updateSettings({ snapToGrid: e.target.checked })
                }
                className="accent-primary"
              />
            </label>
          </div>
        </>
      )}

      {selectedWall && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider">
              Wall Properties
            </h2>
            <Button
              type="button"
              variant="destructive"
              size="icon-xs"
              onClick={() => deleteEntity({ type: "wall", id: selectedWall.id })}
              title="Delete wall"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>

          <div className="rounded-md bg-muted/50 p-2 font-mono text-xs">
            Length: {formatLength(wallLength(selectedWall), floorPlan.settings.unit)} (
            {Math.round(wallLength(selectedWall))} cm)
          </div>

          <label className="block space-y-1">
            <span className="text-muted-foreground">Set Length (cm)</span>
            <Input
              type="number"
              min={10}
              max={5000}
              value={Math.round(wallLength(selectedWall))}
              onChange={(e) => {
                const newLen = Math.max(10, Number(e.target.value) || 10);
                const curLen = wallLength(selectedWall) || 1;
                const ux = (selectedWall.x2 - selectedWall.x1) / curLen;
                const uy = (selectedWall.y2 - selectedWall.y1) / curLen;
                updateWall(
                  selectedWall.id,
                  {
                    x2: Math.round(selectedWall.x1 + ux * newLen),
                    y2: Math.round(selectedWall.y1 + uy * newLen),
                  },
                  true
                );
              }}
              className="h-8 text-xs"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-muted-foreground">Thickness (cm)</span>
            <Input
              type="number"
              min={5}
              max={80}
              value={selectedWall.thickness}
              onChange={(e) =>
                updateWall(
                  selectedWall.id,
                  { thickness: Math.max(5, Number(e.target.value) || 15) },
                  true
                )
              }
              className="h-8 text-xs"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-muted-foreground">Wall Color</span>
            <input
              type="color"
              value={selectedWall.color || "#1e293b"}
              onChange={(e) =>
                updateWall(selectedWall.id, { color: e.target.value }, true)
              }
              className="h-8 w-full rounded border p-0.5 cursor-pointer"
            />
          </label>
        </div>
      )}

      {selectedRoom && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider">
              Room Zone
            </h2>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={() => duplicateEntity({ type: "room", id: selectedRoom.id })}
                title="Duplicate room"
              >
                <Copy className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="icon-xs"
                onClick={() => deleteEntity({ type: "room", id: selectedRoom.id })}
                title="Delete room"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>

          <div className="rounded-md bg-muted/50 p-2 font-mono text-xs">
            Area:{" "}
            {formatAreaFromSqCm(
              selectedRoom.width * selectedRoom.height,
              floorPlan.settings.unit
            )}
          </div>

          <label className="block space-y-1">
            <span className="text-muted-foreground">Room Label</span>
            <Input
              value={selectedRoom.name}
              onChange={(e) =>
                updateRoom(selectedRoom.id, { name: e.target.value })
              }
              className="h-8 text-xs"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-muted-foreground">Category</span>
            <select
              value={selectedRoom.category}
              onChange={(e) => {
                const cat = e.target.value as RoomCategory;
                updateRoom(
                  selectedRoom.id,
                  {
                    category: cat,
                    fill: ROOM_CATEGORY_META[cat].defaultFill,
                  },
                  true
                );
              }}
              className="h-8 w-full rounded border bg-background px-2 text-xs"
            >
              {Object.entries(ROOM_CATEGORY_META).map(([key, meta]) => (
                <option key={key} value={key}>
                  {meta.label}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <span className="text-muted-foreground">Width (cm)</span>
              <Input
                type="number"
                min={40}
                value={Math.round(selectedRoom.width)}
                onChange={(e) =>
                  updateRoom(
                    selectedRoom.id,
                    { width: Math.max(40, Number(e.target.value) || 40) },
                    true
                  )
                }
                className="h-8 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-muted-foreground">Depth (cm)</span>
              <Input
                type="number"
                min={40}
                value={Math.round(selectedRoom.height)}
                onChange={(e) =>
                  updateRoom(
                    selectedRoom.id,
                    { height: Math.max(40, Number(e.target.value) || 40) },
                    true
                  )
                }
                className="h-8 text-xs"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-muted-foreground">Zone Tint</span>
            <input
              type="color"
              value={selectedRoom.fill}
              onChange={(e) =>
                updateRoom(selectedRoom.id, { fill: e.target.value }, true)
              }
              className="h-8 w-full rounded border p-0.5 cursor-pointer"
            />
          </label>
        </div>
      )}

      {selectedDoor && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider">
              Door Properties
            </h2>
            <Button
              type="button"
              variant="destructive"
              size="icon-xs"
              onClick={() => deleteEntity({ type: "door", id: selectedDoor.id })}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>

          <label className="block space-y-1">
            <span className="text-muted-foreground">Width (cm)</span>
            <Input
              type="number"
              min={50}
              max={240}
              value={selectedDoor.width}
              onChange={(e) =>
                updateDoor(
                  selectedDoor.id,
                  { width: Math.max(50, Number(e.target.value) || 90) },
                  true
                )
              }
              className="h-8 text-xs"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-muted-foreground">Swing Direction</span>
            <select
              value={selectedDoor.swing}
              onChange={(e) =>
                updateDoor(
                  selectedDoor.id,
                  { swing: e.target.value as DoorSwing },
                  true
                )
              }
              className="h-8 w-full rounded border bg-background px-2 text-xs"
            >
              <option value="left-in">Left Inward</option>
              <option value="left-out">Left Outward</option>
              <option value="right-in">Right Inward</option>
              <option value="right-out">Right Outward</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-muted-foreground">
              Angle ({selectedDoor.angle}°)
            </span>
            <input
              type="range"
              min={0}
              max={345}
              step={15}
              value={((selectedDoor.angle % 360) + 360) % 360}
              onChange={(e) =>
                updateDoor(selectedDoor.id, { angle: Number(e.target.value) })
              }
              className="w-full accent-primary"
            />
          </label>
        </div>
      )}

      {selectedWindow && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider">
              Window Properties
            </h2>
            <Button
              type="button"
              variant="destructive"
              size="icon-xs"
              onClick={() =>
                deleteEntity({ type: "window", id: selectedWindow.id })
              }
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>

          <label className="block space-y-1">
            <span className="text-muted-foreground">Width (cm)</span>
            <Input
              type="number"
              min={40}
              max={400}
              value={selectedWindow.width}
              onChange={(e) =>
                updateWindow(
                  selectedWindow.id,
                  { width: Math.max(40, Number(e.target.value) || 120) },
                  true
                )
              }
              className="h-8 text-xs"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-muted-foreground">
              Angle ({selectedWindow.angle}°)
            </span>
            <input
              type="range"
              min={0}
              max={345}
              step={15}
              value={((selectedWindow.angle % 360) + 360) % 360}
              onChange={(e) =>
                updateWindow(selectedWindow.id, {
                  angle: Number(e.target.value),
                })
              }
              className="w-full accent-primary"
            />
          </label>
        </div>
      )}

      {selectedFurniture && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider">
              Furniture
            </h2>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={() =>
                  duplicateEntity({
                    type: "furniture",
                    id: selectedFurniture.id,
                  })
                }
                title="Duplicate"
              >
                <Copy className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="icon-xs"
                onClick={() =>
                  deleteEntity({ type: "furniture", id: selectedFurniture.id })
                }
                title="Delete"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-muted-foreground">Label</span>
            <Input
              value={selectedFurniture.label}
              onChange={(e) =>
                updateFurniture(selectedFurniture.id, { label: e.target.value })
              }
              className="h-8 text-xs"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <span className="text-muted-foreground">Width (cm)</span>
              <Input
                type="number"
                min={20}
                value={selectedFurniture.width}
                onChange={(e) =>
                  updateFurniture(
                    selectedFurniture.id,
                    { width: Math.max(20, Number(e.target.value) || 50) },
                    true
                  )
                }
                className="h-8 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-muted-foreground">Depth (cm)</span>
              <Input
                type="number"
                min={20}
                value={selectedFurniture.depth}
                onChange={(e) =>
                  updateFurniture(
                    selectedFurniture.id,
                    { depth: Math.max(20, Number(e.target.value) || 50) },
                    true
                  )
                }
                className="h-8 text-xs"
              />
            </label>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                Rotation ({selectedFurniture.rotation}°)
              </span>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() =>
                  updateFurniture(
                    selectedFurniture.id,
                    { rotation: (selectedFurniture.rotation + 90) % 360 },
                    true
                  )
                }
              >
                <RotateCw className="size-3" /> +90°
              </Button>
            </div>
            <input
              type="range"
              min={0}
              max={345}
              step={15}
              value={((selectedFurniture.rotation % 360) + 360) % 360}
              onChange={(e) =>
                updateFurniture(selectedFurniture.id, {
                  rotation: Number(e.target.value),
                })
              }
              className="w-full accent-primary"
            />
          </div>

          <label className="block space-y-1">
            <span className="text-muted-foreground">Accent Color</span>
            <input
              type="color"
              value={selectedFurniture.color}
              onChange={(e) =>
                updateFurniture(
                  selectedFurniture.id,
                  { color: e.target.value },
                  true
                )
              }
              className="h-8 w-full rounded border p-0.5 cursor-pointer"
            />
          </label>
        </div>
      )}

      {selectedAnnotation && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider">
              Text Annotation
            </h2>
            <Button
              type="button"
              variant="destructive"
              size="icon-xs"
              onClick={() =>
                deleteEntity({ type: "annotation", id: selectedAnnotation.id })
              }
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
          <label className="block space-y-1">
            <span className="text-muted-foreground">Text</span>
            <Input
              value={selectedAnnotation.text}
              onChange={(e) =>
                updateAnnotation(selectedAnnotation.id, {
                  text: e.target.value,
                })
              }
              className="h-8 text-xs"
            />
          </label>
        </div>
      )}

      {selectedMeasurement && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider">
              Measurement
            </h2>
            <Button
              type="button"
              variant="destructive"
              size="icon-xs"
              onClick={() =>
                deleteEntity({
                  type: "measurement",
                  id: selectedMeasurement.id,
                })
              }
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
          <p className="text-muted-foreground">
            Click delete to remove this dimension line.
          </p>
        </div>
      )}
    </aside>
  );
}

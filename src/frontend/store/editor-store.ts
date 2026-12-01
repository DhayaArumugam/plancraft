import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type {
  AnnotationItem,
  CanvasSettings,
  DoorItem,
  EditorTool,
  FloorPlanData,
  FurnitureItem,
  MeasurementItem,
  RoomItem,
  SelectionTarget,
  WallItem,
  WindowItem,
} from "@/shared/types/floor-plan";
import type { ProjectDTO } from "@/shared/types/project";
import {
  createEmptyFloorPlan,
  FURNITURE_PRESETS,
  WALL_DEFAULT_HEIGHT,
  WALL_DEFAULT_THICKNESS,
  type FurniturePreset,
} from "@/shared/constants";
import { createClientId } from "@/lib/validation";
import { useHistoryStore } from "./history-store";
import { useSelectionStore } from "./selection-store";

export type SaveStatus = "saved" | "saving" | "unsaved" | "error";

interface EditorState {
  project: ProjectDTO | null;
  floorPlan: FloorPlanData;
  activeTool: EditorTool;
  activeWallThickness: number;
  activeFurniturePreset: FurniturePreset;
  zoom: number;
  panX: number;
  panY: number;
  autoSave: boolean;
  saveStatus: SaveStatus;
  lastSavedAt: string | null;
  errorMessage: string | null;

  loadProjectPlan: (project: ProjectDTO, floorPlan: FloorPlanData) => void;
  setProjectMeta: (project: ProjectDTO) => void;
  setActiveTool: (tool: EditorTool) => void;
  setActiveWallThickness: (thickness: number) => void;
  setActiveFurniturePreset: (preset: FurniturePreset) => void;
  setViewport: (zoom: number, panX: number, panY: number) => void;
  setZoom: (zoom: number) => void;
  resetViewport: () => void;
  setAutoSave: (enabled: boolean) => void;
  setSaveStatus: (status: SaveStatus, errorMessage?: string | null) => void;

  updateSettings: (patch: Partial<CanvasSettings>) => void;
  setLevelName: (name: string) => void;

  addWall: (wall: Omit<WallItem, "id" | "height" | "color"> & Partial<Pick<WallItem, "height" | "color">>) => string;
  updateWall: (id: string, patch: Partial<WallItem>, recordHistory?: boolean) => void;

  addRoom: (room: Omit<RoomItem, "id">) => string;
  updateRoom: (id: string, patch: Partial<RoomItem>, recordHistory?: boolean) => void;

  addDoor: (door: Omit<DoorItem, "id">) => string;
  updateDoor: (id: string, patch: Partial<DoorItem>, recordHistory?: boolean) => void;

  addWindow: (win: Omit<WindowItem, "id">) => string;
  updateWindow: (id: string, patch: Partial<WindowItem>, recordHistory?: boolean) => void;

  addFurniture: (item: Omit<FurnitureItem, "id">) => string;
  updateFurniture: (id: string, patch: Partial<FurnitureItem>, recordHistory?: boolean) => void;

  addAnnotation: (item: Omit<AnnotationItem, "id">) => string;
  updateAnnotation: (id: string, patch: Partial<AnnotationItem>, recordHistory?: boolean) => void;

  addMeasurement: (item: Omit<MeasurementItem, "id">) => string;

  deleteEntity: (target: SelectionTarget) => void;
  duplicateEntity: (target: SelectionTarget) => SelectionTarget | null;
  clearCanvas: () => void;

  undo: () => void;
  redo: () => void;
  recordSnapshot: () => void;
}

export const useEditorStore = create<EditorState>()(
  immer((set, get) => ({
    project: null,
    floorPlan: createEmptyFloorPlan(),
    activeTool: "select",
    activeWallThickness: WALL_DEFAULT_THICKNESS,
    activeFurniturePreset: FURNITURE_PRESETS[0],
    zoom: 0.72,
    panX: 80,
    panY: 60,
    autoSave: true,
    saveStatus: "saved",
    lastSavedAt: null,
    errorMessage: null,

    loadProjectPlan: (project, floorPlan) => {
      useHistoryStore.getState().clear();
      useSelectionStore.getState().clearSelection();
      set((state) => {
        state.project = project;
        state.floorPlan = structuredClone(floorPlan);
        state.saveStatus = "saved";
        state.lastSavedAt = project.lastSavedAt;
        state.errorMessage = null;
      });
    },

    setProjectMeta: (project) =>
      set((state) => {
        state.project = project;
        state.lastSavedAt = project.lastSavedAt;
      }),

    setActiveTool: (tool) => {
      useSelectionStore.getState().setDraft(null, null);
      set((state) => {
        state.activeTool = tool;
      });
    },

    setActiveWallThickness: (thickness) =>
      set((state) => {
        state.activeWallThickness = thickness;
      }),

    setActiveFurniturePreset: (preset) =>
      set((state) => {
        state.activeFurniturePreset = preset;
        state.activeTool = "furniture";
      }),

    setViewport: (zoom, panX, panY) =>
      set((state) => {
        state.zoom = Math.max(0.2, Math.min(3, zoom));
        state.panX = panX;
        state.panY = panY;
      }),

    setZoom: (zoom) =>
      set((state) => {
        state.zoom = Math.max(0.2, Math.min(3, zoom));
      }),

    resetViewport: () =>
      set((state) => {
        state.zoom = 0.72;
        state.panX = 80;
        state.panY = 60;
      }),

    setAutoSave: (enabled) =>
      set((state) => {
        state.autoSave = enabled;
      }),

    setSaveStatus: (status, errorMessage = null) =>
      set((state) => {
        state.saveStatus = status;
        state.errorMessage = errorMessage;
        if (status === "saved") {
          state.lastSavedAt = new Date().toISOString();
        }
      }),

    recordSnapshot: () => {
      useHistoryStore.getState().push(get().floorPlan);
    },

    updateSettings: (patch) =>
      set((state) => {
        Object.assign(state.floorPlan.settings, patch);
        state.saveStatus = "unsaved";
      }),

    setLevelName: (name) =>
      set((state) => {
        state.floorPlan.levelName = name;
        state.saveStatus = "unsaved";
      }),

    addWall: (wall) => {
      useHistoryStore.getState().push(get().floorPlan);
      const id = createClientId("wall");
      set((state) => {
        state.floorPlan.walls.push({
          height: WALL_DEFAULT_HEIGHT,
          color: "#1e293b",
          ...wall,
          id,
        });
        state.saveStatus = "unsaved";
      });
      return id;
    },

    updateWall: (id, patch, recordHistory = false) => {
      if (recordHistory) useHistoryStore.getState().push(get().floorPlan);
      set((state) => {
        const target = state.floorPlan.walls.find((w) => w.id === id);
        if (target) {
          Object.assign(target, patch);
          state.saveStatus = "unsaved";
        }
      });
    },

    addRoom: (room) => {
      useHistoryStore.getState().push(get().floorPlan);
      const id = createClientId("room");
      set((state) => {
        state.floorPlan.rooms.push({ ...room, id });
        state.saveStatus = "unsaved";
      });
      return id;
    },

    updateRoom: (id, patch, recordHistory = false) => {
      if (recordHistory) useHistoryStore.getState().push(get().floorPlan);
      set((state) => {
        const target = state.floorPlan.rooms.find((r) => r.id === id);
        if (target) {
          Object.assign(target, patch);
          state.saveStatus = "unsaved";
        }
      });
    },

    addDoor: (door) => {
      useHistoryStore.getState().push(get().floorPlan);
      const id = createClientId("door");
      set((state) => {
        state.floorPlan.doors.push({ ...door, id });
        state.saveStatus = "unsaved";
      });
      return id;
    },

    updateDoor: (id, patch, recordHistory = false) => {
      if (recordHistory) useHistoryStore.getState().push(get().floorPlan);
      set((state) => {
        const target = state.floorPlan.doors.find((d) => d.id === id);
        if (target) {
          Object.assign(target, patch);
          state.saveStatus = "unsaved";
        }
      });
    },

    addWindow: (win) => {
      useHistoryStore.getState().push(get().floorPlan);
      const id = createClientId("win");
      set((state) => {
        state.floorPlan.windows.push({ ...win, id });
        state.saveStatus = "unsaved";
      });
      return id;
    },

    updateWindow: (id, patch, recordHistory = false) => {
      if (recordHistory) useHistoryStore.getState().push(get().floorPlan);
      set((state) => {
        const target = state.floorPlan.windows.find((w) => w.id === id);
        if (target) {
          Object.assign(target, patch);
          state.saveStatus = "unsaved";
        }
      });
    },

    addFurniture: (item) => {
      useHistoryStore.getState().push(get().floorPlan);
      const id = createClientId("furn");
      set((state) => {
        state.floorPlan.furniture.push({ ...item, id });
        state.saveStatus = "unsaved";
      });
      return id;
    },

    updateFurniture: (id, patch, recordHistory = false) => {
      if (recordHistory) useHistoryStore.getState().push(get().floorPlan);
      set((state) => {
        const target = state.floorPlan.furniture.find((f) => f.id === id);
        if (target) {
          Object.assign(target, patch);
          state.saveStatus = "unsaved";
        }
      });
    },

    addAnnotation: (item) => {
      useHistoryStore.getState().push(get().floorPlan);
      const id = createClientId("note");
      set((state) => {
        state.floorPlan.annotations.push({ ...item, id });
        state.saveStatus = "unsaved";
      });
      return id;
    },

    updateAnnotation: (id, patch, recordHistory = false) => {
      if (recordHistory) useHistoryStore.getState().push(get().floorPlan);
      set((state) => {
        const target = state.floorPlan.annotations.find((a) => a.id === id);
        if (target) {
          Object.assign(target, patch);
          state.saveStatus = "unsaved";
        }
      });
    },

    addMeasurement: (item) => {
      useHistoryStore.getState().push(get().floorPlan);
      const id = createClientId("meas");
      set((state) => {
        state.floorPlan.measurements.push({ ...item, id });
        state.saveStatus = "unsaved";
      });
      return id;
    },

    deleteEntity: (target) => {
      useHistoryStore.getState().push(get().floorPlan);
      set((state) => {
        const fp = state.floorPlan;
        switch (target.type) {
          case "wall":
            fp.walls = fp.walls.filter((w) => w.id !== target.id);
            break;
          case "room":
            fp.rooms = fp.rooms.filter((r) => r.id !== target.id);
            break;
          case "door":
            fp.doors = fp.doors.filter((d) => d.id !== target.id);
            break;
          case "window":
            fp.windows = fp.windows.filter((w) => w.id !== target.id);
            break;
          case "furniture":
            fp.furniture = fp.furniture.filter((f) => f.id !== target.id);
            break;
          case "annotation":
            fp.annotations = fp.annotations.filter((a) => a.id !== target.id);
            break;
          case "measurement":
            fp.measurements = fp.measurements.filter((m) => m.id !== target.id);
            break;
        }
        state.saveStatus = "unsaved";
      });
      useSelectionStore.getState().select(null);
    },

    duplicateEntity: (target) => {
      const fp = get().floorPlan;
      if (target.type === "furniture") {
        const src = fp.furniture.find((f) => f.id === target.id);
        if (!src) return null;
        const { id: _ignored, ...rest } = src;
        void _ignored;
        const newId = get().addFurniture({
          ...rest,
          x: src.x + 30,
          y: src.y + 30,
        });
        const next: SelectionTarget = { type: "furniture", id: newId };
        useSelectionStore.getState().select(next);
        return next;
      }
      if (target.type === "room") {
        const src = fp.rooms.find((r) => r.id === target.id);
        if (!src) return null;
        const { id: _ignored, ...rest } = src;
        void _ignored;
        const newId = get().addRoom({
          ...rest,
          name: `${src.name} Copy`,
          x: src.x + 40,
          y: src.y + 40,
        });
        const next: SelectionTarget = { type: "room", id: newId };
        useSelectionStore.getState().select(next);
        return next;
      }
      return null;
    },

    clearCanvas: () => {
      useHistoryStore.getState().push(get().floorPlan);
      set((state) => {
        const currentSettings = state.floorPlan.settings;
        const currentLevel = state.floorPlan.levelName;
        state.floorPlan = {
          ...createEmptyFloorPlan(currentLevel),
          settings: currentSettings,
        };
        state.saveStatus = "unsaved";
      });
      useSelectionStore.getState().clearSelection();
    },

    undo: () => {
      const prev = useHistoryStore.getState().stepBack(get().floorPlan);
      if (!prev) return;
      useSelectionStore.getState().select(null);
      set((state) => {
        state.floorPlan = prev;
        state.saveStatus = "unsaved";
      });
    },

    redo: () => {
      const next = useHistoryStore.getState().stepForward(get().floorPlan);
      if (!next) return;
      useSelectionStore.getState().select(null);
      set((state) => {
        state.floorPlan = next;
        state.saveStatus = "unsaved";
      });
    },
  }))
);

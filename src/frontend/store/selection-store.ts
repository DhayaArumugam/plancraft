import { create } from "zustand";
import type { Point2D, SelectionTarget } from "@/shared/types/floor-plan";

interface SelectionState {
  selected: SelectionTarget | null;
  hovered: SelectionTarget | null;
  pointerWorld: Point2D;
  snapKind: "endpoint" | "grid" | "none";
  draftStart: Point2D | null;
  draftCurrent: Point2D | null;
  select: (target: SelectionTarget | null) => void;
  setHovered: (target: SelectionTarget | null) => void;
  setPointerWorld: (
    point: Point2D,
    snapKind?: "endpoint" | "grid" | "none"
  ) => void;
  setDraft: (start: Point2D | null, current: Point2D | null) => void;
  clearSelection: () => void;
}

export const useSelectionStore = create<SelectionState>((set) => ({
  selected: null,
  hovered: null,
  pointerWorld: { x: 0, y: 0 },
  snapKind: "none",
  draftStart: null,
  draftCurrent: null,

  select: (target) => set({ selected: target }),
  setHovered: (target) => set({ hovered: target }),
  setPointerWorld: (point, snapKind = "none") =>
    set({ pointerWorld: point, snapKind }),
  setDraft: (start, current) => set({ draftStart: start, draftCurrent: current }),
  clearSelection: () => set({ selected: null, draftStart: null, draftCurrent: null }),
}));

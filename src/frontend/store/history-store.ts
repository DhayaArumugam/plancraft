import { create } from "zustand";
import type { FloorPlanData } from "@/shared/types/floor-plan";

const MAX_HISTORY = 50;

interface HistoryState {
  past: FloorPlanData[];
  future: FloorPlanData[];
  push: (snapshot: FloorPlanData) => void;
  stepBack: (current: FloorPlanData) => FloorPlanData | null;
  stepForward: (current: FloorPlanData) => FloorPlanData | null;
  clear: () => void;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  past: [],
  future: [],

  push: (snapshot) =>
    set((state) => ({
      past: [...state.past.slice(-(MAX_HISTORY - 1)), structuredClone(snapshot)],
      future: [],
    })),

  stepBack: (current) => {
    const { past, future } = get();
    if (past.length === 0) return null;
    const previous = past[past.length - 1];
    set({
      past: past.slice(0, -1),
      future: [structuredClone(current), ...future.slice(0, MAX_HISTORY - 1)],
    });
    return structuredClone(previous);
  },

  stepForward: (current) => {
    const { past, future } = get();
    if (future.length === 0) return null;
    const next = future[0];
    set({
      past: [...past.slice(-(MAX_HISTORY - 1)), structuredClone(current)],
      future: future.slice(1),
    });
    return structuredClone(next);
  },

  clear: () => set({ past: [], future: [] }),
}));

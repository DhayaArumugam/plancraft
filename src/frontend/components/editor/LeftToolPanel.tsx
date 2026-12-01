"use client";

import React, { useMemo, useState } from "react";
import {
  Armchair,
  DoorOpen,
  Hand,
  MousePointer2,
  PenLine,
  Ruler,
  Search,
  Square,
  Type,
  AppWindow,
} from "lucide-react";
import { Input } from "@/frontend/components/ui/input";
import { useEditorStore } from "@/frontend/store/editor-store";
import { FURNITURE_PRESETS } from "@/shared/constants";
import type { EditorTool, FurnitureCategory } from "@/shared/types/floor-plan";

const TOOLS: {
  id: EditorTool;
  label: string;
  shortcut: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "select", label: "Select", shortcut: "V", icon: MousePointer2 },
  { id: "pan", label: "Pan", shortcut: "H", icon: Hand },
  { id: "wall", label: "Wall", shortcut: "W", icon: PenLine },
  { id: "room", label: "Room", shortcut: "R", icon: Square },
  { id: "door", label: "Door", shortcut: "D", icon: DoorOpen },
  { id: "window", label: "Window", shortcut: "N", icon: AppWindow },
  { id: "measure", label: "Measure", shortcut: "M", icon: Ruler },
  { id: "text", label: "Label", shortcut: "T", icon: Type },
];

const CATEGORIES: { id: "all" | FurnitureCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "living", label: "Living" },
  { id: "bedroom", label: "Bed" },
  { id: "kitchen", label: "Kitchen" },
  { id: "bathroom", label: "Bath" },
  { id: "dining", label: "Dining" },
  { id: "office", label: "Office" },
];

export function LeftToolPanel() {
  const activeTool = useEditorStore((s) => s.activeTool);
  const setActiveTool = useEditorStore((s) => s.setActiveTool);
  const activeFurniturePreset = useEditorStore((s) => s.activeFurniturePreset);
  const setActiveFurniturePreset = useEditorStore(
    (s) => s.setActiveFurniturePreset
  );

  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<"all" | FurnitureCategory>("all");

  const filteredPresets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FURNITURE_PRESETS.filter((item) => {
      if (cat !== "all" && item.category !== cat) return false;
      if (q && !item.label.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [cat, query]);

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r bg-background overflow-hidden">
      {/* Architecture Tools */}
      <div className="p-3 border-b">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Drafting Tools
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActiveTool(tool.id)}
                className={`flex items-center justify-between rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background hover:bg-muted text-foreground"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Icon className="size-3.5" />
                  {tool.label}
                </span>
                <kbd
                  className={`rounded px-1 text-[10px] font-mono ${
                    active
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {tool.shortcut}
                </kbd>
              </button>
            );
          })}
        </div>
      </div>

      {/* Furniture & Fixtures */}
      <div className="flex flex-1 flex-col min-h-0 p-3">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Armchair className="size-3.5" />
            Furniture & Fixtures
          </p>
        </div>

        <search className="mb-2">
          <div className="relative">
            <Search className="absolute left-2 top-2 size-3.5 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter items..."
              aria-label="Filter furniture"
              className="h-7.5 pl-7 text-xs"
            />
          </div>
        </search>

        <div className="flex flex-wrap gap-1 mb-2.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                cat === c.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto space-y-1 pr-1">
          {filteredPresets.map((preset) => {
            const isSelected =
              activeTool === "furniture" &&
              activeFurniturePreset.kind === preset.kind;
            return (
              <button
                key={preset.kind}
                type="button"
                onClick={() => setActiveFurniturePreset(preset)}
                className={`w-full flex items-center justify-between rounded-md border px-2.5 py-2 text-left text-xs transition-colors ${
                  isSelected
                    ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary"
                    : "hover:bg-muted/60"
                }`}
              >
                <span className="font-medium truncate">{preset.label}</span>
                <span className="text-[10px] text-muted-foreground font-mono shrink-0 ml-2">
                  {preset.width}×{preset.depth}
                </span>
              </button>
            );
          })}
          {filteredPresets.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-4">
              No matching fixtures.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}

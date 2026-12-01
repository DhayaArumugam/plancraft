"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Download,
  History,
  Loader2,
  Redo2,
  RotateCcw,
  Save,
  Sparkles,
  Undo2,
} from "lucide-react";
import { Button } from "@/frontend/components/ui/button";
import { Badge } from "@/frontend/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/frontend/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/frontend/components/ui/dropdown-menu";
import { Input } from "@/frontend/components/ui/input";
import { useEditorStore } from "@/frontend/store/editor-store";
import { useHistoryStore } from "@/frontend/store/history-store";
import { projectService } from "@/frontend/services/project.service";
import type { ProjectVersionDTO } from "@/shared/types/project";

interface EditorHeaderProps {
  versions: ProjectVersionDTO[];
  onSave: (options?: {
    createVersion?: boolean;
    versionLabel?: string;
  }) => Promise<boolean>;
  onRestoreVersion: (versionId: string) => Promise<void>;
  onExportPng: () => void;
  onExportSvg: () => void;
  onExportJson: () => void;
}

export function EditorHeader({
  versions,
  onSave,
  onRestoreVersion,
  onExportPng,
  onExportSvg,
  onExportJson,
}: EditorHeaderProps) {
  const project = useEditorStore((s) => s.project);
  const setProjectMeta = useEditorStore((s) => s.setProjectMeta);
  const saveStatus = useEditorStore((s) => s.saveStatus);
  const autoSave = useEditorStore((s) => s.autoSave);
  const setAutoSave = useEditorStore((s) => s.setAutoSave);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  const canUndo = useHistoryStore((s) => s.past.length > 0);
  const canRedo = useHistoryStore((s) => s.future.length > 0);

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [snapshotOpen, setSnapshotOpen] = useState(false);
  const [snapshotLabel, setSnapshotLabel] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const commitName = async () => {
    setEditingName(false);
    if (!project || !nameDraft.trim() || nameDraft.trim() === project.name) {
      return;
    }
    const updated = await projectService.update(project.id, {
      name: nameDraft.trim(),
    });
    setProjectMeta(updated);
  };

  return (
    <header className="flex h-13 shrink-0 items-center justify-between border-b bg-background px-3 gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <Link
          href="/projects"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium hover:bg-muted transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span className="hidden sm:inline">Projects</span>
        </Link>

        <div className="h-5 w-px bg-border" />

        {editingName ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commitName();
            }}
            className="flex items-center gap-1"
          >
            <Input
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onBlur={commitName}
              autoFocus
              aria-label="Project name"
              className="h-8 w-52 text-sm font-medium"
            />
          </form>
        ) : (
          <button
            type="button"
            onClick={() => {
              setNameDraft(project?.name ?? "");
              setEditingName(true);
            }}
            title="Click to rename project"
            className="truncate max-w-[220px] sm:max-w-[300px] rounded px-2 py-1 text-sm font-semibold hover:bg-muted text-left"
          >
            {project?.name ?? "Loading project..."}
          </button>
        )}

        <Badge
          variant={
            saveStatus === "error"
              ? "destructive"
              : saveStatus === "unsaved"
                ? "secondary"
                : "outline"
          }
          className="hidden md:inline-flex gap-1 text-[11px]"
        >
          {saveStatus === "saving" && <Loader2 className="size-3 animate-spin" />}
          {saveStatus === "saved" && <Check className="size-3 text-emerald-600" />}
          {saveStatus === "saving"
            ? "Saving..."
            : saveStatus === "saved"
              ? "Saved"
              : saveStatus === "unsaved"
                ? "Unsaved"
                : "Save failed"}
        </Badge>
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={undo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="size-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={redo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
        >
          <Redo2 className="size-4" />
        </Button>

        <div className="hidden sm:block h-5 w-px bg-border mx-1" />

        <label className="hidden lg:flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer mr-1">
          <input
            type="checkbox"
            checked={autoSave}
            onChange={(e) => setAutoSave(e.target.checked)}
            className="rounded border-input accent-primary"
          />
          Auto-save
        </label>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onSave()}
          disabled={saveStatus === "saving"}
        >
          <Save className="size-3.5" />
          <span className="hidden sm:inline">Save</span>
        </Button>

        {/* Version Snapshot */}
        <Dialog open={snapshotOpen} onOpenChange={setSnapshotOpen}>
          <DialogTrigger
            render={
              <Button type="button" variant="outline" size="sm">
                <Sparkles className="size-3.5" />
                <span className="hidden md:inline">Snapshot</span>
              </Button>
            }
          />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save Version Snapshot</DialogTitle>
              <DialogDescription>
                Create a named checkpoint in MongoDB/history so you can restore
                this layout anytime.
              </DialogDescription>
            </DialogHeader>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await onSave({
                  createVersion: true,
                  versionLabel:
                    snapshotLabel.trim() ||
                    `Checkpoint ${new Date().toLocaleTimeString()}`,
                });
                setSnapshotLabel("");
                setSnapshotOpen(false);
              }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="snapshot-label"
                  className="text-sm font-medium"
                >
                  Version label
                </label>
                <Input
                  id="snapshot-label"
                  value={snapshotLabel}
                  onChange={(e) => setSnapshotLabel(e.target.value)}
                  placeholder="e.g. Option B - Open Kitchen"
                />
              </div>
              <DialogFooter>
                <Button type="submit">Save Snapshot</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Version History */}
        <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
          <DialogTrigger
            render={
              <Button type="button" variant="outline" size="sm">
                <History className="size-3.5" />
                <span className="hidden md:inline">History</span>
              </Button>
            }
          />
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Version History</DialogTitle>
              <DialogDescription>
                Restore any saved snapshot of this floor plan.
              </DialogDescription>
            </DialogHeader>
            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {versions.length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center">
                  No snapshots saved yet.
                </p>
              ) : (
                versions.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between rounded-lg border p-2.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        v{v.versionNumber} · {v.label}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(v.createdAt).toLocaleString()} ·{" "}
                        {v.snapshot.rooms.length} rooms,{" "}
                        {v.snapshot.walls.length} walls
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={restoringId === v.id}
                      onClick={async () => {
                        setRestoringId(v.id);
                        await onRestoreVersion(v.id);
                        setRestoringId(null);
                        setHistoryOpen(false);
                      }}
                    >
                      <RotateCcw className="size-3" />
                      Restore
                    </Button>
                  </div>
                ))
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Export Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button type="button" size="sm">
                <Download className="size-3.5" />
                <span className="hidden sm:inline">Export</span>
              </Button>
            }
          />
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onExportPng}>
              Export PNG Image
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExportSvg}>
              Export SVG Vector
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExportJson}>
              Export JSON Blueprint
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

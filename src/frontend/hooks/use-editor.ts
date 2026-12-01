"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { floorplanService } from "@/frontend/services/floorplan.service";
import { ApiClientError } from "@/frontend/services/api-client";
import { useEditorStore } from "@/frontend/store/editor-store";
import { useSelectionStore } from "@/frontend/store/selection-store";
import type { ProjectVersionDTO } from "@/shared/types/project";

export function useEditor(projectId: string) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [versions, setVersions] = useState<ProjectVersionDTO[]>([]);

  const loadProjectPlan = useEditorStore((s) => s.loadProjectPlan);
  const setProjectMeta = useEditorStore((s) => s.setProjectMeta);
  const setSaveStatus = useEditorStore((s) => s.setSaveStatus);
  const floorPlan = useEditorStore((s) => s.floorPlan);
  const saveStatus = useEditorStore((s) => s.saveStatus);
  const autoSave = useEditorStore((s) => s.autoSave);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchPlan = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const { project, floorPlan: fp } = await floorplanService.get(projectId);
      loadProjectPlan(project, fp);
      const vers = await floorplanService.listVersions(projectId);
      setVersions(vers);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setLoadError(
        err instanceof Error ? err.message : "Failed to load floor plan"
      );
    } finally {
      setLoading(false);
    }
  }, [loadProjectPlan, projectId, router]);

  useEffect(() => {
    let active = true;
    Promise.all([
      floorplanService.get(projectId),
      floorplanService.listVersions(projectId),
    ])
      .then(([{ project, floorPlan: fp }, vers]) => {
        if (!active) return;
        loadProjectPlan(project, fp);
        setVersions(vers);
        setLoadError(null);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiClientError && err.status === 401) {
          router.replace("/login");
          return;
        }
        setLoadError(
          err instanceof Error ? err.message : "Failed to load floor plan"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadProjectPlan, projectId, router]);

  const savePlan = useCallback(
    async (options?: { createVersion?: boolean; versionLabel?: string }) => {
      const currentPlan = useEditorStore.getState().floorPlan;
      setSaveStatus("saving");
      try {
        const res = await floorplanService.save(projectId, currentPlan, options);
        setProjectMeta(res.project);
        setSaveStatus("saved");
        if (res.version) {
          setVersions((prev) => [res.version!, ...prev]);
        }
        return true;
      } catch (err) {
        setSaveStatus(
          "error",
          err instanceof Error ? err.message : "Save failed"
        );
        return false;
      }
    },
    [projectId, setProjectMeta, setSaveStatus]
  );

  const restoreVersion = useCallback(
    async (versionId: string) => {
      setSaveStatus("saving");
      const res = await floorplanService.restoreVersion(projectId, versionId);
      loadProjectPlan(res.project, res.floorPlan);
      const vers = await floorplanService.listVersions(projectId);
      setVersions(vers);
    },
    [loadProjectPlan, projectId, setSaveStatus]
  );

  // Debounced auto-save when floorPlan changes
  useEffect(() => {
    if (loading || !autoSave || saveStatus !== "unsaved") return;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      savePlan();
    }, 1400);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [autoSave, floorPlan, loading, savePlan, saveStatus]);

  // Global keyboard shortcuts for editor
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        savePlan();
        return;
      }

      if (isTyping) return;

      const store = useEditorStore.getState();
      const selStore = useSelectionStore.getState();

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          store.redo();
        } else {
          store.undo();
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        store.redo();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        if (selStore.selected) {
          e.preventDefault();
          store.duplicateEntity(selStore.selected);
        }
        return;
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        if (selStore.selected) {
          e.preventDefault();
          store.deleteEntity(selStore.selected);
        }
        return;
      }

      if (e.key === "Escape") {
        if (selStore.draftStart) {
          selStore.setDraft(null, null);
        } else if (selStore.selected) {
          selStore.select(null);
        } else {
          store.setActiveTool("select");
        }
        return;
      }

      switch (e.key.toLowerCase()) {
        case "v":
          store.setActiveTool("select");
          break;
        case "h":
          store.setActiveTool("pan");
          break;
        case "w":
          store.setActiveTool("wall");
          break;
        case "r":
          store.setActiveTool("room");
          break;
        case "d":
          store.setActiveTool("door");
          break;
        case "n":
          store.setActiveTool("window");
          break;
        case "m":
          store.setActiveTool("measure");
          break;
        case "t":
          store.setActiveTool("text");
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [savePlan]);

  return {
    loading,
    loadError,
    versions,
    savePlan,
    restoreVersion,
    reload: fetchPlan,
  };
}

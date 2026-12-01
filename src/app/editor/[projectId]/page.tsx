"use client";

import React, { Suspense, use, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type Konva from "konva";
import { EditorHeader } from "@/frontend/components/editor/EditorHeader";
import { EditorToolbar } from "@/frontend/components/editor/EditorToolbar";
import { LeftToolPanel } from "@/frontend/components/editor/LeftToolPanel";
import { RightPropertiesPanel } from "@/frontend/components/editor/RightPropertiesPanel";
import { StatusBar } from "@/frontend/components/editor/StatusBar";
import { useEditor } from "@/frontend/hooks/use-editor";
import { useEditorStore } from "@/frontend/store/editor-store";
import { generateFloorPlanSvg } from "@/lib/geometry";

const FloorCanvas = dynamic(
  () =>
    import("@/frontend/components/editor/FloorCanvas").then(
      (mod) => mod.FloorCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-slate-100 text-sm text-muted-foreground">
        Initializing 2D CAD canvas...
      </div>
    ),
  }
);

function triggerDownload(filename: string, contentUrl: string) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = contentUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function EditorWorkspace({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = use(params);
  const stageRef = useRef<Konva.Stage | null>(null);

  const { loading, loadError, versions, savePlan, restoreVersion } =
    useEditor(projectId);

  const handleStageReady = useCallback((stage: Konva.Stage | null) => {
    stageRef.current = stage;
  }, []);

  const handleExportPng = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const project = useEditorStore.getState().project;
    const dataUrl = stage.toDataURL({ pixelRatio: 2 });
    const slug = (project?.name || "plancraft-floorplan")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    triggerDownload(`${slug}.png`, dataUrl);
  }, []);

  const handleExportSvg = useCallback(() => {
    const { project, floorPlan } = useEditorStore.getState();
    const svg = generateFloorPlanSvg(floorPlan);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const slug = (project?.name || "plancraft-floorplan")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    triggerDownload(`${slug}.svg`, url);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);

  const handleExportJson = useCallback(() => {
    const { project, floorPlan } = useEditorStore.getState();
    const payload = JSON.stringify({ project, floorPlan }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const slug = (project?.name || "plancraft-floorplan")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    triggerDownload(`${slug}.json`, url);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
        Loading PlanCraft Studio...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 bg-background p-6 text-center">
        <h1 className="text-lg font-semibold">Unable to open project</h1>
        <p className="text-sm text-muted-foreground">{loadError}</p>
        <Link
          href="/projects"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background">
      <EditorHeader
        versions={versions}
        onSave={savePlan}
        onRestoreVersion={restoreVersion}
        onExportPng={handleExportPng}
        onExportSvg={handleExportSvg}
        onExportJson={handleExportJson}
      />
      <EditorToolbar />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <LeftToolPanel />
        <main className="flex-1 min-w-0 h-full relative">
          <FloorCanvas onStageReady={handleStageReady} />
        </main>
        <RightPropertiesPanel />
      </div>
      <StatusBar />
    </div>
  );
}

export default function EditorPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
          Loading PlanCraft Studio...
        </div>
      }
    >
      <EditorWorkspace params={params} />
    </Suspense>
  );
}

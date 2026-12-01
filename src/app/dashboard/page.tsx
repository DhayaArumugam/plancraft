"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  FolderKanban,
  Layers,
  LayoutTemplate,
  Ruler,
} from "lucide-react";
import { AppShell } from "@/frontend/components/dashboard/AppShell";
import { CreateProjectDialog } from "@/frontend/components/projects/CreateProjectDialog";
import { Badge } from "@/frontend/components/ui/badge";
import { Button } from "@/frontend/components/ui/button";
import { useAuth } from "@/frontend/hooks/use-auth";
import { useProjects } from "@/frontend/hooks/use-projects";
import { projectService } from "@/frontend/services/project.service";
import { generateFloorPlanSvg } from "@/lib/geometry";
import type { TemplateDTO } from "@/shared/types/project";

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth({
    redirectIfUnauthenticated: true,
  });
  const { projects, loading: projLoading } = useProjects();
  const [templates, setTemplates] = useState<TemplateDTO[]>([]);
  const [creatingTplId, setCreatingTplId] = useState<string | null>(null);

  useEffect(() => {
    projectService.listTemplates().then(setTemplates).catch(() => {});
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
        Loading workspace...
      </div>
    );
  }

  const totalArea = projects.reduce(
    (sum, p) => sum + (p.stats?.totalAreaSqM ?? 0),
    0
  );
  const totalRooms = projects.reduce(
    (sum, p) => sum + (p.stats?.roomCount ?? 0),
    0
  );

  const handleUseTemplate = async (tpl: TemplateDTO) => {
    setCreatingTplId(tpl.id);
    try {
      const proj = await projectService.create({
        name: `${tpl.name} Copy`,
        description: tpl.description,
        templateId: tpl.id,
      });
      router.push(`/editor/${proj.id}`);
    } finally {
      setCreatingTplId(null);
    }
  };

  return (
    <AppShell user={user} onLogout={logout}>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Welcome back{user ? `, ${user.name.split(" ")[0]}` : ""}
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage your 2D floor plans, track spatial metrics, or launch from
              an architectural template.
            </p>
          </div>
          <CreateProjectDialog
            onCreated={(proj) => router.push(`/editor/${proj.id}`)}
          />
        </div>

        {/* Metrics */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium uppercase tracking-wider">
                Active Projects
              </span>
              <FolderKanban className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-3xl font-bold">{projects.length}</p>
          </div>

          <div className="rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium uppercase tracking-wider">
                Total Designed Area
              </span>
              <Ruler className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-3xl font-bold">{totalArea.toFixed(1)} m²</p>
          </div>

          <div className="rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium uppercase tracking-wider">
                Total Rooms Zoned
              </span>
              <Layers className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-3xl font-bold">{totalRooms}</p>
          </div>
        </div>

        {/* Recent Projects */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Floor Plans</h2>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View all <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {projLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-56 rounded-xl border bg-card animate-pulse"
                />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-card p-10 text-center space-y-3">
              <p className="font-medium">No floor plans yet</p>
              <p className="text-sm text-muted-foreground">
                Create your first blank floor plan or start from a template below.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.slice(0, 6).map((p) => (
                <Link
                  key={p.id}
                  href={`/editor/${p.id}`}
                  className="group rounded-xl border bg-card overflow-hidden transition-all hover:border-primary/50 hover:shadow-md"
                >
                  <div className="aspect-[16/10] bg-slate-50 border-b overflow-hidden">
                    {p.thumbnailSvg ? (
                      <img
                        src={`data:image/svg+xml;utf8,${encodeURIComponent(
                          p.thumbnailSvg
                        )}`}
                        alt={`${p.name} floor plan preview`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-xs text-muted-foreground">
                        No preview
                      </div>
                    )}
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold truncate group-hover:text-primary">
                        {p.name}
                      </h3>
                      <Badge variant="outline" className="text-[10px] shrink-0">
                        {p.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {p.stats.totalAreaSqM} m² · {p.stats.roomCount} rooms
                      </span>
                      <span>
                        {new Date(p.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Quick Templates */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <LayoutTemplate className="size-4.5 text-primary" />
              Quick-Start Templates
            </h2>
            <Link
              href="/templates"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              Browse gallery <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {templates.map((tpl) => {
              const svg = generateFloorPlanSvg(tpl.floorPlan);
              return (
                <div
                  key={tpl.id}
                  className="rounded-xl border bg-card overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/10] bg-slate-50 border-b">
                    <img
                      src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`}
                      alt={`${tpl.name} schematic`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-sm truncate">
                          {tpl.name}
                        </h3>
                        <Badge variant="secondary" className="text-[10px]">
                          {tpl.areaSqM} m²
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {tpl.roomsSummary}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={creatingTplId === tpl.id}
                      onClick={() => handleUseTemplate(tpl)}
                      className="w-full"
                    >
                      {creatingTplId === tpl.id
                        ? "Creating..."
                        : "Use Template"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

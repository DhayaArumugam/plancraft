"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AppShell } from "@/frontend/components/dashboard/AppShell";
import { Badge } from "@/frontend/components/ui/badge";
import { Button } from "@/frontend/components/ui/button";
import { useAuth } from "@/frontend/hooks/use-auth";
import { projectService } from "@/frontend/services/project.service";
import { generateFloorPlanSvg } from "@/lib/geometry";
import type { TemplateDTO } from "@/shared/types/project";

const CATEGORIES = ["all", "studio", "apartment", "villa", "office"] as const;

export default function TemplatesPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth({
    redirectIfUnauthenticated: true,
  });
  const [category, setCategory] = useState<string>("all");
  const [templates, setTemplates] = useState<TemplateDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [creatingId, setCreatingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    projectService
      .listTemplates(category)
      .then((list) => {
        if (active) setTemplates(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
        Loading templates...
      </div>
    );
  }

  const handleUseTemplate = async (tpl: TemplateDTO) => {
    setCreatingId(tpl.id);
    try {
      const created = await projectService.create({
        name: `${tpl.name}`,
        description: tpl.description,
        templateId: tpl.id,
      });
      router.push(`/editor/${created.id}`);
    } finally {
      setCreatingId(null);
    }
  };

  return (
    <AppShell user={user} onLogout={logout}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Architectural Templates
            </h1>
            <p className="text-sm text-muted-foreground">
              Start with pre-walled, furnished layouts and customize every
              dimension in the 2D editor.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setLoading(true);
                  setCategory(cat);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  category === cat
                    ? "bg-primary text-primary-foreground"
                    : "border bg-background hover:bg-muted"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-72 rounded-xl border bg-card animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {templates.map((tpl) => {
              const svg = generateFloorPlanSvg(tpl.floorPlan);
              return (
                <div
                  key={tpl.id}
                  className="rounded-xl border bg-card overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/9] bg-slate-50 border-b">
                    <img
                      src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`}
                      alt={`${tpl.name} floor plan preview`}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-lg font-semibold">{tpl.name}</h2>
                        <div className="flex items-center gap-1.5">
                          <Badge variant="outline" className="capitalize">
                            {tpl.category}
                          </Badge>
                          <Badge variant="secondary">{tpl.areaSqM} m²</Badge>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {tpl.description}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono pt-1">
                        Includes: {tpl.roomsSummary}
                      </p>
                    </div>

                    <Button
                      type="button"
                      disabled={creatingId === tpl.id}
                      onClick={() => handleUseTemplate(tpl)}
                      className="w-full"
                    >
                      {creatingId === tpl.id
                        ? "Preparing workspace..."
                        : "Use This Template"}
                      <ArrowRight className="size-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}

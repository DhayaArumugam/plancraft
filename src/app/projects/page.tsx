"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Pencil, Search, Trash2 } from "lucide-react";
import { AppShell } from "@/frontend/components/dashboard/AppShell";
import { CreateProjectDialog } from "@/frontend/components/projects/CreateProjectDialog";
import { Badge } from "@/frontend/components/ui/badge";
import { Button } from "@/frontend/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/frontend/components/ui/dialog";
import { Input } from "@/frontend/components/ui/input";
import { useAuth } from "@/frontend/hooks/use-auth";
import { useProjects } from "@/frontend/hooks/use-projects";
import type { ProjectDTO, ProjectStatus } from "@/shared/types/project";

export default function ProjectsPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth({
    redirectIfUnauthenticated: true,
  });
  const {
    projects,
    loading,
    search,
    setSearch,
    status,
    setStatus,
    updateProject,
    deleteProject,
  } = useProjects();

  const [renaming, setRenaming] = useState<ProjectDTO | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<ProjectDTO | null>(null);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
        Loading projects...
      </div>
    );
  }

  return (
    <AppShell user={user} onLogout={logout}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
            <p className="text-sm text-muted-foreground">
              Search, filter, rename, or open your floor-plan workspaces.
            </p>
          </div>
          <CreateProjectDialog
            onCreated={(proj) => router.push(`/editor/${proj.id}`)}
          />
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <search className="relative flex-1">
            <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects by name or notes..."
              aria-label="Search projects"
              className="pl-9"
            />
          </search>

          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 rounded-xl border bg-card animate-pulse"
              />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-card p-12 text-center space-y-2">
            <p className="font-medium">No matching projects found</p>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search filter or create a new floor plan.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border bg-card overflow-hidden flex flex-col"
              >
                <Link
                  href={`/editor/${p.id}`}
                  className="aspect-[16/10] bg-slate-50 border-b block overflow-hidden"
                >
                  {p.thumbnailSvg ? (
                    <img
                      src={`data:image/svg+xml;utf8,${encodeURIComponent(
                        p.thumbnailSvg
                      )}`}
                      alt={`${p.name} preview`}
                      className="h-full w-full object-cover transition-transform hover:scale-[1.02]"
                    />
                  ) : null}
                </Link>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/editor/${p.id}`}
                        className="font-semibold hover:text-primary truncate"
                      >
                        {p.name}
                      </Link>
                      <Badge variant="outline" className="text-[10px] shrink-0">
                        {p.status.replace("_", " ")}
                      </Badge>
                    </div>
                    {p.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {p.description}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground font-mono">
                      {p.stats.totalAreaSqM} m² · {p.stats.roomCount} rooms ·{" "}
                      {p.stats.wallCount} walls
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t pt-3 gap-2">
                    <select
                      aria-label={`Change status for ${p.name}`}
                      value={p.status}
                      onChange={(e) =>
                        updateProject(p.id, {
                          status: e.target.value as ProjectStatus,
                        })
                      }
                      className="h-7 rounded border bg-background px-2 text-xs"
                    >
                      <option value="draft">Draft</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="archived">Archived</option>
                    </select>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => {
                          setRenaming(p);
                          setRenameValue(p.name);
                        }}
                        title="Rename project"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => setConfirmDelete(p)}
                        className="text-destructive hover:text-destructive"
                        title="Delete project"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                      <Link
                        href={`/editor/${p.id}`}
                        className="inline-flex h-7 items-center gap-1 rounded-md bg-primary px-2.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                      >
                        Open <ExternalLink className="size-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rename Dialog */}
      <Dialog
        open={Boolean(renaming)}
        onOpenChange={(open) => !open && setRenaming(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Project</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!renaming || !renameValue.trim()) return;
              await updateProject(renaming.id, { name: renameValue.trim() });
              setRenaming(null);
            }}
            className="space-y-4"
          >
            <Input
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              required
              autoFocus
            />
            <DialogFooter>
              <Button type="submit">Save Name</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(confirmDelete)}
        onOpenChange={(open) => !open && setConfirmDelete(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Project?</DialogTitle>
            <DialogDescription>
              This will permanently remove &ldquo;{confirmDelete?.name}&rdquo;
              and all of its saved floor-plan versions.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmDelete(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={async () => {
                if (!confirmDelete) return;
                await deleteProject(confirmDelete.id);
                setConfirmDelete(null);
              }}
            >
              Delete Project
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

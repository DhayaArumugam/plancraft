"use client";

import { useCallback, useEffect, useState } from "react";
import { projectService } from "@/frontend/services/project.service";
import type { ProjectDTO, ProjectStatus } from "@/shared/types/project";
import type { MeasurementUnit } from "@/shared/types/user";

export function useProjects(initialStatus = "all") {
  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(initialStatus);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await projectService.list({ search, status });
      setProjects(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projects");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    let active = true;
    projectService
      .list({ search, status })
      .then((list) => {
        if (active) {
          setProjects(list);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load projects"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, status]);

  const createProject = useCallback(
    async (input: {
      name: string;
      description?: string;
      unit?: MeasurementUnit;
      tags?: string[];
      templateId?: string;
    }) => {
      const created = await projectService.create(input);
      setProjects((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateProject = useCallback(
    async (
      projectId: string,
      patch: {
        name?: string;
        description?: string;
        status?: ProjectStatus;
        unit?: MeasurementUnit;
      }
    ) => {
      const updated = await projectService.update(projectId, patch);
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? updated : p))
      );
      return updated;
    },
    []
  );

  const deleteProject = useCallback(async (projectId: string) => {
    await projectService.remove(projectId);
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
  }, []);

  return {
    projects,
    loading,
    error,
    search,
    setSearch,
    status,
    setStatus,
    refresh: fetchProjects,
    createProject,
    updateProject,
    deleteProject,
  };
}

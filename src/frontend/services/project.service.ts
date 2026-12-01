import { apiRequest } from "./api-client";
import type {
  ProjectDTO,
  ProjectStatus,
  TemplateDTO,
} from "@/shared/types/project";
import type { MeasurementUnit } from "@/shared/types/user";

export const projectService = {
  async list(params?: { search?: string; status?: string }) {
    const qs = new URLSearchParams();
    if (params?.search) qs.set("search", params.search);
    if (params?.status && params.status !== "all") qs.set("status", params.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    const res = await apiRequest<{ projects: ProjectDTO[] }>(
      `/api/projects${suffix}`
    );
    return res.projects;
  },

  async create(input: {
    name: string;
    description?: string;
    unit?: MeasurementUnit;
    tags?: string[];
    templateId?: string;
  }) {
    const res = await apiRequest<{ project: ProjectDTO }>("/api/projects", {
      method: "POST",
      body: JSON.stringify(input),
    });
    return res.project;
  },

  async getById(projectId: string) {
    const res = await apiRequest<{ project: ProjectDTO }>(
      `/api/projects/${projectId}`
    );
    return res.project;
  },

  async update(
    projectId: string,
    patch: {
      name?: string;
      description?: string;
      status?: ProjectStatus;
      unit?: MeasurementUnit;
      tags?: string[];
    }
  ) {
    const res = await apiRequest<{ project: ProjectDTO }>(
      `/api/projects/${projectId}`,
      {
        method: "PATCH",
        body: JSON.stringify(patch),
      }
    );
    return res.project;
  },

  async remove(projectId: string) {
    return apiRequest<{ id: string }>(`/api/projects/${projectId}`, {
      method: "DELETE",
    });
  },

  async listTemplates(category?: string) {
    const qs =
      category && category !== "all"
        ? `?category=${encodeURIComponent(category)}`
        : "";
    const res = await apiRequest<{ templates: TemplateDTO[] }>(
      `/api/templates${qs}`
    );
    return res.templates;
  },
};

import { apiRequest } from "./api-client";
import type { FloorPlanData } from "@/shared/types/floor-plan";
import type { ProjectDTO, ProjectVersionDTO } from "@/shared/types/project";

export const floorplanService = {
  async get(projectId: string) {
    return apiRequest<{ project: ProjectDTO; floorPlan: FloorPlanData }>(
      `/api/floorplans/${projectId}`
    );
  },

  async save(
    projectId: string,
    floorPlan: FloorPlanData,
    options?: { createVersion?: boolean; versionLabel?: string }
  ) {
    return apiRequest<{
      project: ProjectDTO;
      floorPlan: FloorPlanData;
      version?: ProjectVersionDTO;
    }>(`/api/floorplans/${projectId}`, {
      method: "PUT",
      body: JSON.stringify({
        ...floorPlan,
        ...(options?.createVersion
          ? {
              createVersion: true,
              versionLabel: options.versionLabel,
            }
          : {}),
      }),
    });
  },

  async listVersions(projectId: string) {
    const res = await apiRequest<{ versions: ProjectVersionDTO[] }>(
      `/api/floorplans/${projectId}/versions`
    );
    return res.versions;
  },

  async restoreVersion(projectId: string, versionId: string) {
    return apiRequest<{ project: ProjectDTO; floorPlan: FloorPlanData }>(
      `/api/floorplans/${projectId}/versions`,
      {
        method: "POST",
        body: JSON.stringify({ versionId }),
      }
    );
  },
};

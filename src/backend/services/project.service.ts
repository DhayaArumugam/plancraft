import { connectToDatabase } from "@/backend/config/database";
import {
  generateDevId,
  getDevStore,
  persistDevStore,
  type DevProjectRecord,
} from "@/backend/config/dev-store";
import { FloorPlanModel } from "@/backend/models/FloorPlan";
import { ProjectModel, type ProjectDocument } from "@/backend/models/Project";
import { ProjectVersionModel } from "@/backend/models/ProjectVersion";
import { getTemplateByIdOrSlug } from "@/backend/services/template.service";
import { AppError } from "@/backend/utils/error-handler";
import { computePlanStats, generateFloorPlanSvg } from "@/lib/geometry";
import { createEmptyFloorPlan } from "@/shared/constants";
import type { FloorPlanData } from "@/shared/types/floor-plan";
import type { ProjectDTO, ProjectStatus } from "@/shared/types/project";
import type { MeasurementUnit } from "@/shared/types/user";

function toProjectDTO(doc: ProjectDocument | DevProjectRecord): ProjectDTO {
  if ("_id" in doc) {
    return {
      id: String(doc._id),
      ownerId: doc.ownerId,
      name: doc.name,
      description: doc.description,
      status: doc.status,
      unit: doc.unit,
      tags: doc.tags,
      thumbnailSvg: doc.thumbnailSvg,
      stats: doc.stats,
      lastSavedAt: doc.lastSavedAt.toISOString(),
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    };
  }
  return { ...doc };
}

export async function listProjects(
  ownerId: string,
  query?: { search?: string; status?: string }
): Promise<ProjectDTO[]> {
  const db = await connectToDatabase();
  const search = query?.search?.trim().toLowerCase() ?? "";
  const status = query?.status?.trim() ?? "";

  if (db) {
    const filter: Record<string, unknown> = { ownerId };
    if (status && status !== "all") {
      filter.status = status;
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    const docs = await ProjectModel.find(filter).sort({ updatedAt: -1 });
    return docs.map(toProjectDTO);
  }

  const store = getDevStore();
  return store.projects
    .filter((p) => {
      if (p.ownerId !== ownerId) return false;
      if (status && status !== "all" && p.status !== status) return false;
      if (
        search &&
        !p.name.toLowerCase().includes(search) &&
        !p.description.toLowerCase().includes(search)
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map(toProjectDTO);
}

export async function createProject(
  ownerId: string,
  input: {
    name: string;
    description?: string;
    unit?: MeasurementUnit;
    tags?: string[];
    templateId?: string;
  }
): Promise<ProjectDTO> {
  let initialPlan: FloorPlanData = createEmptyFloorPlan();
  if (input.unit) {
    initialPlan.settings.unit = input.unit;
  }

  if (input.templateId) {
    const tpl = await getTemplateByIdOrSlug(input.templateId);
    if (!tpl) {
      throw new AppError("Selected template not found", 404, "TEMPLATE_NOT_FOUND");
    }
    initialPlan = structuredClone(tpl.floorPlan);
    if (input.unit) {
      initialPlan.settings.unit = input.unit;
    }
  }

  const stats = computePlanStats(initialPlan);
  const thumbnailSvg = generateFloorPlanSvg(initialPlan);
  const now = new Date();

  const db = await connectToDatabase();
  if (db) {
    const project = await ProjectModel.create({
      ownerId,
      name: input.name.trim(),
      description: input.description?.trim() ?? "",
      status: input.templateId ? "in_progress" : "draft",
      unit: initialPlan.settings.unit,
      tags: input.tags ?? [],
      thumbnailSvg,
      stats,
      lastSavedAt: now,
    });

    const projectId = String(project._id);
    await FloorPlanModel.create({
      projectId,
      ownerId,
      data: initialPlan,
    });

    await ProjectVersionModel.create({
      projectId,
      versionNumber: 1,
      label: input.templateId ? "Created from template" : "Initial blank canvas",
      snapshot: initialPlan,
      createdBy: ownerId,
    });

    return toProjectDTO(project);
  }

  const store = getDevStore();
  const projectId = generateDevId("prj");
  const nowIso = now.toISOString();

  const project: DevProjectRecord = {
    id: projectId,
    ownerId,
    name: input.name.trim(),
    description: input.description?.trim() ?? "",
    status: input.templateId ? "in_progress" : "draft",
    unit: initialPlan.settings.unit,
    tags: input.tags ?? [],
    thumbnailSvg,
    stats,
    lastSavedAt: nowIso,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  store.projects.push(project);
  store.floorPlans.push({
    id: generateDevId("fp"),
    projectId,
    ownerId,
    data: initialPlan,
    updatedAt: nowIso,
  });
  store.versions.push({
    id: generateDevId("ver"),
    projectId,
    versionNumber: 1,
    label: input.templateId ? "Created from template" : "Initial blank canvas",
    snapshot: structuredClone(initialPlan),
    createdBy: ownerId,
    createdAt: nowIso,
  });
  persistDevStore();

  return toProjectDTO(project);
}

export async function getProjectById(
  ownerId: string,
  projectId: string
): Promise<ProjectDTO> {
  const db = await connectToDatabase();

  if (db) {
    const doc = await ProjectModel.findOne({ _id: projectId, ownerId }).catch(
      () => null
    );
    if (!doc) {
      throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
    }
    return toProjectDTO(doc);
  }

  const store = getDevStore();
  const found = store.projects.find(
    (p) => p.id === projectId && p.ownerId === ownerId
  );
  if (!found) {
    throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
  }
  return toProjectDTO(found);
}

export async function updateProject(
  ownerId: string,
  projectId: string,
  patch: {
    name?: string;
    description?: string;
    status?: ProjectStatus;
    unit?: MeasurementUnit;
    tags?: string[];
  }
): Promise<ProjectDTO> {
  const db = await connectToDatabase();

  if (db) {
    const doc = await ProjectModel.findOne({ _id: projectId, ownerId }).catch(
      () => null
    );
    if (!doc) {
      throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
    }
    if (patch.name !== undefined) doc.name = patch.name.trim();
    if (patch.description !== undefined) doc.description = patch.description.trim();
    if (patch.status !== undefined) doc.status = patch.status;
    if (patch.unit !== undefined) doc.unit = patch.unit;
    if (patch.tags !== undefined) doc.tags = patch.tags;
    await doc.save();
    return toProjectDTO(doc);
  }

  const store = getDevStore();
  const found = store.projects.find(
    (p) => p.id === projectId && p.ownerId === ownerId
  );
  if (!found) {
    throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
  }
  if (patch.name !== undefined) found.name = patch.name.trim();
  if (patch.description !== undefined) found.description = patch.description.trim();
  if (patch.status !== undefined) found.status = patch.status;
  if (patch.unit !== undefined) found.unit = patch.unit;
  if (patch.tags !== undefined) found.tags = patch.tags;
  found.updatedAt = new Date().toISOString();
  persistDevStore();
  return toProjectDTO(found);
}

export async function deleteProject(
  ownerId: string,
  projectId: string
): Promise<{ id: string }> {
  const db = await connectToDatabase();

  if (db) {
    const deleted = await ProjectModel.findOneAndDelete({
      _id: projectId,
      ownerId,
    }).catch(() => null);
    if (!deleted) {
      throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
    }
    await FloorPlanModel.deleteMany({ projectId, ownerId });
    await ProjectVersionModel.deleteMany({ projectId });
    return { id: projectId };
  }

  const store = getDevStore();
  const idx = store.projects.findIndex(
    (p) => p.id === projectId && p.ownerId === ownerId
  );
  if (idx === -1) {
    throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
  }
  store.projects.splice(idx, 1);
  store.floorPlans = store.floorPlans.filter((f) => f.projectId !== projectId);
  store.versions = store.versions.filter((v) => v.projectId !== projectId);
  persistDevStore();
  return { id: projectId };
}

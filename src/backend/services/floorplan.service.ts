import { connectToDatabase } from "@/backend/config/database";
import {
  generateDevId,
  getDevStore,
  persistDevStore,
  type DevProjectVersionRecord,
} from "@/backend/config/dev-store";
import { FloorPlanModel } from "@/backend/models/FloorPlan";
import { ProjectModel } from "@/backend/models/Project";
import {
  ProjectVersionModel,
  type ProjectVersionDocument,
} from "@/backend/models/ProjectVersion";
import { getProjectById } from "@/backend/services/project.service";
import { AppError } from "@/backend/utils/error-handler";
import { computePlanStats, generateFloorPlanSvg } from "@/lib/geometry";
import { createEmptyFloorPlan } from "@/shared/constants";
import type { FloorPlanData } from "@/shared/types/floor-plan";
import type { ProjectDTO, ProjectVersionDTO } from "@/shared/types/project";

function toVersionDTO(
  doc: ProjectVersionDocument | DevProjectVersionRecord
): ProjectVersionDTO {
  if ("_id" in doc) {
    return {
      id: String(doc._id),
      projectId: doc.projectId,
      versionNumber: doc.versionNumber,
      label: doc.label,
      snapshot: doc.snapshot,
      createdBy: doc.createdBy,
      createdAt: doc.createdAt.toISOString(),
    };
  }
  return { ...doc };
}

export async function getFloorPlanByProjectId(
  ownerId: string,
  projectId: string
): Promise<{ project: ProjectDTO; floorPlan: FloorPlanData }> {
  const project = await getProjectById(ownerId, projectId);
  const db = await connectToDatabase();

  if (db) {
    let doc = await FloorPlanModel.findOne({ projectId, ownerId });
    if (!doc) {
      doc = await FloorPlanModel.create({
        projectId,
        ownerId,
        data: createEmptyFloorPlan(),
      });
    }
    return { project, floorPlan: doc.data };
  }

  const store = getDevStore();
  let fp = store.floorPlans.find(
    (f) => f.projectId === projectId && f.ownerId === ownerId
  );
  if (!fp) {
    fp = {
      id: generateDevId("fp"),
      projectId,
      ownerId,
      data: createEmptyFloorPlan(),
      updatedAt: new Date().toISOString(),
    };
    store.floorPlans.push(fp);
    persistDevStore();
  }
  return { project, floorPlan: fp.data };
}

export async function saveFloorPlanByProjectId(
  ownerId: string,
  projectId: string,
  floorPlan: FloorPlanData,
  options?: { createVersion?: boolean; versionLabel?: string }
): Promise<{
  project: ProjectDTO;
  floorPlan: FloorPlanData;
  version?: ProjectVersionDTO;
}> {
  await getProjectById(ownerId, projectId);

  const stats = computePlanStats(floorPlan);
  const thumbnailSvg = generateFloorPlanSvg(floorPlan);
  const now = new Date();
  const db = await connectToDatabase();

  if (db) {
    await FloorPlanModel.findOneAndUpdate(
      { projectId, ownerId },
      { $set: { data: floorPlan } },
      { upsert: true, new: true }
    );

    const updatedProject = await ProjectModel.findOneAndUpdate(
      { _id: projectId, ownerId },
      {
        $set: {
          stats,
          thumbnailSvg,
          unit: floorPlan.settings.unit,
          lastSavedAt: now,
          status:
            stats.wallCount > 0 || stats.roomCount > 0 ? "in_progress" : "draft",
        },
      },
      { new: true }
    );

    if (!updatedProject) {
      throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
    }

    let versionDto: ProjectVersionDTO | undefined;
    if (options?.createVersion) {
      const latest = await ProjectVersionModel.findOne({ projectId }).sort({
        versionNumber: -1,
      });
      const nextNum = (latest?.versionNumber ?? 0) + 1;
      const ver = await ProjectVersionModel.create({
        projectId,
        versionNumber: nextNum,
        label: options.versionLabel?.trim() || `Version ${nextNum}`,
        snapshot: floorPlan,
        createdBy: ownerId,
      });
      versionDto = toVersionDTO(ver);
    }

    const projectDto: ProjectDTO = {
      id: String(updatedProject._id),
      ownerId: updatedProject.ownerId,
      name: updatedProject.name,
      description: updatedProject.description,
      status: updatedProject.status,
      unit: updatedProject.unit,
      tags: updatedProject.tags,
      thumbnailSvg: updatedProject.thumbnailSvg,
      stats: updatedProject.stats,
      lastSavedAt: updatedProject.lastSavedAt.toISOString(),
      createdAt: updatedProject.createdAt.toISOString(),
      updatedAt: updatedProject.updatedAt.toISOString(),
    };

    return { project: projectDto, floorPlan, version: versionDto };
  }

  const store = getDevStore();
  const nowIso = now.toISOString();

  const fpIdx = store.floorPlans.findIndex(
    (f) => f.projectId === projectId && f.ownerId === ownerId
  );
  if (fpIdx === -1) {
    store.floorPlans.push({
      id: generateDevId("fp"),
      projectId,
      ownerId,
      data: structuredClone(floorPlan),
      updatedAt: nowIso,
    });
  } else {
    store.floorPlans[fpIdx].data = structuredClone(floorPlan);
    store.floorPlans[fpIdx].updatedAt = nowIso;
  }

  const proj = store.projects.find(
    (p) => p.id === projectId && p.ownerId === ownerId
  );
  if (!proj) {
    throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
  }
  proj.stats = stats;
  proj.thumbnailSvg = thumbnailSvg;
  proj.unit = floorPlan.settings.unit;
  proj.lastSavedAt = nowIso;
  proj.updatedAt = nowIso;
  if (proj.status === "draft" && (stats.wallCount > 0 || stats.roomCount > 0)) {
    proj.status = "in_progress";
  }

  let versionDto: ProjectVersionDTO | undefined;
  if (options?.createVersion) {
    const existing = store.versions.filter((v) => v.projectId === projectId);
    const maxNum = existing.reduce((m, v) => Math.max(m, v.versionNumber), 0);
    const nextNum = maxNum + 1;
    const newVer: DevProjectVersionRecord = {
      id: generateDevId("ver"),
      projectId,
      versionNumber: nextNum,
      label: options.versionLabel?.trim() || `Version ${nextNum}`,
      snapshot: structuredClone(floorPlan),
      createdBy: ownerId,
      createdAt: nowIso,
    };
    store.versions.push(newVer);
    versionDto = toVersionDTO(newVer);
  }

  persistDevStore();
  return { project: { ...proj }, floorPlan, version: versionDto };
}

export async function listProjectVersions(
  ownerId: string,
  projectId: string
): Promise<ProjectVersionDTO[]> {
  await getProjectById(ownerId, projectId);
  const db = await connectToDatabase();

  if (db) {
    const docs = await ProjectVersionModel.find({ projectId })
      .sort({ versionNumber: -1 })
      .limit(30);
    return docs.map(toVersionDTO);
  }

  const store = getDevStore();
  return store.versions
    .filter((v) => v.projectId === projectId)
    .sort((a, b) => b.versionNumber - a.versionNumber)
    .slice(0, 30)
    .map(toVersionDTO);
}

export async function restoreProjectVersion(
  ownerId: string,
  projectId: string,
  versionId: string
): Promise<{ project: ProjectDTO; floorPlan: FloorPlanData }> {
  await getProjectById(ownerId, projectId);
  const db = await connectToDatabase();

  let snapshot: FloorPlanData | null = null;
  let restoredLabel = "";

  if (db) {
    const ver = await ProjectVersionModel.findOne({
      _id: versionId,
      projectId,
    }).catch(() => null);
    if (!ver) {
      throw new AppError("Version snapshot not found", 404, "VERSION_NOT_FOUND");
    }
    snapshot = ver.snapshot;
    restoredLabel = `Restored v${ver.versionNumber}`;
  } else {
    const store = getDevStore();
    const ver = store.versions.find(
      (v) => v.id === versionId && v.projectId === projectId
    );
    if (!ver) {
      throw new AppError("Version snapshot not found", 404, "VERSION_NOT_FOUND");
    }
    snapshot = structuredClone(ver.snapshot);
    restoredLabel = `Restored v${ver.versionNumber}`;
  }

  const saved = await saveFloorPlanByProjectId(ownerId, projectId, snapshot, {
    createVersion: true,
    versionLabel: restoredLabel,
  });
  return { project: saved.project, floorPlan: saved.floorPlan };
}

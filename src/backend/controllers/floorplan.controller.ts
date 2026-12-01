import type { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/backend/middleware/auth.middleware";
import {
  getFloorPlanByProjectId,
  listProjectVersions,
  restoreProjectVersion,
  saveFloorPlanByProjectId,
} from "@/backend/services/floorplan.service";
import { ok } from "@/backend/utils/api-response";
import { handleRouteError } from "@/backend/utils/error-handler";
import { saveFloorPlanSchema } from "@/backend/validators/project.validator";
import type { FloorPlanData } from "@/shared/types/floor-plan";

export async function handleGetFloorPlan(req: NextRequest, projectId: string) {
  try {
    const auth = requireAuth(req);
    const data = await getFloorPlanByProjectId(auth.userId, projectId);
    return ok(data, "Floor plan retrieved");
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function handleSaveFloorPlan(req: NextRequest, projectId: string) {
  try {
    const auth = requireAuth(req);
    const body = await req.json();
    const parsed = saveFloorPlanSchema.parse(body);

    const floorPlan: FloorPlanData = {
      levelName: parsed.levelName,
      settings: parsed.settings,
      walls: parsed.walls,
      rooms: parsed.rooms,
      doors: parsed.doors,
      windows: parsed.windows,
      furniture: parsed.furniture as FloorPlanData["furniture"],
      annotations: parsed.annotations,
      measurements: parsed.measurements,
    };

    const saved = await saveFloorPlanByProjectId(
      auth.userId,
      projectId,
      floorPlan,
      {
        createVersion: parsed.createVersion,
        versionLabel: parsed.versionLabel,
      }
    );

    return ok(saved, "Floor plan saved");
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function handleListVersions(req: NextRequest, projectId: string) {
  try {
    const auth = requireAuth(req);
    const versions = await listProjectVersions(auth.userId, projectId);
    return ok({ versions }, "Versions retrieved", 200, {
      count: versions.length,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

const restoreSchema = z.object({
  versionId: z.string().min(1, "versionId is required"),
});

export async function handleRestoreVersion(
  req: NextRequest,
  projectId: string
) {
  try {
    const auth = requireAuth(req);
    const body = await req.json();
    const { versionId } = restoreSchema.parse(body);
    const restored = await restoreProjectVersion(
      auth.userId,
      projectId,
      versionId
    );
    return ok(restored, "Version restored");
  } catch (err) {
    return handleRouteError(err);
  }
}

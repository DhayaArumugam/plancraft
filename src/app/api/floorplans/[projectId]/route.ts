import type { NextRequest } from "next/server";
import {
  handleGetFloorPlan,
  handleSaveFloorPlan,
} from "@/backend/controllers/floorplan.controller";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await context.params;
  return handleGetFloorPlan(req, projectId);
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await context.params;
  return handleSaveFloorPlan(req, projectId);
}

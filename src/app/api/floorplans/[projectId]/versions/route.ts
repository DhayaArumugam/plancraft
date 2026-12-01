import type { NextRequest } from "next/server";
import {
  handleListVersions,
  handleRestoreVersion,
} from "@/backend/controllers/floorplan.controller";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await context.params;
  return handleListVersions(req, projectId);
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await context.params;
  return handleRestoreVersion(req, projectId);
}

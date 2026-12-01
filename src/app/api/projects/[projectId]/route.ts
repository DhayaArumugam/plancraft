import type { NextRequest } from "next/server";
import {
  handleDeleteProject,
  handleGetProject,
  handleUpdateProject,
} from "@/backend/controllers/project.controller";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await context.params;
  return handleGetProject(req, projectId);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await context.params;
  return handleUpdateProject(req, projectId);
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await context.params;
  return handleDeleteProject(req, projectId);
}

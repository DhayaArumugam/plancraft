import type { NextRequest } from "next/server";
import { requireAuth } from "@/backend/middleware/auth.middleware";
import {
  createProject,
  deleteProject,
  getProjectById,
  listProjects,
  updateProject,
} from "@/backend/services/project.service";
import { created, ok } from "@/backend/utils/api-response";
import { handleRouteError } from "@/backend/utils/error-handler";
import {
  createProjectSchema,
  updateProjectSchema,
} from "@/backend/validators/project.validator";

export async function handleListProjects(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    const search = req.nextUrl.searchParams.get("search") ?? undefined;
    const status = req.nextUrl.searchParams.get("status") ?? undefined;
    const projects = await listProjects(auth.userId, { search, status });
    return ok({ projects }, "Projects retrieved", 200, {
      count: projects.length,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function handleCreateProject(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    const body = await req.json();
    const parsed = createProjectSchema.parse(body);
    const project = await createProject(auth.userId, parsed);
    return created({ project }, "Project created");
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function handleGetProject(req: NextRequest, projectId: string) {
  try {
    const auth = requireAuth(req);
    const project = await getProjectById(auth.userId, projectId);
    return ok({ project }, "Project retrieved");
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function handleUpdateProject(req: NextRequest, projectId: string) {
  try {
    const auth = requireAuth(req);
    const body = await req.json();
    const parsed = updateProjectSchema.parse(body);
    const project = await updateProject(auth.userId, projectId, parsed);
    return ok({ project }, "Project updated");
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function handleDeleteProject(req: NextRequest, projectId: string) {
  try {
    const auth = requireAuth(req);
    const deleted = await deleteProject(auth.userId, projectId);
    return ok(deleted, "Project deleted");
  } catch (err) {
    return handleRouteError(err);
  }
}

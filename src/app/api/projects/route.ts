import type { NextRequest } from "next/server";
import {
  handleCreateProject,
  handleListProjects,
} from "@/backend/controllers/project.controller";

export async function GET(req: NextRequest) {
  return handleListProjects(req);
}

export async function POST(req: NextRequest) {
  return handleCreateProject(req);
}

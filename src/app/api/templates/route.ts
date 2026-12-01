import type { NextRequest } from "next/server";
import { handleListTemplates } from "@/backend/controllers/template.controller";

export async function GET(req: NextRequest) {
  return handleListTemplates(req);
}

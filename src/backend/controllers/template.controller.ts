import type { NextRequest } from "next/server";
import { listTemplates } from "@/backend/services/template.service";
import { ok } from "@/backend/utils/api-response";
import { handleRouteError } from "@/backend/utils/error-handler";

export async function handleListTemplates(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get("category") ?? undefined;
    const templates = await listTemplates(category);
    return ok({ templates }, "Templates retrieved", 200, {
      count: templates.length,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

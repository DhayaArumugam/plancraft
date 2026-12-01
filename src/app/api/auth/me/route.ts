import type { NextRequest } from "next/server";
import {
  handleGetMe,
  handleUpdateMe,
} from "@/backend/controllers/auth.controller";

export async function GET(req: NextRequest) {
  return handleGetMe(req);
}

export async function PATCH(req: NextRequest) {
  return handleUpdateMe(req);
}

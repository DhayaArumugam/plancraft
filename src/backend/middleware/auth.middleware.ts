import type { NextRequest } from "next/server";
import { verifyJwt } from "@/backend/utils/crypto";
import { AppError } from "@/backend/utils/error-handler";

export const AUTH_COOKIE_NAME = "plancraft_token";

export interface AuthenticatedContext {
  userId: string;
  email: string;
  role: "user" | "admin";
}

export function extractTokenFromRequest(req: NextRequest): string | null {
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  const cookieToken = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (cookieToken) return cookieToken;

  return null;
}

export function requireAuth(req: NextRequest): AuthenticatedContext {
  const token = extractTokenFromRequest(req);
  if (!token) {
    throw new AppError("Authentication required", 401, "UNAUTHORIZED");
  }

  const payload = verifyJwt(token);
  if (!payload) {
    throw new AppError("Invalid or expired token", 401, "INVALID_TOKEN");
  }

  return {
    userId: payload.sub,
    email: payload.email,
    role: payload.role,
  };
}

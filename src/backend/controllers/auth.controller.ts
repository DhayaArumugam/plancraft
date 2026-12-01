import type { NextRequest } from "next/server";
import { AUTH_COOKIE_NAME, requireAuth } from "@/backend/middleware/auth.middleware";
import {
  getUserById,
  loginUser,
  registerUser,
  updateUserProfile,
} from "@/backend/services/auth.service";
import { created, ok } from "@/backend/utils/api-response";
import { handleRouteError } from "@/backend/utils/error-handler";
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from "@/backend/validators/auth.validator";

function setAuthCookie(res: ReturnType<typeof ok>, token: string) {
  res.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}

export async function handleRegister(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.parse(body);
    const result = await registerUser(parsed);
    const response = created(result, "Account created successfully");
    return setAuthCookie(response, result.token);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function handleLogin(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.parse(body);
    const result = await loginUser(parsed);
    const response = ok(result, "Signed in successfully");
    return setAuthCookie(response, result.token);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function handleLogout() {
  const response = ok({ loggedOut: true }, "Signed out successfully");
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function handleGetMe(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    const user = await getUserById(auth.userId);
    return ok({ user }, "Profile retrieved");
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function handleUpdateMe(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    const body = await req.json();
    const parsed = updateProfileSchema.parse(body);
    const user = await updateUserProfile(auth.userId, parsed);
    return ok({ user }, "Profile updated");
  } catch (err) {
    return handleRouteError(err);
  }
}

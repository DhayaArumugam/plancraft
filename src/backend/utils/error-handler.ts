import { ZodError } from "zod";
import { fail } from "./api-response";

export class AppError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(
    message: string,
    status = 400,
    code = "APP_ERROR",
    details?: unknown
  ) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function handleRouteError(err: unknown) {
  if (
    typeof err === "object" &&
    err !== null &&
    "digest" in err &&
    typeof (err as { digest?: unknown }).digest === "string" &&
    (err as { digest: string }).digest.startsWith("NEXT_")
  ) {
    throw err;
  }

  if (err instanceof AppError) {
    return fail(err.message, err.status, err.code, err.details);
  }

  if (err instanceof ZodError) {
    return fail(
      "Validation failed",
      422,
      "VALIDATION_ERROR",
      err.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: number }).code === 11000
  ) {
    return fail("Resource already exists", 409, "DUPLICATE_KEY");
  }

  console.error("[PlanCraft API Error]", err);
  const message =
    err instanceof Error ? err.message : "Internal server error";
  return fail(message, 500, "INTERNAL_SERVER_ERROR");
}

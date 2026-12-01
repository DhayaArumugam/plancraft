import { NextResponse } from "next/server";

export interface ApiSuccessBody<T> {
  success: true;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiErrorBody {
  success: false;
  message: string;
  error: {
    code: string;
    details?: unknown;
  };
}

export function ok<T>(
  data: T,
  message = "OK",
  status = 200,
  meta?: Record<string, unknown>
): NextResponse<ApiSuccessBody<T>> {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
      ...(meta ? { meta } : {}),
    },
    { status }
  );
}

export function created<T>(
  data: T,
  message = "Created"
): NextResponse<ApiSuccessBody<T>> {
  return ok(data, message, 201);
}

export function fail(
  message: string,
  status = 400,
  code = "BAD_REQUEST",
  details?: unknown
): NextResponse<ApiErrorBody> {
  return NextResponse.json(
    {
      success: false,
      message,
      error: {
        code,
        ...(details !== undefined ? { details } : {}),
      },
    },
    { status }
  );
}

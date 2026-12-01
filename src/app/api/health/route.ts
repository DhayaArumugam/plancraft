import { connection } from "next/server";
import { connectToDatabase, getStorageMode } from "@/backend/config/database";
import { ok } from "@/backend/utils/api-response";

export async function GET() {
  await connection();
  let dbConnected = false;
  try {
    const conn = await connectToDatabase();
    dbConnected = Boolean(conn);
  } catch {
    dbConnected = false;
  }

  return ok(
    {
      status: "healthy",
      service: "plancraft-api",
      storageMode: getStorageMode(),
      mongoConnected: dbConnected,
      timestamp: new Date().toISOString(),
    },
    "PlanCraft API is healthy"
  );
}

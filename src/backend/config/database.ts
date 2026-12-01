import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __plancraftMongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.__plancraftMongooseCache ?? {
  conn: null,
  promise: null,
};
global.__plancraftMongooseCache = cached;

export function isMongoConfigured(): boolean {
  if (process.env.USE_DEV_STORE === "true") return false;
  const uri = process.env.MONGODB_URI?.trim();
  return Boolean(uri && uri.length > 0);
}

export function getStorageMode(): "mongodb" | "dev-store" {
  return isMongoConfigured() ? "mongodb" : "dev-store";
}

export async function connectToDatabase(): Promise<typeof mongoose | null> {
  if (!isMongoConfigured()) {
    return null;
  }

  if (cached.conn) {
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI!.trim();

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
      })
      .then((m) => m);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

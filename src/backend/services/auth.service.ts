import { connectToDatabase } from "@/backend/config/database";
import {
  generateDevId,
  getDevStore,
  persistDevStore,
  type DevUserRecord,
} from "@/backend/config/dev-store";
import { UserModel, type UserDocument } from "@/backend/models/User";
import { hashPassword, signJwt, verifyPassword } from "@/backend/utils/crypto";
import { AppError } from "@/backend/utils/error-handler";
import type {
  AuthResponseData,
  UserDTO,
  UserPreferences,
} from "@/shared/types/user";

function toUserDTO(doc: UserDocument | DevUserRecord): UserDTO {
  if ("_id" in doc) {
    return {
      id: String(doc._id),
      name: doc.name,
      email: doc.email,
      role: doc.role,
      preferences: doc.preferences,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    };
  }
  return {
    id: doc.id,
    name: doc.name,
    email: doc.email,
    role: doc.role,
    preferences: doc.preferences,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponseData> {
  const db = await connectToDatabase();
  const normalizedEmail = input.email.trim().toLowerCase();

  if (db) {
    const existing = await UserModel.findOne({ email: normalizedEmail });
    if (existing) {
      throw new AppError("An account with this email already exists", 409, "EMAIL_EXISTS");
    }
    const created = await UserModel.create({
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(input.password),
    });
    const user = toUserDTO(created);
    const token = signJwt({ sub: user.id, email: user.email, role: user.role });
    return { user, token };
  }

  const store = getDevStore();
  if (store.users.some((u) => u.email === normalizedEmail)) {
    throw new AppError("An account with this email already exists", 409, "EMAIL_EXISTS");
  }

  const now = new Date().toISOString();
  const newUser: DevUserRecord = {
    id: generateDevId("usr"),
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(input.password),
    role: "user",
    preferences: {
      defaultUnit: "m",
      gridSize: 25,
      snapToGrid: true,
      snapToEndpoints: true,
      theme: "system",
    },
    createdAt: now,
    updatedAt: now,
  };
  store.users.push(newUser);
  persistDevStore();

  const user = toUserDTO(newUser);
  const token = signJwt({ sub: user.id, email: user.email, role: user.role });
  return { user, token };
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<AuthResponseData> {
  const db = await connectToDatabase();
  const normalizedEmail = input.email.trim().toLowerCase();

  if (db) {
    const doc = await UserModel.findOne({ email: normalizedEmail });
    if (!doc || !verifyPassword(input.password, doc.passwordHash)) {
      throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
    }
    const user = toUserDTO(doc);
    const token = signJwt({ sub: user.id, email: user.email, role: user.role });
    return { user, token };
  }

  const store = getDevStore();
  const found = store.users.find((u) => u.email === normalizedEmail);
  if (!found || !verifyPassword(input.password, found.passwordHash)) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }
  const user = toUserDTO(found);
  const token = signJwt({ sub: user.id, email: user.email, role: user.role });
  return { user, token };
}

export async function getUserById(userId: string): Promise<UserDTO> {
  const db = await connectToDatabase();

  if (db) {
    const doc = await UserModel.findById(userId);
    if (!doc) {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }
    return toUserDTO(doc);
  }

  const store = getDevStore();
  const found = store.users.find((u) => u.id === userId);
  if (!found) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }
  return toUserDTO(found);
}

export async function updateUserProfile(
  userId: string,
  patch: { name?: string; preferences?: Partial<UserPreferences> }
): Promise<UserDTO> {
  const db = await connectToDatabase();

  if (db) {
    const doc = await UserModel.findById(userId);
    if (!doc) {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }
    if (patch.name) doc.name = patch.name.trim();
    if (patch.preferences) {
      doc.preferences = { ...doc.preferences, ...patch.preferences };
    }
    await doc.save();
    return toUserDTO(doc);
  }

  const store = getDevStore();
  const found = store.users.find((u) => u.id === userId);
  if (!found) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }
  if (patch.name) found.name = patch.name.trim();
  if (patch.preferences) {
    found.preferences = { ...found.preferences, ...patch.preferences };
  }
  found.updatedAt = new Date().toISOString();
  persistDevStore();
  return toUserDTO(found);
}

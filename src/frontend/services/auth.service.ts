import { apiRequest } from "./api-client";
import type {
  AuthResponseData,
  UserDTO,
  UserPreferences,
} from "@/shared/types/user";

export const authService = {
  async register(input: { name: string; email: string; password: string }) {
    return apiRequest<AuthResponseData>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  async login(input: { email: string; password: string }) {
    return apiRequest<AuthResponseData>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  async logout() {
    return apiRequest<{ loggedOut: boolean }>("/api/auth/logout", {
      method: "POST",
    });
  },

  async getMe() {
    const res = await apiRequest<{ user: UserDTO }>("/api/auth/me");
    return res.user;
  },

  async updateMe(patch: {
    name?: string;
    preferences?: Partial<UserPreferences>;
  }) {
    const res = await apiRequest<{ user: UserDTO }>("/api/auth/me", {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    return res.user;
  },
};

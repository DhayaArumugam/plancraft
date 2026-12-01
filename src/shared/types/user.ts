export type MeasurementUnit = "m" | "cm" | "ft";

export type ThemePreference = "system" | "light" | "dark";

export interface UserPreferences {
  defaultUnit: MeasurementUnit;
  gridSize: number; // in cm
  snapToGrid: boolean;
  snapToEndpoints: boolean;
  theme: ThemePreference;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponseData {
  user: UserDTO;
  token: string;
}

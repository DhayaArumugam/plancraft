"use client";

import React, { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { AppShell } from "@/frontend/components/dashboard/AppShell";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { useAuth } from "@/frontend/hooks/use-auth";
import { authService } from "@/frontend/services/auth.service";
import type {
  MeasurementUnit,
  ThemePreference,
  UserDTO,
} from "@/shared/types/user";

function applyColorScheme(theme: ThemePreference) {
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );
  try {
    if (theme === "system") {
      localStorage.removeItem("color-scheme");
      if (meta) meta.content = "light dark";
    } else {
      localStorage.setItem("color-scheme", theme);
      if (meta) meta.content = theme;
    }
  } catch {
    if (meta) meta.content = theme === "system" ? "light dark" : theme;
  }
}

function getInitialTheme(): ThemePreference {
  if (typeof window === "undefined") return "system";
  try {
    const stored = localStorage.getItem("color-scheme");
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // ignore storage access issues
  }
  return "system";
}

function getInitialSystemScheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function SettingsForm({
  user,
  onUpdated,
}: {
  user: UserDTO;
  onUpdated: (user: UserDTO) => void;
}) {
  const [name, setName] = useState(user.name);
  const [defaultUnit, setDefaultUnit] = useState<MeasurementUnit>(
    user.preferences.defaultUnit
  );
  const [gridSize, setGridSize] = useState(user.preferences.gridSize);
  const [snapToGrid, setSnapToGrid] = useState(user.preferences.snapToGrid);
  const [snapToEndpoints, setSnapToEndpoints] = useState(
    user.preferences.snapToEndpoints
  );
  const [theme, setTheme] = useState<ThemePreference>(getInitialTheme);
  const [systemScheme, setSystemScheme] = useState<"light" | "dark">(
    getInitialSystemScheme
  );
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) =>
      setSystemScheme(e.matches ? "dark" : "light");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    try {
      const updated = await authService.updateMe({
        name: name.trim(),
        preferences: {
          defaultUnit,
          gridSize,
          snapToGrid,
          snapToEndpoints,
          theme,
        },
      });
      onUpdated(updated);
      applyColorScheme(theme);
      setStatusMessage("Preferences saved.");
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : "Failed to save preferences."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleThemeSelect = (nextTheme: ThemePreference) => {
    setTheme(nextTheme);
    applyColorScheme(nextTheme);
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-6 rounded-xl border bg-card p-6"
    >
      <div className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Profile
        </h2>
        <div className="space-y-1.5">
          <label htmlFor="settings-name" className="text-sm font-medium">
            Full Name
          </label>
          <Input
            id="settings-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="settings-email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="settings-email"
            value={user.email}
            disabled
            className="opacity-70"
          />
        </div>
      </div>

      <div className="space-y-4 border-t pt-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Default Drafting Preferences
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="settings-unit" className="text-sm font-medium">
              Default Unit
            </label>
            <select
              id="settings-unit"
              value={defaultUnit}
              onChange={(e) =>
                setDefaultUnit(e.target.value as MeasurementUnit)
              }
              className="h-9 w-full rounded-md border bg-background px-2.5 text-sm"
            >
              <option value="m">Meters (m)</option>
              <option value="cm">Centimeters (cm)</option>
              <option value="ft">Feet (ft)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="settings-grid" className="text-sm font-medium">
              Default Grid Step
            </label>
            <select
              id="settings-grid"
              value={gridSize}
              onChange={(e) => setGridSize(Number(e.target.value))}
              className="h-9 w-full rounded-md border bg-background px-2.5 text-sm"
            >
              <option value={10}>10 cm</option>
              <option value={25}>25 cm</option>
              <option value={50}>50 cm</option>
              <option value={100}>100 cm</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={snapToGrid}
              onChange={(e) => setSnapToGrid(e.target.checked)}
            />
            Snap new walls and rooms to grid
          </label>
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={snapToEndpoints}
              onChange={(e) => setSnapToEndpoints(e.target.checked)}
            />
            Snap walls to nearby wall endpoints
          </label>
        </div>
      </div>

      <fieldset className="space-y-3 border-t pt-5">
        <legend className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Appearance
        </legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            {
              id: "system" as const,
              label: `System (Currently ${systemScheme})`,
              icon: Monitor,
            },
            { id: "light" as const, label: "Light", icon: Sun },
            { id: "dark" as const, label: "Dark", icon: Moon },
          ].map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleThemeSelect(opt.id)}
                aria-pressed={active}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "hover:bg-muted"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                <span className="truncate">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex items-center justify-between border-t pt-4">
        <p role="status" className="text-xs text-muted-foreground">
          {statusMessage}
        </p>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}

export default function SettingsPage() {
  const { user, setUser, loading: authLoading, logout } = useAuth({
    redirectIfUnauthenticated: true,
  });

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
        Loading settings...
      </div>
    );
  }

  return (
    <AppShell user={user} onLogout={logout}>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Workspace Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Configure your profile, drafting defaults, and theme preference.
          </p>
        </div>

        <SettingsForm key={user.id} user={user} onUpdated={setUser} />
      </div>
    </AppShell>
  );
}

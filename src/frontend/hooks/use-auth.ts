"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/frontend/services/auth.service";
import { ApiClientError } from "@/frontend/services/api-client";
import type { UserDTO } from "@/shared/types/user";

export function useAuth(options?: { redirectIfUnauthenticated?: boolean }) {
  const router = useRouter();
  const [user, setUser] = useState<UserDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const shouldRedirect = Boolean(options?.redirectIfUnauthenticated);

  const loadUser = useCallback(async () => {
    try {
      const me = await authService.getMe();
      setUser(me);
    } catch (err) {
      setUser(null);
      if (
        shouldRedirect &&
        err instanceof ApiClientError &&
        err.status === 401
      ) {
        router.replace("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [router, shouldRedirect]);

  useEffect(() => {
    let active = true;
    authService
      .getMe()
      .then((me) => {
        if (active) setUser(me);
      })
      .catch((err) => {
        if (!active) return;
        setUser(null);
        if (
          shouldRedirect &&
          err instanceof ApiClientError &&
          err.status === 401
        ) {
          router.replace("/login");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router, shouldRedirect]);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    router.push("/login");
  }, [router]);

  return { user, setUser, loading, refresh: loadUser, logout };
}

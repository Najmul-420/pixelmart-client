"use client";

import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { authClient, useSession } from "@/lib/auth-client";
import type { User } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  isPending: boolean;
  isAuthenticated: boolean;
  refresh: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Deterministic placeholder — never read the clock while normalizing a session. */
const FALLBACK_ISO = "1970-01-01T00:00:00.000Z";

function normalizeUser(raw: unknown): User | null {
  if (!raw || typeof raw !== "object") return null;
  const u = raw as Record<string, unknown>;
  if (!u.id) return null;
  return {
    id: String(u.id),
    name: String(u.name ?? "PixelMart user"),
    email: String(u.email ?? ""),
    emailVerified: Boolean(u.emailVerified),
    image: (u.image as string | null) ?? null,
    role: (u.role as User["role"]) ?? "buyer",
    status: (u.status as User["status"]) ?? "active",
    phone: String(u.phone ?? ""),
    bio: String(u.bio ?? ""),
    wishlist: Array.isArray(u.wishlist) ? u.wishlist.map(String) : [],
    isVerifiedSeller: Boolean(u.isVerifiedSeller),
    verificationRequested: Boolean(u.verificationRequested),
    createdAt: String(u.createdAt ?? FALLBACK_ISO),
    updatedAt: String(u.updatedAt ?? FALLBACK_ISO),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isPending, refetch } = useSession();
  const sessionUser = data?.user as unknown as Record<string, unknown> | undefined;

  const user = useMemo(() => normalizeUser(sessionUser), [sessionUser]);

  const refresh = useCallback(async () => {
    try {
      await refetch();
    } catch {
      /* session refresh is best-effort */
    }
  }, [refetch]);

  const signOutUser = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      /* clear local state regardless */
    }
    try {
      await refetch();
    } catch {
      /* ignore */
    }
  }, [refetch]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isPending,
      isAuthenticated: Boolean(user),
      refresh,
      signOutUser,
    }),
    [user, isPending, refresh, signOutUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

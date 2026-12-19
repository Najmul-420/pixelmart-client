import { createAuthClient } from "better-auth/react";

export const BETTER_AUTH_BASE_URL = (
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export const authClient = createAuthClient({
  baseURL: BETTER_AUTH_BASE_URL,
  fetchOptions: {
    credentials: "include",
  },
});

export const { signIn, signUp, signOut, useSession } = authClient;

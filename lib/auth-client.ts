import { createAuthClient } from "better-auth/react";

/**
 * Better Auth client configuration
 * Used in React components for authentication
 */
export const authClient = createAuthClient({
  // Base URL for auth API
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
});

/**
 * Export commonly used hooks and utilities
 */
export const {
  // Session hook - get current session
  useSession,
  // Sign in function
  signIn,
  // Sign up function
  signUp,
  // Sign out function
  signOut,
  // Get session (non-hook version)
  getSession,
} = authClient;

/**
 * Type exports for use in components
 */
export type Session = typeof authClient.$Infer.Session;
export type User = Session["user"];

import { headers } from "next/headers";
import { auth } from "@/lib/auth";

/**
 * Get the current session on the server
 * Use this in Server Components and Server Actions
 */
export async function getServerSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

/**
 * Require authentication - throws redirect if not authenticated
 * Use at the top of protected pages/routes
 */
export async function requireAuth() {
  const session = await getServerSession();
  if (!session) {
    throw new Error("Authentication required");
  }
  return session;
}

/**
 * Check if user is authenticated without throwing
 */
export async function isAuthenticated() {
  const session = await getServerSession();
  return !!session?.user;
}

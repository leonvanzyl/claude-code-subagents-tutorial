import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { LocalTodoStorage } from "./local-storage";
import { DatabaseTodoStorage } from "./db-storage";
import type { TodoStorage, StorageType } from "./types";

// Re-export types and utilities
export * from "./types";
export * from "./local-storage";
export { DatabaseTodoStorage } from "./db-storage";

/**
 * Get the appropriate storage for the current user (server-side)
 * Returns DatabaseTodoStorage for authenticated users
 * Returns LocalTodoStorage for guests (though guests use client-side storage)
 */
export async function getServerStorage(): Promise<{
  storage: TodoStorage;
  type: StorageType;
  userId: string | null;
}> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session?.user) {
    return {
      storage: new DatabaseTodoStorage(session.user.id),
      type: "database",
      userId: session.user.id,
    };
  }

  // For server-side rendering of guest users,
  // return a local storage instance (will be hydrated on client)
  return {
    storage: new LocalTodoStorage(),
    type: "local",
    userId: null,
  };
}

/**
 * Get storage for a specific user ID (server-side only)
 * Used in server actions when we already have the user ID
 */
export function getDatabaseStorage(userId: string): DatabaseTodoStorage {
  return new DatabaseTodoStorage(userId);
}

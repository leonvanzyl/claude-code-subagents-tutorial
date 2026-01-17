import { db } from "@/db";
import { todos } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { LocalTodo, SyncResult } from "@/types/todo";

/**
 * Sync todos from localStorage to database
 * Called when a user signs in
 *
 * @param userId - The authenticated user's ID
 * @param localTodos - Todos from localStorage
 * @returns Sync result with counts
 */
export async function syncLocalTodosToDatabase(
  userId: string,
  localTodos: LocalTodo[]
): Promise<SyncResult> {
  const result: SyncResult = {
    synced: 0,
    skipped: 0,
    errors: [],
  };

  if (localTodos.length === 0) {
    return result;
  }

  try {
    // Get existing synced local IDs to prevent duplicates
    const existingSynced = await db
      .select({ syncedFromLocalId: todos.syncedFromLocalId })
      .from(todos)
      .where(eq(todos.userId, userId));

    const existingLocalIds = new Set(
      existingSynced
        .map((r) => r.syncedFromLocalId)
        .filter((id): id is string => id !== null)
    );

    // Filter out already-synced todos
    const todosToSync = localTodos.filter(
      (t) => !existingLocalIds.has(t.localId)
    );

    result.skipped = localTodos.length - todosToSync.length;

    if (todosToSync.length === 0) {
      return result;
    }

    // Batch insert new todos
    await db.insert(todos).values(
      todosToSync.map((t) => ({
        userId,
        title: t.title,
        description: t.description,
        status: t.status,
        priority: t.priority,
        category: t.category,
        dueDate: t.dueDate ? new Date(t.dueDate) : null,
        order: t.order,
        createdAt: new Date(t.createdAt),
        updatedAt: new Date(t.updatedAt),
        syncedFromLocalId: t.localId,
      }))
    );

    result.synced = todosToSync.length;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown sync error";
    result.errors.push(message);
    console.error("Sync error:", error);
  }

  return result;
}

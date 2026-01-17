"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getServerStorage } from "@/lib/storage";
import { syncLocalTodosToDatabase } from "@/lib/sync/sync-todos";
import type {
  Todo,
  LocalTodo,
  CreateTodoInput,
  UpdateTodoInput,
  TodoStatus,
  SyncResult,
} from "@/types/todo";

// ============================================
// VALIDATION SCHEMAS
// ============================================

const createTodoSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  description: z.string().max(2000, "Description too long").optional(),
  status: z.enum(["todo", "in-progress", "completed"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  category: z.enum(["work", "personal", "health", "finance", "other"]).optional(),
  dueDate: z.coerce.date().optional(),
});

const updateTodoSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  status: z.enum(["todo", "in-progress", "completed"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  category: z.enum(["work", "personal", "health", "finance", "other"]).nullable().optional(),
  dueDate: z.coerce.date().nullable().optional(),
  order: z.number().int().min(0).optional(),
});

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get current session and throw if not authenticated
 */
async function requireAuth() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    throw new Error("Authentication required");
  }

  return session;
}

/**
 * Get current session (optional - for guest support)
 * Currently unused but kept for future guest mode enhancements
 */
// async function getOptionalAuth() {
//   return auth.api.getSession({
//     headers: await headers(),
//   });
// }

// ============================================
// CRUD ACTIONS
// ============================================

/**
 * Get all todos for the current user
 *
 * @returns Array of todos
 */
export async function getTodos(): Promise<Todo[]> {
  await requireAuth();
  const { storage } = await getServerStorage();
  return storage.getAll();
}

/**
 * Get a single todo by ID
 *
 * @param id - Todo ID
 * @returns Todo or null if not found
 */
export async function getTodoById(id: string): Promise<Todo | null> {
  const { storage } = await getServerStorage();
  return storage.getById(id);
}

/**
 * Get todos by status
 *
 * @param status - Todo status
 * @returns Array of todos with that status
 */
export async function getTodosByStatus(status: TodoStatus): Promise<Todo[]> {
  const { storage } = await getServerStorage();
  return storage.getByStatus(status);
}

/**
 * Get todos within a date range (for calendar view)
 *
 * @param start - Start date (inclusive)
 * @param end - End date (inclusive)
 * @returns Array of todos with due dates in range
 */
export async function getTodosByDateRange(
  start: Date,
  end: Date
): Promise<Todo[]> {
  await requireAuth();
  const { storage } = await getServerStorage();
  return storage.getByDateRange(start, end);
}

/**
 * Create a new todo
 *
 * @param input - Todo creation input
 * @returns Created todo
 */
export async function createTodo(input: CreateTodoInput): Promise<Todo> {
  await requireAuth();

  // Validate input
  const validated = createTodoSchema.parse(input);

  const { storage } = await getServerStorage();
  const todo = await storage.create(validated);

  // Revalidate pages that show todos
  revalidatePath("/board");
  revalidatePath("/calendar");

  return todo;
}

/**
 * Update an existing todo
 *
 * @param id - Todo ID
 * @param input - Fields to update
 * @returns Updated todo
 */
export async function updateTodo(
  id: string,
  input: UpdateTodoInput
): Promise<Todo> {
  await requireAuth();

  // Validate input
  const validated = updateTodoSchema.parse(input);

  const { storage } = await getServerStorage();
  const todo = await storage.update(id, validated);

  revalidatePath("/board");
  revalidatePath("/calendar");

  return todo;
}

/**
 * Update todo status (for drag-drop between columns)
 *
 * @param id - Todo ID
 * @param status - New status
 * @param order - Optional new order within column
 * @returns Updated todo
 */
export async function updateTodoStatus(
  id: string,
  status: TodoStatus,
  order?: number
): Promise<Todo> {
  await requireAuth();

  const { storage } = await getServerStorage();
  const todo = await storage.updateStatus(id, status, order);

  revalidatePath("/board");
  revalidatePath("/calendar");

  return todo;
}

/**
 * Delete a todo
 *
 * @param id - Todo ID
 */
export async function deleteTodo(id: string): Promise<void> {
  await requireAuth();

  const { storage } = await getServerStorage();
  await storage.delete(id);

  revalidatePath("/board");
  revalidatePath("/calendar");
}

/**
 * Delete all completed todos
 *
 * @returns Number of deleted todos
 */
export async function clearCompletedTodos(): Promise<number> {
  await requireAuth();

  const { storage } = await getServerStorage();
  const count = await storage.deleteCompleted();

  revalidatePath("/board");
  revalidatePath("/calendar");

  return count;
}

/**
 * Reorder todos within a column
 *
 * @param todoIds - Array of todo IDs in desired order
 * @param status - The column/status these todos belong to
 */
export async function reorderTodos(
  todoIds: string[],
  status: TodoStatus
): Promise<void> {
  await requireAuth();

  const { storage } = await getServerStorage();
  await storage.reorder(todoIds, status);

  revalidatePath("/board");
}

// ============================================
// SYNC ACTION
// ============================================

/**
 * Sync todos from localStorage to database
 * Called when user signs in
 *
 * @param localTodos - Todos from localStorage
 * @returns Sync result
 */
export async function syncTodosAction(
  localTodos: LocalTodo[]
): Promise<SyncResult> {
  const session = await requireAuth();
  return syncLocalTodosToDatabase(session.user.id, localTodos);
}

// ============================================
// BULK OPERATIONS
// ============================================

/**
 * Create multiple todos at once
 *
 * @param inputs - Array of todo inputs
 * @returns Array of created todos
 */
export async function createTodosBatch(
  inputs: CreateTodoInput[]
): Promise<Todo[]> {
  await requireAuth();

  const { storage } = await getServerStorage();
  const todos: Todo[] = [];

  for (const input of inputs) {
    const validated = createTodoSchema.parse(input);
    const todo = await storage.create(validated);
    todos.push(todo);
  }

  revalidatePath("/board");
  revalidatePath("/calendar");

  return todos;
}

/**
 * Delete multiple todos
 *
 * @param ids - Array of todo IDs
 */
export async function deleteTodosBatch(ids: string[]): Promise<void> {
  await requireAuth();

  const { storage } = await getServerStorage();

  for (const id of ids) {
    await storage.delete(id);
  }

  revalidatePath("/board");
  revalidatePath("/calendar");
}

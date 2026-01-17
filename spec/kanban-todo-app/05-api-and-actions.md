# Phase 4: Server Actions & API

## Overview

This document defines all server actions for todo CRUD operations. We use Next.js Server Actions instead of traditional API routes for better type safety and simpler client integration.

---

## Task 4.1: Create Server Actions

### Create `app/actions/todos.ts`

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getServerStorage, getDatabaseStorage } from "@/lib/storage";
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
 */
async function getOptionalAuth() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

// ============================================
// CRUD ACTIONS
// ============================================

/**
 * Get all todos for the current user
 *
 * @returns Array of todos
 */
export async function getTodos(): Promise<Todo[]> {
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
  const { storage } = await getServerStorage();

  for (const id of ids) {
    await storage.delete(id);
  }

  revalidatePath("/board");
  revalidatePath("/calendar");
}
```

---

## Task 4.2: Create Validation Schemas

### Create `lib/validations/todo.ts`

```typescript
import { z } from "zod";

/**
 * Schema for creating a new todo
 */
export const createTodoSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title must be 200 characters or less"),
  description: z
    .string()
    .max(2000, "Description must be 2000 characters or less")
    .optional()
    .transform((val) => val || null),
  status: z
    .enum(["todo", "in-progress", "completed"])
    .optional()
    .default("todo"),
  priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
  category: z
    .enum(["work", "personal", "health", "finance", "other"])
    .optional()
    .transform((val) => val || null),
  dueDate: z
    .union([z.string(), z.date()])
    .optional()
    .transform((val) => {
      if (!val) return null;
      if (val instanceof Date) return val;
      return new Date(val);
    }),
});

/**
 * Schema for updating a todo
 */
export const updateTodoSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  status: z.enum(["todo", "in-progress", "completed"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  category: z
    .enum(["work", "personal", "health", "finance", "other"])
    .nullable()
    .optional(),
  dueDate: z
    .union([z.string(), z.date(), z.null()])
    .optional()
    .transform((val) => {
      if (val === null || val === undefined) return val;
      if (val instanceof Date) return val;
      return new Date(val);
    }),
  order: z.number().int().min(0).optional(),
});

/**
 * Schema for updating todo status (drag-drop)
 */
export const updateStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["todo", "in-progress", "completed"]),
  order: z.number().int().min(0).optional(),
});

/**
 * Schema for reordering todos
 */
export const reorderSchema = z.object({
  todoIds: z.array(z.string().uuid()),
  status: z.enum(["todo", "in-progress", "completed"]),
});

/**
 * Inferred types from schemas
 */
export type CreateTodoSchemaType = z.infer<typeof createTodoSchema>;
export type UpdateTodoSchemaType = z.infer<typeof updateTodoSchema>;
export type UpdateStatusSchemaType = z.infer<typeof updateStatusSchema>;
export type ReorderSchemaType = z.infer<typeof reorderSchema>;
```

---

## Task 4.3: Create Client-Side Hooks

### Create `hooks/useTodos.ts`

```typescript
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useSession } from "@/lib/auth-client";
import { getLocalStorage } from "@/lib/storage";
import {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  updateTodoStatus,
  clearCompletedTodos,
  reorderTodos,
} from "@/app/actions/todos";
import type {
  Todo,
  CreateTodoInput,
  UpdateTodoInput,
  TodoStatus,
  TodosByStatus,
} from "@/types/todo";

interface UseTodosReturn {
  todos: Todo[];
  todosByStatus: TodosByStatus;
  isLoading: boolean;
  error: string | null;
  // CRUD operations
  addTodo: (input: CreateTodoInput) => Promise<Todo>;
  editTodo: (id: string, input: UpdateTodoInput) => Promise<Todo>;
  removeTodo: (id: string) => Promise<void>;
  moveTodo: (id: string, status: TodoStatus, order?: number) => Promise<Todo>;
  clearCompleted: () => Promise<number>;
  reorder: (todoIds: string[], status: TodoStatus) => Promise<void>;
  // Refresh data
  refresh: () => Promise<void>;
}

export function useTodos(): UseTodosReturn {
  const { data: session, isPending: sessionPending } = useSession();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = !!session?.user;

  /**
   * Fetch todos from appropriate storage
   */
  const fetchTodos = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (isAuthenticated) {
        // Fetch from server
        const serverTodos = await getTodos();
        setTodos(serverTodos);
      } else {
        // Fetch from localStorage
        const localStorage = getLocalStorage();
        const localTodos = await localStorage.getAll();
        setTodos(localTodos);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load todos";
      setError(message);
      console.error("Failed to fetch todos:", err);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  // Fetch todos on mount and when auth changes
  useEffect(() => {
    if (!sessionPending) {
      fetchTodos();
    }
  }, [sessionPending, fetchTodos]);

  /**
   * Group todos by status for Kanban board
   */
  const todosByStatus = useMemo<TodosByStatus>(() => {
    const grouped: TodosByStatus = {
      todo: [],
      "in-progress": [],
      completed: [],
    };

    todos.forEach((todo) => {
      grouped[todo.status].push(todo);
    });

    // Sort each group by order
    Object.keys(grouped).forEach((status) => {
      grouped[status as TodoStatus].sort((a, b) => a.order - b.order);
    });

    return grouped;
  }, [todos]);

  /**
   * Add a new todo
   */
  const addTodo = useCallback(
    async (input: CreateTodoInput): Promise<Todo> => {
      try {
        let newTodo: Todo;

        if (isAuthenticated) {
          newTodo = await createTodo(input);
        } else {
          const localStorage = getLocalStorage();
          newTodo = await localStorage.create(input);
        }

        setTodos((prev) => [...prev, newTodo]);
        return newTodo;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to create todo";
        setError(message);
        throw err;
      }
    },
    [isAuthenticated]
  );

  /**
   * Edit an existing todo
   */
  const editTodo = useCallback(
    async (id: string, input: UpdateTodoInput): Promise<Todo> => {
      try {
        let updatedTodo: Todo;

        if (isAuthenticated) {
          updatedTodo = await updateTodo(id, input);
        } else {
          const localStorage = getLocalStorage();
          updatedTodo = await localStorage.update(id, input);
        }

        setTodos((prev) =>
          prev.map((t) => (t.id === id ? updatedTodo : t))
        );
        return updatedTodo;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to update todo";
        setError(message);
        throw err;
      }
    },
    [isAuthenticated]
  );

  /**
   * Delete a todo
   */
  const removeTodo = useCallback(
    async (id: string): Promise<void> => {
      try {
        if (isAuthenticated) {
          await deleteTodo(id);
        } else {
          const localStorage = getLocalStorage();
          await localStorage.delete(id);
        }

        setTodos((prev) => prev.filter((t) => t.id !== id));
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to delete todo";
        setError(message);
        throw err;
      }
    },
    [isAuthenticated]
  );

  /**
   * Move todo to different column
   */
  const moveTodo = useCallback(
    async (id: string, status: TodoStatus, order?: number): Promise<Todo> => {
      try {
        let updatedTodo: Todo;

        if (isAuthenticated) {
          updatedTodo = await updateTodoStatus(id, status, order);
        } else {
          const localStorage = getLocalStorage();
          updatedTodo = await localStorage.updateStatus(id, status, order);
        }

        setTodos((prev) =>
          prev.map((t) => (t.id === id ? updatedTodo : t))
        );
        return updatedTodo;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to move todo";
        setError(message);
        throw err;
      }
    },
    [isAuthenticated]
  );

  /**
   * Clear all completed todos
   */
  const clearCompleted = useCallback(async (): Promise<number> => {
    try {
      let count: number;

      if (isAuthenticated) {
        count = await clearCompletedTodos();
      } else {
        const localStorage = getLocalStorage();
        count = await localStorage.deleteCompleted();
      }

      setTodos((prev) => prev.filter((t) => t.status !== "completed"));
      return count;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to clear completed";
      setError(message);
      throw err;
    }
  }, [isAuthenticated]);

  /**
   * Reorder todos within a column
   */
  const reorder = useCallback(
    async (todoIds: string[], status: TodoStatus): Promise<void> => {
      try {
        if (isAuthenticated) {
          await reorderTodos(todoIds, status);
        } else {
          const localStorage = getLocalStorage();
          await localStorage.reorder(todoIds, status);
        }

        // Update local state with new order
        setTodos((prev) => {
          const updated = [...prev];
          todoIds.forEach((id, index) => {
            const todoIndex = updated.findIndex((t) => t.id === id);
            if (todoIndex !== -1) {
              updated[todoIndex] = {
                ...updated[todoIndex],
                status,
                order: index,
              };
            }
          });
          return updated;
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to reorder";
        setError(message);
        throw err;
      }
    },
    [isAuthenticated]
  );

  return {
    todos,
    todosByStatus,
    isLoading,
    error,
    addTodo,
    editTodo,
    removeTodo,
    moveTodo,
    clearCompleted,
    reorder,
    refresh: fetchTodos,
  };
}
```

---

## Server Action Flow Diagrams

### Create Todo Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    CREATE TODO FLOW                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Client: useTodos().addTodo(input)                               │
│         │                                                         │
│         ├─── Authenticated? ───┐                                 │
│         │                      │                                 │
│        YES                     NO                                │
│         │                      │                                 │
│         ▼                      ▼                                 │
│  Call createTodo          localStorage                           │
│  server action            .create()                              │
│         │                      │                                 │
│         ▼                      │                                 │
│  Validate with Zod             │                                 │
│         │                      │                                 │
│         ▼                      │                                 │
│  getServerStorage()            │                                 │
│         │                      │                                 │
│         ▼                      │                                 │
│  storage.create()              │                                 │
│         │                      │                                 │
│         ▼                      │                                 │
│  revalidatePath()              │                                 │
│         │                      │                                 │
│         └──────────┬───────────┘                                 │
│                    │                                              │
│                    ▼                                              │
│  Update local state with new todo                                │
│                    │                                              │
│                    ▼                                              │
│  UI re-renders with new card                                     │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

### Move Todo (Drag-Drop) Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    MOVE TODO FLOW                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  User drags card to new column                                   │
│         │                                                         │
│         ▼                                                         │
│  Optimistic UI update (move card visually)                       │
│         │                                                         │
│         ▼                                                         │
│  Call moveTodo(id, newStatus, newOrder)                          │
│         │                                                         │
│         ├─── Authenticated? ───┐                                 │
│         │                      │                                 │
│        YES                     NO                                │
│         │                      │                                 │
│         ▼                      ▼                                 │
│  updateTodoStatus         localStorage                           │
│  server action            .updateStatus()                        │
│         │                      │                                 │
│         ▼                      │                                 │
│  storage.updateStatus()        │                                 │
│         │                      │                                 │
│         ▼                      │                                 │
│  revalidatePath()              │                                 │
│         │                      │                                 │
│         └──────────┬───────────┘                                 │
│                    │                                              │
│               ┌────┴────┐                                        │
│               │         │                                        │
│           Success     Error                                      │
│               │         │                                        │
│               ▼         ▼                                        │
│           Keep       Revert                                      │
│           change     optimistic                                  │
│                      update                                      │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## API Reference

| Action | Parameters | Returns | Auth Required |
|--------|------------|---------|---------------|
| `getTodos` | none | `Todo[]` | No |
| `getTodoById` | `id: string` | `Todo \| null` | No |
| `getTodosByStatus` | `status: TodoStatus` | `Todo[]` | No |
| `getTodosByDateRange` | `start: Date, end: Date` | `Todo[]` | No |
| `createTodo` | `input: CreateTodoInput` | `Todo` | No |
| `updateTodo` | `id: string, input: UpdateTodoInput` | `Todo` | No |
| `updateTodoStatus` | `id: string, status: TodoStatus, order?: number` | `Todo` | No |
| `deleteTodo` | `id: string` | `void` | No |
| `clearCompletedTodos` | none | `number` | No |
| `reorderTodos` | `todoIds: string[], status: TodoStatus` | `void` | No |
| `syncTodosAction` | `localTodos: LocalTodo[]` | `SyncResult` | Yes |

---

## Error Handling

All server actions follow this error handling pattern:

```typescript
export async function someAction(input: Input): Promise<Result> {
  try {
    // Validate input
    const validated = schema.parse(input);

    // Perform operation
    const result = await storage.operation(validated);

    // Revalidate cache
    revalidatePath("/board");

    return result;
  } catch (error) {
    if (error instanceof z.ZodError) {
      // Validation error
      throw new Error(`Validation failed: ${error.errors[0].message}`);
    }

    if (error instanceof Error) {
      // Known error
      throw error;
    }

    // Unknown error
    throw new Error("An unexpected error occurred");
  }
}
```

---

## Verification Checklist

- [ ] `app/actions/todos.ts` created with all actions
- [ ] `lib/validations/todo.ts` created with Zod schemas
- [ ] `hooks/useTodos.ts` created with client-side hook
- [ ] All CRUD operations work for authenticated users
- [ ] All CRUD operations work for guest users (localStorage)
- [ ] Validation errors are properly thrown
- [ ] revalidatePath triggers UI updates
- [ ] Error messages are user-friendly

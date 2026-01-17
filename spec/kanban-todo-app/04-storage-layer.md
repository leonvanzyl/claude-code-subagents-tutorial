# Phase 3: Storage Abstraction Layer

## Overview

This document describes the dual storage system that allows:
- **Guest users**: Store todos in browser localStorage
- **Authenticated users**: Store todos in PostgreSQL database
- **Sync on login**: Migrate localStorage data to database when signing in

The storage layer uses the Strategy Pattern with a common interface.

---

## Task 3.1: Define TypeScript Types

### Create `types/todo.ts`

```typescript
// ============================================
// ENUM TYPES
// ============================================

/**
 * Todo status - corresponds to Kanban columns
 */
export type TodoStatus = "todo" | "in-progress" | "completed";

/**
 * Todo priority levels
 */
export type TodoPriority = "low" | "medium" | "high";

/**
 * Todo categories for organization
 */
export type TodoCategory = "work" | "personal" | "health" | "finance" | "other";

// ============================================
// CORE TYPES
// ============================================

/**
 * Full todo object as stored in database
 */
export interface Todo {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  status: TodoStatus;
  priority: TodoPriority;
  category: TodoCategory | null;
  dueDate: Date | null;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Todo as stored in localStorage
 * Differs from Todo:
 * - No userId (always "local")
 * - Has localId for sync tracking
 */
export interface LocalTodo {
  id: string;
  localId: string; // Used to prevent duplicate syncs
  title: string;
  description: string | null;
  status: TodoStatus;
  priority: TodoPriority;
  category: TodoCategory | null;
  dueDate: string | null; // ISO string for JSON serialization
  order: number;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

/**
 * Input for creating a new todo
 */
export interface CreateTodoInput {
  title: string;
  description?: string;
  status?: TodoStatus;
  priority?: TodoPriority;
  category?: TodoCategory;
  dueDate?: Date;
}

/**
 * Input for updating an existing todo
 */
export interface UpdateTodoInput {
  title?: string;
  description?: string | null;
  status?: TodoStatus;
  priority?: TodoPriority;
  category?: TodoCategory | null;
  dueDate?: Date | null;
  order?: number;
}

// ============================================
// FILTER TYPES
// ============================================

/**
 * Filter state for todo lists
 */
export interface TodoFilters {
  categories: TodoCategory[];
  priorities: TodoPriority[];
  showOverdueOnly: boolean;
}

/**
 * Default empty filters
 */
export const DEFAULT_FILTERS: TodoFilters = {
  categories: [],
  priorities: [],
  showOverdueOnly: false,
};

// ============================================
// UTILITY TYPES
// ============================================

/**
 * Grouped todos by status (for Kanban board)
 */
export interface TodosByStatus {
  todo: Todo[];
  "in-progress": Todo[];
  completed: Todo[];
}

/**
 * Sync result from localStorage to database
 */
export interface SyncResult {
  synced: number;
  skipped: number;
  errors: string[];
}

// ============================================
// CONSTANTS
// ============================================

/**
 * Status display configuration
 */
export const STATUS_CONFIG: Record<
  TodoStatus,
  { label: string; color: string }
> = {
  todo: { label: "To Do", color: "bg-amber-100" },
  "in-progress": { label: "In Progress", color: "bg-blue-100" },
  completed: { label: "Completed", color: "bg-green-100" },
};

/**
 * Priority display configuration
 */
export const PRIORITY_CONFIG: Record<
  TodoPriority,
  { label: string; color: string; order: number }
> = {
  low: { label: "Low", color: "bg-accent-blue", order: 1 },
  medium: { label: "Medium", color: "bg-accent-yellow", order: 2 },
  high: { label: "High", color: "bg-primary", order: 3 },
};

/**
 * Category display configuration
 */
export const CATEGORY_CONFIG: Record<
  TodoCategory,
  { label: string; icon: string }
> = {
  work: { label: "Work", icon: "briefcase" },
  personal: { label: "Personal", icon: "user" },
  health: { label: "Health", icon: "heart" },
  finance: { label: "Finance", icon: "dollar" },
  other: { label: "Other", icon: "tag" },
};

/**
 * All status values in column order
 */
export const STATUSES: TodoStatus[] = ["todo", "in-progress", "completed"];

/**
 * All priority values in order
 */
export const PRIORITIES: TodoPriority[] = ["low", "medium", "high"];

/**
 * All category values
 */
export const CATEGORIES: TodoCategory[] = [
  "work",
  "personal",
  "health",
  "finance",
  "other",
];
```

---

## Task 3.2: Define Storage Interface

### Create `lib/storage/types.ts`

```typescript
import type {
  Todo,
  CreateTodoInput,
  UpdateTodoInput,
  TodoStatus,
} from "@/types/todo";

/**
 * Storage interface for todo operations
 * Implemented by both localStorage and database storage
 */
export interface TodoStorage {
  /**
   * Get all todos for the current user
   */
  getAll(): Promise<Todo[]>;

  /**
   * Get a single todo by ID
   */
  getById(id: string): Promise<Todo | null>;

  /**
   * Get todos by status
   */
  getByStatus(status: TodoStatus): Promise<Todo[]>;

  /**
   * Get todos within a date range (for calendar view)
   */
  getByDateRange(start: Date, end: Date): Promise<Todo[]>;

  /**
   * Create a new todo
   */
  create(input: CreateTodoInput): Promise<Todo>;

  /**
   * Update an existing todo
   */
  update(id: string, input: UpdateTodoInput): Promise<Todo>;

  /**
   * Update todo status (for drag-drop)
   */
  updateStatus(id: string, status: TodoStatus, order?: number): Promise<Todo>;

  /**
   * Delete a single todo
   */
  delete(id: string): Promise<void>;

  /**
   * Delete all completed todos
   */
  deleteCompleted(): Promise<number>;

  /**
   * Reorder todos within a column
   */
  reorder(todoIds: string[], status: TodoStatus): Promise<void>;
}

/**
 * Storage type identifier
 */
export type StorageType = "local" | "database";
```

---

## Task 3.3: Implement localStorage Storage

### Create `lib/storage/local-storage.ts`

```typescript
import type {
  Todo,
  LocalTodo,
  CreateTodoInput,
  UpdateTodoInput,
  TodoStatus,
} from "@/types/todo";
import type { TodoStorage } from "./types";

const STORAGE_KEY = "kanban-todos";
const LOCAL_USER_ID = "local";

/**
 * localStorage implementation of TodoStorage
 * Used for guest users who haven't signed in
 */
export class LocalTodoStorage implements TodoStorage {
  /**
   * Read todos from localStorage
   */
  private getTodos(): LocalTodo[] {
    if (typeof window === "undefined") return [];

    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      console.error("Failed to parse localStorage todos");
      return [];
    }
  }

  /**
   * Write todos to localStorage
   */
  private saveTodos(todos: LocalTodo[]): void {
    if (typeof window === "undefined") return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (error) {
      console.error("Failed to save todos to localStorage", error);
    }
  }

  /**
   * Convert LocalTodo to Todo
   */
  private toTodo(local: LocalTodo): Todo {
    return {
      id: local.id,
      userId: LOCAL_USER_ID,
      title: local.title,
      description: local.description,
      status: local.status,
      priority: local.priority,
      category: local.category,
      dueDate: local.dueDate ? new Date(local.dueDate) : null,
      order: local.order,
      createdAt: new Date(local.createdAt),
      updatedAt: new Date(local.updatedAt),
    };
  }

  /**
   * Get next order value for a status
   */
  private getNextOrder(todos: LocalTodo[], status: TodoStatus): number {
    const statusTodos = todos.filter((t) => t.status === status);
    if (statusTodos.length === 0) return 0;
    return Math.max(...statusTodos.map((t) => t.order)) + 1;
  }

  async getAll(): Promise<Todo[]> {
    const todos = this.getTodos();
    return todos.map((t) => this.toTodo(t));
  }

  async getById(id: string): Promise<Todo | null> {
    const todos = this.getTodos();
    const todo = todos.find((t) => t.id === id);
    return todo ? this.toTodo(todo) : null;
  }

  async getByStatus(status: TodoStatus): Promise<Todo[]> {
    const todos = this.getTodos();
    return todos
      .filter((t) => t.status === status)
      .sort((a, b) => a.order - b.order)
      .map((t) => this.toTodo(t));
  }

  async getByDateRange(start: Date, end: Date): Promise<Todo[]> {
    const todos = this.getTodos();
    return todos
      .filter((t) => {
        if (!t.dueDate) return false;
        const dueDate = new Date(t.dueDate);
        return dueDate >= start && dueDate <= end;
      })
      .map((t) => this.toTodo(t));
  }

  async create(input: CreateTodoInput): Promise<Todo> {
    const todos = this.getTodos();
    const now = new Date().toISOString();
    const status = input.status || "todo";

    const newTodo: LocalTodo = {
      id: crypto.randomUUID(),
      localId: crypto.randomUUID(), // For sync tracking
      title: input.title,
      description: input.description || null,
      status,
      priority: input.priority || "medium",
      category: input.category || null,
      dueDate: input.dueDate?.toISOString() || null,
      order: this.getNextOrder(todos, status),
      createdAt: now,
      updatedAt: now,
    };

    todos.push(newTodo);
    this.saveTodos(todos);

    return this.toTodo(newTodo);
  }

  async update(id: string, input: UpdateTodoInput): Promise<Todo> {
    const todos = this.getTodos();
    const index = todos.findIndex((t) => t.id === id);

    if (index === -1) {
      throw new Error(`Todo not found: ${id}`);
    }

    const updated: LocalTodo = {
      ...todos[index],
      ...(input.title !== undefined && { title: input.title }),
      ...(input.description !== undefined && {
        description: input.description,
      }),
      ...(input.status !== undefined && { status: input.status }),
      ...(input.priority !== undefined && { priority: input.priority }),
      ...(input.category !== undefined && { category: input.category }),
      ...(input.dueDate !== undefined && {
        dueDate: input.dueDate?.toISOString() || null,
      }),
      ...(input.order !== undefined && { order: input.order }),
      updatedAt: new Date().toISOString(),
    };

    todos[index] = updated;
    this.saveTodos(todos);

    return this.toTodo(updated);
  }

  async updateStatus(
    id: string,
    status: TodoStatus,
    order?: number
  ): Promise<Todo> {
    const todos = this.getTodos();
    const index = todos.findIndex((t) => t.id === id);

    if (index === -1) {
      throw new Error(`Todo not found: ${id}`);
    }

    const updated: LocalTodo = {
      ...todos[index],
      status,
      order: order ?? this.getNextOrder(todos, status),
      updatedAt: new Date().toISOString(),
    };

    todos[index] = updated;
    this.saveTodos(todos);

    return this.toTodo(updated);
  }

  async delete(id: string): Promise<void> {
    const todos = this.getTodos();
    const filtered = todos.filter((t) => t.id !== id);
    this.saveTodos(filtered);
  }

  async deleteCompleted(): Promise<number> {
    const todos = this.getTodos();
    const remaining = todos.filter((t) => t.status !== "completed");
    const deleted = todos.length - remaining.length;
    this.saveTodos(remaining);
    return deleted;
  }

  async reorder(todoIds: string[], status: TodoStatus): Promise<void> {
    const todos = this.getTodos();

    todoIds.forEach((id, index) => {
      const todoIndex = todos.findIndex((t) => t.id === id);
      if (todoIndex !== -1) {
        todos[todoIndex] = {
          ...todos[todoIndex],
          status,
          order: index,
          updatedAt: new Date().toISOString(),
        };
      }
    });

    this.saveTodos(todos);
  }
}

// ============================================
// UTILITY FUNCTIONS FOR SYNC
// ============================================

/**
 * Get all local todos (for sync)
 */
export function getLocalTodos(): LocalTodo[] {
  if (typeof window === "undefined") return [];

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/**
 * Clear all local todos (after sync)
 */
export function clearLocalTodos(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Check if there are local todos to sync
 */
export function hasLocalTodos(): boolean {
  return getLocalTodos().length > 0;
}

/**
 * Singleton instance for client-side use
 */
let localStorageInstance: LocalTodoStorage | null = null;

export function getLocalStorage(): LocalTodoStorage {
  if (!localStorageInstance) {
    localStorageInstance = new LocalTodoStorage();
  }
  return localStorageInstance;
}
```

---

## Task 3.4: Implement Database Storage

### Create `lib/storage/db-storage.ts`

```typescript
import { db } from "@/db";
import { todos } from "@/db/schema";
import { eq, and, between, asc, desc } from "drizzle-orm";
import type {
  Todo,
  CreateTodoInput,
  UpdateTodoInput,
  TodoStatus,
} from "@/types/todo";
import type { TodoStorage } from "./types";

/**
 * Database implementation of TodoStorage
 * Used for authenticated users
 */
export class DatabaseTodoStorage implements TodoStorage {
  constructor(private userId: string) {}

  async getAll(): Promise<Todo[]> {
    const result = await db
      .select()
      .from(todos)
      .where(eq(todos.userId, this.userId))
      .orderBy(asc(todos.order));

    return result.map(this.mapToTodo);
  }

  async getById(id: string): Promise<Todo | null> {
    const result = await db
      .select()
      .from(todos)
      .where(and(eq(todos.id, id), eq(todos.userId, this.userId)))
      .limit(1);

    return result[0] ? this.mapToTodo(result[0]) : null;
  }

  async getByStatus(status: TodoStatus): Promise<Todo[]> {
    const result = await db
      .select()
      .from(todos)
      .where(and(eq(todos.userId, this.userId), eq(todos.status, status)))
      .orderBy(asc(todos.order));

    return result.map(this.mapToTodo);
  }

  async getByDateRange(start: Date, end: Date): Promise<Todo[]> {
    const result = await db
      .select()
      .from(todos)
      .where(
        and(
          eq(todos.userId, this.userId),
          between(todos.dueDate, start, end)
        )
      )
      .orderBy(asc(todos.dueDate));

    return result.map(this.mapToTodo);
  }

  async create(input: CreateTodoInput): Promise<Todo> {
    const status = input.status || "todo";

    // Get next order for the status
    const maxOrderResult = await db
      .select({ order: todos.order })
      .from(todos)
      .where(and(eq(todos.userId, this.userId), eq(todos.status, status)))
      .orderBy(desc(todos.order))
      .limit(1);

    const nextOrder = (maxOrderResult[0]?.order ?? -1) + 1;

    const [newTodo] = await db
      .insert(todos)
      .values({
        userId: this.userId,
        title: input.title,
        description: input.description || null,
        status,
        priority: input.priority || "medium",
        category: input.category || null,
        dueDate: input.dueDate || null,
        order: nextOrder,
      })
      .returning();

    return this.mapToTodo(newTodo);
  }

  async update(id: string, input: UpdateTodoInput): Promise<Todo> {
    const [updated] = await db
      .update(todos)
      .set({
        ...(input.title !== undefined && { title: input.title }),
        ...(input.description !== undefined && {
          description: input.description,
        }),
        ...(input.status !== undefined && { status: input.status }),
        ...(input.priority !== undefined && { priority: input.priority }),
        ...(input.category !== undefined && { category: input.category }),
        ...(input.dueDate !== undefined && { dueDate: input.dueDate }),
        ...(input.order !== undefined && { order: input.order }),
        updatedAt: new Date(),
      })
      .where(and(eq(todos.id, id), eq(todos.userId, this.userId)))
      .returning();

    if (!updated) {
      throw new Error(`Todo not found: ${id}`);
    }

    return this.mapToTodo(updated);
  }

  async updateStatus(
    id: string,
    status: TodoStatus,
    order?: number
  ): Promise<Todo> {
    // If no order provided, get next order for target status
    let targetOrder = order;
    if (targetOrder === undefined) {
      const maxOrderResult = await db
        .select({ order: todos.order })
        .from(todos)
        .where(and(eq(todos.userId, this.userId), eq(todos.status, status)))
        .orderBy(desc(todos.order))
        .limit(1);

      targetOrder = (maxOrderResult[0]?.order ?? -1) + 1;
    }

    const [updated] = await db
      .update(todos)
      .set({
        status,
        order: targetOrder,
        updatedAt: new Date(),
      })
      .where(and(eq(todos.id, id), eq(todos.userId, this.userId)))
      .returning();

    if (!updated) {
      throw new Error(`Todo not found: ${id}`);
    }

    return this.mapToTodo(updated);
  }

  async delete(id: string): Promise<void> {
    await db
      .delete(todos)
      .where(and(eq(todos.id, id), eq(todos.userId, this.userId)));
  }

  async deleteCompleted(): Promise<number> {
    const result = await db
      .delete(todos)
      .where(
        and(eq(todos.userId, this.userId), eq(todos.status, "completed"))
      )
      .returning({ id: todos.id });

    return result.length;
  }

  async reorder(todoIds: string[], status: TodoStatus): Promise<void> {
    // Update each todo's order in a transaction
    await db.transaction(async (tx) => {
      for (let i = 0; i < todoIds.length; i++) {
        await tx
          .update(todos)
          .set({
            status,
            order: i,
            updatedAt: new Date(),
          })
          .where(and(eq(todos.id, todoIds[i]), eq(todos.userId, this.userId)));
      }
    });
  }

  /**
   * Map database row to Todo type
   */
  private mapToTodo(row: typeof todos.$inferSelect): Todo {
    return {
      id: row.id,
      userId: row.userId,
      title: row.title,
      description: row.description,
      status: row.status,
      priority: row.priority,
      category: row.category,
      dueDate: row.dueDate,
      order: row.order,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
}
```

---

## Task 3.5: Create Storage Factory

### Create `lib/storage/index.ts`

```typescript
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
```

---

## Task 3.6: Implement Sync Logic

### Create `lib/sync/sync-todos.ts`

```typescript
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
```

### Create `components/providers/SyncProvider.tsx`

```typescript
"use client";

import { useEffect, useState, createContext, useContext } from "react";
import { useSession } from "@/lib/auth-client";
import { getLocalTodos, clearLocalTodos, hasLocalTodos } from "@/lib/storage";
import { syncTodosAction } from "@/app/actions/todos";

interface SyncContextValue {
  isSyncing: boolean;
  syncResult: { synced: number; skipped: number } | null;
  error: string | null;
}

const SyncContext = createContext<SyncContextValue>({
  isSyncing: false,
  syncResult: null,
  error: null,
});

export function useSyncStatus() {
  return useContext(SyncContext);
}

interface SyncProviderProps {
  children: React.ReactNode;
}

export function SyncProvider({ children }: SyncProviderProps) {
  const { data: session, isPending } = useSession();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{
    synced: number;
    skipped: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasSynced, setHasSynced] = useState(false);

  useEffect(() => {
    // Only run when:
    // 1. Session is loaded (not pending)
    // 2. User is authenticated
    // 3. Haven't synced yet this session
    // 4. There are local todos to sync
    if (isPending || !session?.user || hasSynced) {
      return;
    }

    // Check if there are local todos
    if (!hasLocalTodos()) {
      setHasSynced(true);
      return;
    }

    // Perform sync
    const performSync = async () => {
      setIsSyncing(true);
      setError(null);

      try {
        const localTodos = getLocalTodos();
        const result = await syncTodosAction(localTodos);

        if (result.errors.length > 0) {
          setError(result.errors.join(", "));
        } else {
          // Clear localStorage only on successful sync
          clearLocalTodos();
          setSyncResult({
            synced: result.synced,
            skipped: result.skipped,
          });
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Sync failed";
        setError(message);
      } finally {
        setIsSyncing(false);
        setHasSynced(true);
      }
    };

    performSync();
  }, [session, isPending, hasSynced]);

  return (
    <SyncContext.Provider value={{ isSyncing, syncResult, error }}>
      {children}
      {/* Optional: Sync notification toast */}
      {isSyncing && (
        <div className="fixed bottom-4 right-4 z-50 border-3 border-foreground bg-accent-yellow p-4 shadow-brutal">
          <p className="font-bold">Syncing your todos...</p>
        </div>
      )}
      {syncResult && syncResult.synced > 0 && (
        <div className="fixed bottom-4 right-4 z-50 border-3 border-foreground bg-secondary p-4 shadow-brutal">
          <p className="font-bold">
            Synced {syncResult.synced} todo{syncResult.synced !== 1 ? "s" : ""}!
          </p>
        </div>
      )}
      {error && (
        <div className="fixed bottom-4 right-4 z-50 border-3 border-foreground bg-primary p-4 shadow-brutal">
          <p className="font-bold text-background">Sync error: {error}</p>
        </div>
      )}
    </SyncContext.Provider>
  );
}
```

---

## Storage Selection Logic

```
┌─────────────────────────────────────────────────────────────────┐
│                    STORAGE SELECTION                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  User visits app                                                 │
│         │                                                         │
│         ▼                                                         │
│  ┌─────────────────┐                                             │
│  │ Is user signed  │                                             │
│  │      in?        │                                             │
│  └────────┬────────┘                                             │
│           │                                                       │
│     ┌─────┴─────┐                                                │
│     │           │                                                │
│    YES          NO                                               │
│     │           │                                                │
│     ▼           ▼                                                │
│  ┌──────────┐ ┌──────────────┐                                  │
│  │ Database │ │ localStorage │                                  │
│  │ Storage  │ │ Storage      │                                  │
│  └──────────┘ └──────────────┘                                  │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                    SYNC ON LOGIN                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  User signs in                                                   │
│         │                                                         │
│         ▼                                                         │
│  SyncProvider detects session                                    │
│         │                                                         │
│         ▼                                                         │
│  Check localStorage for todos                                    │
│         │                                                         │
│     ┌───┴───┐                                                    │
│     │       │                                                    │
│   Found    None                                                  │
│     │       │                                                    │
│     ▼       ▼                                                    │
│  Call      Done                                                  │
│  syncTodosAction                                                 │
│         │                                                         │
│         ▼                                                         │
│  Server checks existing localIds                                 │
│         │                                                         │
│         ▼                                                         │
│  Insert non-duplicate todos                                      │
│         │                                                         │
│         ▼                                                         │
│  Clear localStorage                                              │
│         │                                                         │
│         ▼                                                         │
│  Show success notification                                       │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Verification Checklist

- [ ] `types/todo.ts` created with all types and constants
- [ ] `lib/storage/types.ts` interface defined
- [ ] `lib/storage/local-storage.ts` implements all methods
- [ ] `lib/storage/db-storage.ts` implements all methods
- [ ] `lib/storage/index.ts` exports factory function
- [ ] `lib/sync/sync-todos.ts` handles migration
- [ ] `components/providers/SyncProvider.tsx` triggers sync on login
- [ ] localStorage CRUD operations work
- [ ] Database CRUD operations work
- [ ] Sync migrates data without duplicates
- [ ] localStorage is cleared after sync

---

## Common Issues & Solutions

### Issue: "localStorage is not defined"
**Solution**: Add `typeof window !== "undefined"` check before accessing localStorage. This happens during SSR.

### Issue: Duplicate todos after sync
**Solution**: The `localId` field prevents this. Ensure each localStorage todo has a unique `localId` and the sync checks for existing `syncedFromLocalId` values.

### Issue: Sync runs multiple times
**Solution**: The `hasSynced` state in SyncProvider prevents duplicate sync attempts. Ensure this state persists through re-renders.

### Issue: Order values not unique
**Solution**: When getting next order, use `MAX(order) + 1`. The current implementation handles this correctly.

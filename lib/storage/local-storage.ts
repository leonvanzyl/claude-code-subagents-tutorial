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

// Security: Input validation constants
const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 2000;

/**
 * Sanitize and validate string input to prevent XSS and injection attacks
 * Trims whitespace and validates length
 */
function sanitizeString(input: string | undefined | null, maxLength: number): string | null {
  if (!input) return null;

  // Trim whitespace
  const trimmed = input.trim();

  // Validate length
  if (trimmed.length === 0) return null;
  if (trimmed.length > maxLength) {
    throw new Error(`Input exceeds maximum length of ${maxLength} characters`);
  }

  // Basic XSS prevention: remove any HTML-like tags
  // Note: This is a basic sanitization. For production, consider using a library like DOMPurify
  const sanitized = trimmed
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');

  return sanitized;
}

/**
 * Sanitize title input
 */
function sanitizeTitle(title: string): string {
  const sanitized = sanitizeString(title, MAX_TITLE_LENGTH);
  if (!sanitized) {
    throw new Error('Title cannot be empty');
  }
  return sanitized;
}

/**
 * Sanitize description input
 */
function sanitizeDescription(description: string | undefined | null): string | null {
  if (!description) return null;
  return sanitizeString(description, MAX_DESCRIPTION_LENGTH);
}

/**
 * localStorage implementation of TodoStorage
 * Used for guest users who haven't signed in
 */
export class LocalTodoStorage implements TodoStorage {
  /**
   * Read todos from localStorage with validation
   */
  private getTodos(): LocalTodo[] {
    if (typeof window === "undefined") return [];

    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];

      const parsed = JSON.parse(data);

      // Validate data integrity
      if (!Array.isArray(parsed)) {
        console.error("Invalid localStorage data: expected array, got", typeof parsed);
        this.recoverFromCorruption();
        return [];
      }

      // Validate each todo has required fields
      const validTodos = parsed.filter((todo: any) => {
        const isValid = todo &&
          typeof todo.id === "string" &&
          typeof todo.title === "string" &&
          typeof todo.status === "string" &&
          typeof todo.priority === "string";

        if (!isValid) {
          console.warn("Skipping invalid todo in localStorage:", todo);
        }

        return isValid;
      });

      return validTodos as LocalTodo[];
    } catch (error) {
      console.error("Failed to parse localStorage todos:", error);
      this.recoverFromCorruption();
      return [];
    }
  }

  /**
   * Recover from corrupted localStorage data
   */
  private recoverFromCorruption(): void {
    try {
      // Attempt to backup corrupted data
      const corrupted = localStorage.getItem(STORAGE_KEY);
      if (corrupted) {
        localStorage.setItem(`${STORAGE_KEY}-corrupted-${Date.now()}`, corrupted);
        console.log("Backed up corrupted data to localStorage");
      }

      // Clear the corrupted data
      localStorage.removeItem(STORAGE_KEY);
      console.log("Cleared corrupted todos from localStorage");
    } catch (error) {
      console.error("Failed to recover from corruption:", error);
    }
  }

  /**
   * Write todos to localStorage with validation
   */
  private saveTodos(todos: LocalTodo[]): void {
    if (typeof window === "undefined") return;

    try {
      // Validate todos array before saving
      if (!Array.isArray(todos)) {
        throw new Error("saveTodos: expected array, got " + typeof todos);
      }

      const serialized = JSON.stringify(todos);
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch (error) {
      // Check if quota exceeded
      if (error instanceof DOMException && error.name === "QuotaExceededError") {
        console.error("localStorage quota exceeded. Cannot save todos.");
        // Attempt to free up space by removing old backups
        this.cleanupOldBackups();
      } else {
        console.error("Failed to save todos to localStorage:", error);
      }
      throw error; // Re-throw so caller knows save failed
    }
  }

  /**
   * Clean up old corrupted data backups
   */
  private cleanupOldBackups(): void {
    try {
      const keys = Object.keys(localStorage);
      const backupKeys = keys.filter((k) => k.startsWith(`${STORAGE_KEY}-corrupted-`));

      // Remove all but the most recent backup
      if (backupKeys.length > 1) {
        backupKeys.sort().slice(0, -1).forEach((key) => {
          localStorage.removeItem(key);
        });
        console.log(`Cleaned up ${backupKeys.length - 1} old backups`);
      }
    } catch (error) {
      console.error("Failed to cleanup old backups:", error);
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
   * Fixed to handle empty arrays properly
   */
  private getNextOrder(todos: LocalTodo[], status: TodoStatus): number {
    const statusTodos = todos.filter((t) => t.status === status);

    // Handle empty array case
    if (statusTodos.length === 0) return 0;

    // Get all order values, filter out invalid ones
    const orders = statusTodos
      .map((t) => t.order)
      .filter((order) => typeof order === "number" && !isNaN(order));

    // If no valid orders, start at 0
    if (orders.length === 0) return 0;

    // Return max + 1
    return Math.max(...orders) + 1;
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

    // Sanitize inputs to prevent XSS
    const sanitizedTitle = sanitizeTitle(input.title);
    const sanitizedDescription = sanitizeDescription(input.description);

    const newTodo: LocalTodo = {
      id: crypto.randomUUID(),
      localId: crypto.randomUUID(), // For sync tracking
      title: sanitizedTitle,
      description: sanitizedDescription,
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

    // Sanitize title and description if provided
    const sanitizedUpdates: Partial<LocalTodo> = {};

    if (input.title !== undefined) {
      sanitizedUpdates.title = sanitizeTitle(input.title);
    }

    if (input.description !== undefined) {
      sanitizedUpdates.description = sanitizeDescription(input.description);
    }

    const updated: LocalTodo = {
      ...todos[index],
      ...sanitizedUpdates,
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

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

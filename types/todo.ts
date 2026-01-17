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
// CONSTANTS - Moved to lib/constants.ts
// Re-export here for backward compatibility
// ============================================

// Import from centralized location
import {
  STATUS_CONFIG as _STATUS_CONFIG,
  PRIORITY_CONFIG as _PRIORITY_CONFIG,
  CATEGORY_CONFIG as _CATEGORY_CONFIG,
  STATUSES as _STATUSES,
  PRIORITIES as _PRIORITIES,
  CATEGORIES as _CATEGORIES
} from '@/lib/constants';

// Re-export with proper types
export const STATUS_CONFIG = _STATUS_CONFIG;
export const PRIORITY_CONFIG = _PRIORITY_CONFIG;
export const CATEGORY_CONFIG = _CATEGORY_CONFIG;
export const STATUSES = _STATUSES;
export const PRIORITIES = _PRIORITIES;
export const CATEGORIES = _CATEGORIES;

# Types and Constants Reference

## Overview

This document consolidates all TypeScript types, enums, and constants used throughout the application. These are the source of truth for data structures.

---

## Core Types (`types/todo.ts`)

Already defined in `04-storage-layer.md`. This section provides additional type utilities.

### Date Utility Types

```typescript
// types/date.ts

/**
 * Calendar view modes
 */
export type CalendarViewMode = "day" | "week" | "month";

/**
 * Date range for queries
 */
export interface DateRange {
  start: Date;
  end: Date;
}

/**
 * Calendar day representation
 */
export interface CalendarDay {
  date: Date;
  isToday: boolean;
  isCurrentMonth: boolean;
  isSelected: boolean;
  todos: Todo[];
}

/**
 * Calendar week representation
 */
export interface CalendarWeek {
  weekNumber: number;
  days: CalendarDay[];
}

/**
 * Calendar month representation
 */
export interface CalendarMonth {
  year: number;
  month: number; // 0-indexed
  weeks: CalendarWeek[];
}
```

### Filter Types

```typescript
// types/filter.ts

import type { TodoCategory, TodoPriority } from "./todo";

/**
 * URL search params for filters
 */
export interface FilterParams {
  category?: string; // Comma-separated categories
  priority?: string; // Comma-separated priorities
  overdue?: string; // "true" or undefined
}

/**
 * Parsed filter state
 */
export interface ParsedFilters {
  categories: TodoCategory[];
  priorities: TodoPriority[];
  showOverdueOnly: boolean;
}

/**
 * Filter action types for reducer
 */
export type FilterAction =
  | { type: "TOGGLE_CATEGORY"; payload: TodoCategory }
  | { type: "TOGGLE_PRIORITY"; payload: TodoPriority }
  | { type: "TOGGLE_OVERDUE" }
  | { type: "CLEAR_ALL" }
  | { type: "SET_FILTERS"; payload: ParsedFilters };
```

### Keyboard Navigation Types

```typescript
// types/keyboard.ts

import type { TodoStatus } from "./todo";

/**
 * Keyboard navigation state
 */
export interface KeyboardNavState {
  focusedColumnIndex: number; // 0, 1, or 2
  focusedCardIndex: number; // -1 means column header
  isNavigating: boolean; // True when using keyboard nav
}

/**
 * Keyboard shortcut definition
 */
export interface KeyboardShortcut {
  key: string;
  description: string;
  category: "navigation" | "actions" | "views" | "filters";
}

/**
 * Focus target for navigation
 */
export interface FocusTarget {
  columnId: TodoStatus;
  cardIndex: number;
}
```

### UI State Types

```typescript
// types/ui.ts

/**
 * Modal state
 */
export interface ModalState {
  isOpen: boolean;
  mode: "create" | "edit";
  todoId?: string;
  defaultStatus?: TodoStatus;
}

/**
 * Drag and drop state
 */
export interface DragState {
  isDragging: boolean;
  draggedTodoId: string | null;
  sourceColumn: TodoStatus | null;
  targetColumn: TodoStatus | null;
}

/**
 * Toast notification
 */
export interface Toast {
  id: string;
  type: "success" | "error" | "info";
  message: string;
  duration?: number;
}
```

---

## Constants (`lib/constants.ts`)

### Complete Constants File

```typescript
// lib/constants.ts

import type { TodoStatus, TodoPriority, TodoCategory } from "@/types/todo";

// ============================================
// STATUS CONFIGURATION
// ============================================

export const STATUS_CONFIG: Record<
  TodoStatus,
  {
    label: string;
    color: string;
    bgColor: string;
  }
> = {
  todo: {
    label: "To Do",
    color: "text-amber-800",
    bgColor: "bg-amber-100",
  },
  "in-progress": {
    label: "In Progress",
    color: "text-blue-800",
    bgColor: "bg-blue-100",
  },
  completed: {
    label: "Completed",
    color: "text-green-800",
    bgColor: "bg-green-100",
  },
};

export const STATUSES: TodoStatus[] = ["todo", "in-progress", "completed"];

// ============================================
// PRIORITY CONFIGURATION
// ============================================

export const PRIORITY_CONFIG: Record<
  TodoPriority,
  {
    label: string;
    color: string;
    bgColor: string;
    sortOrder: number;
  }
> = {
  low: {
    label: "Low",
    color: "text-white",
    bgColor: "bg-accent-blue",
    sortOrder: 1,
  },
  medium: {
    label: "Medium",
    color: "text-foreground",
    bgColor: "bg-accent-yellow",
    sortOrder: 2,
  },
  high: {
    label: "High",
    color: "text-white",
    bgColor: "bg-primary",
    sortOrder: 3,
  },
};

export const PRIORITIES: TodoPriority[] = ["low", "medium", "high"];

// ============================================
// CATEGORY CONFIGURATION
// ============================================

export const CATEGORY_CONFIG: Record<
  TodoCategory,
  {
    label: string;
    color: string;
    bgColor: string;
    icon: string;
  }
> = {
  work: {
    label: "Work",
    color: "text-white",
    bgColor: "bg-accent-blue",
    icon: "briefcase",
  },
  personal: {
    label: "Personal",
    color: "text-white",
    bgColor: "bg-accent-purple",
    icon: "user",
  },
  health: {
    label: "Health",
    color: "text-white",
    bgColor: "bg-secondary",
    icon: "heart",
  },
  finance: {
    label: "Finance",
    color: "text-foreground",
    bgColor: "bg-accent-yellow",
    icon: "dollar",
  },
  other: {
    label: "Other",
    color: "text-white",
    bgColor: "bg-gray-500",
    icon: "tag",
  },
};

export const CATEGORIES: TodoCategory[] = [
  "work",
  "personal",
  "health",
  "finance",
  "other",
];

// ============================================
// KEYBOARD SHORTCUTS
// ============================================

export const KEYBOARD_SHORTCUTS = {
  // Navigation (Kanban)
  MOVE_LEFT: { key: "h", alt: "ArrowLeft", description: "Previous column" },
  MOVE_RIGHT: { key: "l", alt: "ArrowRight", description: "Next column" },
  MOVE_UP: { key: "k", alt: "ArrowUp", description: "Previous card" },
  MOVE_DOWN: { key: "j", alt: "ArrowDown", description: "Next card" },

  // Navigation (Calendar)
  NAV_PREV: { key: "h", alt: "ArrowLeft", description: "Previous period" },
  NAV_NEXT: { key: "l", alt: "ArrowRight", description: "Next period" },
  NAV_TODAY: { key: "t", description: "Go to today" },

  // View switching
  VIEW_DAY: { key: "d", description: "Day view" },
  VIEW_WEEK: { key: "w", description: "Week view" },
  VIEW_MONTH: { key: "m", description: "Month view" },

  // Actions
  NEW_TODO: { key: "n", description: "New todo" },
  EDIT_TODO: { key: "Enter", description: "Edit selected" },
  DELETE_TODO: { key: "Delete", alt: "Backspace", description: "Delete selected" },
  QUICK_MOVE_1: { key: "1", description: "Move to To Do" },
  QUICK_MOVE_2: { key: "2", description: "Move to In Progress" },
  QUICK_MOVE_3: { key: "3", description: "Move to Completed" },

  // Filters
  FILTER_CLEAR: { key: "c", description: "Clear filters" },
  FILTER_OVERDUE: { key: "o", description: "Toggle overdue filter" },

  // General
  CLOSE: { key: "Escape", description: "Close modal / Cancel" },
  HELP: { key: "?", description: "Show shortcuts" },
} as const;

// ============================================
// CALENDAR CONSTANTS
// ============================================

export const DAYS_OF_WEEK = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const DAYS_OF_WEEK_SHORT = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

// ============================================
// STORAGE CONSTANTS
// ============================================

export const STORAGE_KEYS = {
  TODOS: "kanban-todos",
  PREFERENCES: "kanban-preferences",
  KEYBOARD_HINTS_DISMISSED: "kanban-keyboard-hints-dismissed",
} as const;

// ============================================
// UI CONSTANTS
// ============================================

export const UI = {
  // Animation durations (ms)
  ANIMATION_FAST: 100,
  ANIMATION_NORMAL: 200,
  ANIMATION_SLOW: 300,

  // Debounce delays (ms)
  DEBOUNCE_SEARCH: 300,
  DEBOUNCE_RESIZE: 100,

  // Toast durations (ms)
  TOAST_SUCCESS: 3000,
  TOAST_ERROR: 5000,
  TOAST_INFO: 4000,

  // Breakpoints (px)
  BREAKPOINT_SM: 640,
  BREAKPOINT_MD: 768,
  BREAKPOINT_LG: 1024,
  BREAKPOINT_XL: 1280,

  // Card dimensions
  CARD_MIN_HEIGHT: 100,
  CARD_MAX_DESCRIPTION_LINES: 2,

  // Calendar
  CALENDAR_CELL_MIN_HEIGHT: 80,
  CALENDAR_MAX_TODOS_VISIBLE: 3,
} as const;

// ============================================
// ERROR MESSAGES
// ============================================

export const ERROR_MESSAGES = {
  // Validation
  TITLE_REQUIRED: "Title is required",
  TITLE_TOO_LONG: "Title must be 200 characters or less",
  DESCRIPTION_TOO_LONG: "Description must be 2000 characters or less",
  INVALID_DATE: "Please enter a valid date",
  INVALID_PRIORITY: "Invalid priority level",
  INVALID_CATEGORY: "Invalid category",
  INVALID_STATUS: "Invalid status",

  // Operations
  TODO_NOT_FOUND: "Todo not found",
  CREATE_FAILED: "Failed to create todo",
  UPDATE_FAILED: "Failed to update todo",
  DELETE_FAILED: "Failed to delete todo",
  SYNC_FAILED: "Failed to sync todos",

  // Auth
  AUTH_REQUIRED: "Please sign in to continue",
  SESSION_EXPIRED: "Your session has expired",

  // Generic
  UNKNOWN_ERROR: "An unexpected error occurred",
  NETWORK_ERROR: "Network error. Please check your connection.",
} as const;

// ============================================
// SUCCESS MESSAGES
// ============================================

export const SUCCESS_MESSAGES = {
  TODO_CREATED: "Todo created",
  TODO_UPDATED: "Todo updated",
  TODO_DELETED: "Todo deleted",
  TODOS_CLEARED: "Completed todos cleared",
  SYNC_COMPLETE: "Todos synced successfully",
} as const;
```

---

## Type Utilities (`types/utils.ts`)

```typescript
// types/utils.ts

/**
 * Make all properties in T optional and nullable
 */
export type PartialNullable<T> = {
  [P in keyof T]?: T[P] | null;
};

/**
 * Extract the type of array elements
 */
export type ArrayElement<T> = T extends readonly (infer U)[] ? U : never;

/**
 * Make specific keys required
 */
export type RequireKeys<T, K extends keyof T> = T & Required<Pick<T, K>>;

/**
 * Omit keys with undefined/null values
 */
export type NonNullableFields<T> = {
  [P in keyof T]: NonNullable<T[P]>;
};

/**
 * Create a type with only the specified keys
 */
export type PickByValue<T, V> = {
  [P in keyof T as T[P] extends V ? P : never]: T[P];
};

/**
 * Utility for exhaustive switch statements
 */
export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${value}`);
}

/**
 * Type guard for checking if value is defined
 */
export function isDefined<T>(value: T | undefined | null): value is T {
  return value !== undefined && value !== null;
}

/**
 * Type-safe object keys
 */
export function typedKeys<T extends object>(obj: T): (keyof T)[] {
  return Object.keys(obj) as (keyof T)[];
}

/**
 * Type-safe object entries
 */
export function typedEntries<T extends object>(
  obj: T
): [keyof T, T[keyof T]][] {
  return Object.entries(obj) as [keyof T, T[keyof T]][];
}
```

---

## Index Exports (`types/index.ts`)

```typescript
// types/index.ts

// Core todo types
export type {
  Todo,
  LocalTodo,
  TodoStatus,
  TodoPriority,
  TodoCategory,
  CreateTodoInput,
  UpdateTodoInput,
  TodoFilters,
  TodosByStatus,
  SyncResult,
} from "./todo";

export {
  STATUS_CONFIG,
  PRIORITY_CONFIG,
  CATEGORY_CONFIG,
  STATUSES,
  PRIORITIES,
  CATEGORIES,
  DEFAULT_FILTERS,
} from "./todo";

// Date types
export type {
  CalendarViewMode,
  DateRange,
  CalendarDay,
  CalendarWeek,
  CalendarMonth,
} from "./date";

// Filter types
export type {
  FilterParams,
  ParsedFilters,
  FilterAction,
} from "./filter";

// Keyboard types
export type {
  KeyboardNavState,
  KeyboardShortcut,
  FocusTarget,
} from "./keyboard";

// UI types
export type {
  ModalState,
  DragState,
  Toast,
} from "./ui";

// Utility types
export type {
  PartialNullable,
  ArrayElement,
  RequireKeys,
  NonNullableFields,
} from "./utils";

export {
  assertNever,
  isDefined,
  typedKeys,
  typedEntries,
} from "./utils";
```

---

## Usage Examples

### Using Status Config

```typescript
import { STATUS_CONFIG, STATUSES } from "@/lib/constants";
import type { TodoStatus } from "@/types/todo";

function StatusBadge({ status }: { status: TodoStatus }) {
  const config = STATUS_CONFIG[status];

  return (
    <span className={`${config.bgColor} ${config.color} px-2 py-1`}>
      {config.label}
    </span>
  );
}
```

### Using Keyboard Shortcuts

```typescript
import { KEYBOARD_SHORTCUTS } from "@/lib/constants";

function handleKeyDown(event: KeyboardEvent) {
  const { key } = event;

  if (key === KEYBOARD_SHORTCUTS.NEW_TODO.key) {
    openNewTodoModal();
  } else if (
    key === KEYBOARD_SHORTCUTS.MOVE_LEFT.key ||
    key === KEYBOARD_SHORTCUTS.MOVE_LEFT.alt
  ) {
    moveFocusLeft();
  }
}
```

### Using Type Guards

```typescript
import { isDefined, assertNever } from "@/types/utils";
import type { TodoStatus } from "@/types/todo";

function getColumnColor(status: TodoStatus): string {
  switch (status) {
    case "todo":
      return "amber";
    case "in-progress":
      return "blue";
    case "completed":
      return "green";
    default:
      return assertNever(status); // TypeScript error if case missed
  }
}

// Filter out undefined values with type safety
const validTodos = todos.map((t) => t.dueDate).filter(isDefined);
// validTodos is Date[], not (Date | null)[]
```

---

## Verification Checklist

- [ ] All types defined in `types/` directory
- [ ] All constants defined in `lib/constants.ts`
- [ ] Index file exports all types
- [ ] TypeScript compiles without errors
- [ ] Constants match database enum values
- [ ] Keyboard shortcuts have no conflicts

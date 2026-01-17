// lib/constants.ts

import type { TodoStatus, TodoPriority, TodoCategory } from '@/types/todo';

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
    label: 'To Do',
    color: 'text-amber-800',
    bgColor: 'bg-amber-100',
  },
  'in-progress': {
    label: 'In Progress',
    color: 'text-blue-800',
    bgColor: 'bg-blue-100',
  },
  completed: {
    label: 'Completed',
    color: 'text-green-800',
    bgColor: 'bg-green-100',
  },
};

export const STATUSES: TodoStatus[] = ['todo', 'in-progress', 'completed'];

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
    label: 'Low',
    color: 'text-white',
    bgColor: 'bg-accent-blue',
    sortOrder: 1,
  },
  medium: {
    label: 'Medium',
    color: 'text-foreground',
    bgColor: 'bg-accent-yellow',
    sortOrder: 2,
  },
  high: {
    label: 'High',
    color: 'text-white',
    bgColor: 'bg-primary',
    sortOrder: 3,
  },
};

export const PRIORITIES: TodoPriority[] = ['low', 'medium', 'high'];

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
    label: 'Work',
    color: 'text-white',
    bgColor: 'bg-accent-blue',
    icon: 'briefcase',
  },
  personal: {
    label: 'Personal',
    color: 'text-white',
    bgColor: 'bg-accent-purple',
    icon: 'user',
  },
  health: {
    label: 'Health',
    color: 'text-white',
    bgColor: 'bg-secondary',
    icon: 'heart',
  },
  finance: {
    label: 'Finance',
    color: 'text-foreground',
    bgColor: 'bg-accent-yellow',
    icon: 'dollar',
  },
  other: {
    label: 'Other',
    color: 'text-white',
    bgColor: 'bg-gray-500',
    icon: 'tag',
  },
};

export const CATEGORIES: TodoCategory[] = [
  'work',
  'personal',
  'health',
  'finance',
  'other',
];

// ============================================
// KEYBOARD SHORTCUTS
// ============================================

export const KEYBOARD_SHORTCUTS = {
  // Navigation (Kanban)
  MOVE_LEFT: { key: 'h', alt: 'ArrowLeft', description: 'Previous column' },
  MOVE_RIGHT: { key: 'l', alt: 'ArrowRight', description: 'Next column' },
  MOVE_UP: { key: 'k', alt: 'ArrowUp', description: 'Previous card' },
  MOVE_DOWN: { key: 'j', alt: 'ArrowDown', description: 'Next card' },

  // Navigation (Calendar)
  NAV_PREV: { key: 'h', alt: 'ArrowLeft', description: 'Previous period' },
  NAV_NEXT: { key: 'l', alt: 'ArrowRight', description: 'Next period' },
  NAV_TODAY: { key: 't', description: 'Go to today' },

  // View switching
  VIEW_DAY: { key: 'd', description: 'Day view' },
  VIEW_WEEK: { key: 'w', description: 'Week view' },
  VIEW_MONTH: { key: 'm', description: 'Month view' },

  // Actions
  NEW_TODO: { key: 'n', description: 'New todo' },
  EDIT_TODO: { key: 'Enter', description: 'Edit selected' },
  DELETE_TODO: { key: 'Delete', alt: 'Backspace', description: 'Delete selected' },
  QUICK_MOVE_1: { key: '1', description: 'Move to To Do' },
  QUICK_MOVE_2: { key: '2', description: 'Move to In Progress' },
  QUICK_MOVE_3: { key: '3', description: 'Move to Completed' },

  // Filters
  FILTER_CLEAR: { key: 'c', description: 'Clear filters' },
  FILTER_OVERDUE: { key: 'o', description: 'Toggle overdue filter' },

  // General
  CLOSE: { key: 'Escape', description: 'Close modal / Cancel' },
  HELP: { key: '?', description: 'Show shortcuts' },
} as const;

// ============================================
// CALENDAR CONSTANTS
// ============================================

export const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const DAYS_OF_WEEK_SHORT = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
] as const;

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

// ============================================
// STORAGE CONSTANTS
// ============================================

export const STORAGE_KEYS = {
  TODOS: 'kanban-todos',
  PREFERENCES: 'kanban-preferences',
  KEYBOARD_HINTS_DISMISSED: 'kanban-keyboard-hints-dismissed',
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
  TITLE_REQUIRED: 'Title is required',
  TITLE_TOO_LONG: 'Title must be 200 characters or less',
  DESCRIPTION_TOO_LONG: 'Description must be 2000 characters or less',
  INVALID_DATE: 'Please enter a valid date',
  INVALID_PRIORITY: 'Invalid priority level',
  INVALID_CATEGORY: 'Invalid category',
  INVALID_STATUS: 'Invalid status',

  // Operations
  TODO_NOT_FOUND: 'Todo not found',
  CREATE_FAILED: 'Failed to create todo',
  UPDATE_FAILED: 'Failed to update todo',
  DELETE_FAILED: 'Failed to delete todo',
  SYNC_FAILED: 'Failed to sync todos',

  // Auth
  AUTH_REQUIRED: 'Please sign in to continue',
  SESSION_EXPIRED: 'Your session has expired',

  // Generic
  UNKNOWN_ERROR: 'An unexpected error occurred',
  NETWORK_ERROR: 'Network error. Please check your connection.',
} as const;

// ============================================
// SUCCESS MESSAGES
// ============================================

export const SUCCESS_MESSAGES = {
  TODO_CREATED: 'Todo created',
  TODO_UPDATED: 'Todo updated',
  TODO_DELETED: 'Todo deleted',
  TODOS_CLEARED: 'Completed todos cleared',
  SYNC_COMPLETE: 'Todos synced successfully',
} as const;

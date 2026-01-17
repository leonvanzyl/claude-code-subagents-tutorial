// types/filters.ts

import type { TodoCategory, TodoPriority, TodoStatus, Todo } from './todo';

/**
 * Main filter state
 */
export interface FilterState {
  categories: TodoCategory[];
  priorities: TodoPriority[];
  overdue: boolean;
}

/**
 * Filter context value with actions
 */
export interface FilterContextValue {
  filters: FilterState;
  setCategories: (categories: TodoCategory[]) => void;
  setPriorities: (priorities: TodoPriority[]) => void;
  setOverdue: (overdue: boolean) => void;
  toggleCategory: (category: TodoCategory) => void;
  togglePriority: (priority: TodoPriority) => void;
  toggleOverdue: () => void;
  clearFilters: () => void;
  clearCategories: () => void;
  clearPriorities: () => void;
  hasActiveFilters: boolean;
  activeFilterCount: number;
}

/**
 * Filter chip for displaying active filters
 */
export interface FilterChip {
  id: string;
  type: 'category' | 'priority' | 'overdue';
  label: string;
  value: string;
}

/**
 * Options for useFilters hook
 */
export interface UseFiltersOptions {
  syncToUrl?: boolean;
  persistKey?: string;
}

/**
 * URL schema for filter params
 * Example: ?category=work,personal&priority=high&overdue=true
 */
export interface FilterUrlParams {
  category?: string; // comma-separated categories
  priority?: string; // comma-separated priorities
  overdue?: string;  // 'true' or undefined
}

/**
 * Re-export for convenience
 */
export type { TodoCategory as Category, TodoPriority as Priority, TodoStatus, Todo };

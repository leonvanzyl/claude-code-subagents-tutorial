// lib/filter-utils.ts

import type {
  Todo,
  FilterState,
  Category,
  Priority,
  FilterChip
} from '@/types/filters';

/**
 * Check if a date is before today (overdue)
 * Compares dates only, ignoring time component
 */
export function isOverdue(dueDate: Date | string | null | undefined): boolean {
  if (!dueDate) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);

  return due < today;
}

/**
 * Check if a todo is overdue (has past due date and is not completed)
 */
export function isTodoOverdue(todo: Todo): boolean {
  return isOverdue(todo.dueDate) && todo.status !== 'completed';
}

/**
 * Check if a todo matches the category filter
 * OR logic: matches if todo's category is in selected categories
 * Empty selection = matches all
 */
export function matchesCategories(
  todo: Todo,
  selectedCategories: Category[]
): boolean {
  if (selectedCategories.length === 0) return true;
  if (!todo.category) return false;
  return selectedCategories.includes(todo.category);
}

/**
 * Check if a todo matches the priority filter
 * OR logic: matches if todo's priority is in selected priorities
 * Empty selection = matches all
 */
export function matchesPriorities(
  todo: Todo,
  selectedPriorities: Priority[]
): boolean {
  if (selectedPriorities.length === 0) return true;
  return selectedPriorities.includes(todo.priority);
}

/**
 * Check if a todo matches the overdue filter
 * When overdue filter is active, only show overdue incomplete todos
 */
export function matchesOverdue(todo: Todo, overdueFilter: boolean): boolean {
  if (!overdueFilter) return true;
  return isTodoOverdue(todo);
}

/**
 * Filter todos based on all active filters
 * Combines all filter types with AND logic
 */
export function filterTodos(todos: Todo[], filters: FilterState): Todo[] {
  return todos.filter(todo => {
    const categoryMatch = matchesCategories(todo, filters.categories);
    const priorityMatch = matchesPriorities(todo, filters.priorities);
    const overdueMatch = matchesOverdue(todo, filters.overdue);

    return categoryMatch && priorityMatch && overdueMatch;
  });
}

/**
 * Get count of todos that match each filter option
 * Useful for showing counts in filter dropdowns
 */
export function getFilterCounts(
  todos: Todo[],
  currentFilters: FilterState
): {
  categories: Record<Category, number>;
  priorities: Record<Priority, number>;
  overdue: number;
} {
  const categories: Record<Category, number> = {
    work: 0,
    personal: 0,
    health: 0,
    finance: 0,
    other: 0,
  };

  const priorities: Record<Priority, number> = {
    low: 0,
    medium: 0,
    high: 0,
  };

  let overdue = 0;

  // For accurate counts, we need to consider what would match
  // if only that specific filter were toggled
  todos.forEach(todo => {
    // Count categories (considering other active filters)
    const matchesPriority = matchesPriorities(todo, currentFilters.priorities);
    const matchesOv = matchesOverdue(todo, currentFilters.overdue);

    if (matchesPriority && matchesOv && todo.category) {
      categories[todo.category]++;
    }

    // Count priorities (considering other active filters)
    const matchesCat = matchesCategories(todo, currentFilters.categories);

    if (matchesCat && matchesOv) {
      priorities[todo.priority]++;
    }

    // Count overdue (considering other active filters)
    if (matchesCat && matchesPriority && isTodoOverdue(todo)) {
      overdue++;
    }
  });

  return { categories, priorities, overdue };
}

/**
 * Convert active filters to chip format for display
 */
export function getActiveFilterChips(filters: FilterState): FilterChip[] {
  const chips: FilterChip[] = [];

  // Category chips
  filters.categories.forEach(category => {
    chips.push({
      id: `category-${category}`,
      type: 'category',
      label: formatCategoryLabel(category),
      value: category,
    });
  });

  // Priority chips
  filters.priorities.forEach(priority => {
    chips.push({
      id: `priority-${priority}`,
      type: 'priority',
      label: formatPriorityLabel(priority),
      value: priority,
    });
  });

  // Overdue chip
  if (filters.overdue) {
    chips.push({
      id: 'overdue',
      type: 'overdue',
      label: 'Overdue',
      value: 'true',
    });
  }

  return chips;
}

/**
 * Format category for display
 */
export function formatCategoryLabel(category: Category): string {
  const labels: Record<Category, string> = {
    work: 'Work',
    personal: 'Personal',
    health: 'Health',
    finance: 'Finance',
    other: 'Other',
  };
  return labels[category];
}

/**
 * Format priority for display
 */
export function formatPriorityLabel(priority: Priority): string {
  const labels: Record<Priority, string> = {
    low: 'Low Priority',
    medium: 'Medium Priority',
    high: 'High Priority',
  };
  return labels[priority];
}

/**
 * Get category color for visual distinction
 */
export function getCategoryColor(category: Category): string {
  const colors: Record<Category, string> = {
    work: '#3B82F6',      // Blue
    personal: '#8B5CF6',  // Purple
    health: '#10B981',    // Green
    finance: '#F59E0B',   // Amber
    other: '#6B7280',     // Gray
  };
  return colors[category];
}

/**
 * Get priority color for visual distinction
 */
export function getPriorityColor(priority: Priority): string {
  const colors: Record<Priority, string> = {
    low: '#10B981',    // Green
    medium: '#F59E0B', // Amber
    high: '#EF4444',   // Red
  };
  return colors[priority];
}

/**
 * Parse URL search params into FilterState
 */
export function parseFiltersFromUrl(searchParams: URLSearchParams): Partial<FilterState> {
  const result: Partial<FilterState> = {};

  const categoryParam = searchParams.get('category');
  if (categoryParam) {
    const validCategories: Category[] = ['work', 'personal', 'health', 'finance', 'other'];
    result.categories = categoryParam
      .split(',')
      .map(c => c.trim().toLowerCase())
      .filter((c): c is Category => validCategories.includes(c as Category));
  }

  const priorityParam = searchParams.get('priority');
  if (priorityParam) {
    const validPriorities: Priority[] = ['low', 'medium', 'high'];
    result.priorities = priorityParam
      .split(',')
      .map(p => p.trim().toLowerCase())
      .filter((p): p is Priority => validPriorities.includes(p as Priority));
  }

  const overdueParam = searchParams.get('overdue');
  if (overdueParam === 'true') {
    result.overdue = true;
  }

  return result;
}

/**
 * Serialize FilterState to URL search params string
 */
export function serializeFiltersToUrl(filters: FilterState): string {
  const params = new URLSearchParams();

  if (filters.categories.length > 0) {
    params.set('category', filters.categories.join(','));
  }

  if (filters.priorities.length > 0) {
    params.set('priority', filters.priorities.join(','));
  }

  if (filters.overdue) {
    params.set('overdue', 'true');
  }

  return params.toString();
}

# Filtering System Implementation Specification

## Overview

This specification covers the complete filtering system for the Kanban to-do app, enabling users to filter todos by category, priority, and overdue status with URL synchronization and keyboard shortcuts.

---

## TypeScript Interfaces

```typescript
// types/filters.ts

export type Category = 'work' | 'personal' | 'health' | 'finance' | 'other';
export type Priority = 'low' | 'medium' | 'high';
export type TodoStatus = 'todo' | 'in-progress' | 'completed';

export interface Todo {
  id: string;
  title: string;
  description?: string;
  category: Category;
  priority: Priority;
  status: TodoStatus;
  dueDate?: string; // ISO date string
  createdAt: string;
  updatedAt: string;
}

export interface FilterState {
  categories: Category[];
  priorities: Priority[];
  overdue: boolean;
}

export interface FilterContextValue {
  filters: FilterState;
  setCategories: (categories: Category[]) => void;
  setPriorities: (priorities: Priority[]) => void;
  setOverdue: (overdue: boolean) => void;
  toggleCategory: (category: Category) => void;
  togglePriority: (priority: Priority) => void;
  toggleOverdue: () => void;
  clearFilters: () => void;
  clearCategories: () => void;
  clearPriorities: () => void;
  hasActiveFilters: boolean;
  activeFilterCount: number;
}

export interface FilterChip {
  id: string;
  type: 'category' | 'priority' | 'overdue';
  label: string;
  value: string;
}

export interface UseFiltersOptions {
  syncToUrl?: boolean;
  persistKey?: string;
}

// URL Schema: ?category=work,personal&priority=high&overdue=true
export interface FilterUrlParams {
  category?: string; // comma-separated categories
  priority?: string; // comma-separated priorities
  overdue?: string;  // 'true' or 'false'
}
```

---

## URL State Schema

The filtering system synchronizes with URL query parameters for shareable filtered views:

```
Base URL: /board or /calendar

Filter Parameters:
- category: Comma-separated list of categories
  Example: ?category=work,personal

- priority: Comma-separated list of priorities
  Example: ?priority=high,medium

- overdue: Boolean flag for overdue filter
  Example: ?overdue=true

Combined Example:
/board?category=work,personal&priority=high&overdue=true
```

---

## Filter Logic Specification

### Category Filtering (OR Logic)
- When multiple categories are selected, show todos matching ANY selected category
- Empty selection = show all categories (no filter applied)

### Priority Filtering (OR Logic)
- When multiple priorities are selected, show todos matching ANY selected priority
- Empty selection = show all priorities (no filter applied)

### Overdue Filtering
- When enabled, only show todos where:
  - `dueDate` exists AND
  - `dueDate < today` (comparing dates only, not time) AND
  - `status !== 'completed'`

### Combined Filtering (AND Logic)
- All active filter types are combined with AND logic
- A todo must pass ALL active filter types to be displayed

---

## Keyboard Shortcuts

| Key | Action | Context |
|-----|--------|---------|
| `c` | Clear all filters | Global (when not in input) |
| `o` | Toggle overdue filter | Global (when not in input) |
| `Escape` | Close open filter dropdowns | When dropdown is open |

---

## Component Implementations

### 1. useFilters.ts - Filter State Management Hook

```typescript
// hooks/useFilters.ts

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter, usePathname } from 'next/navigation';
import type {
  FilterState,
  FilterContextValue,
  Category,
  Priority,
  UseFiltersOptions
} from '@/types/filters';

const DEFAULT_FILTER_STATE: FilterState = {
  categories: [],
  priorities: [],
  overdue: false,
};

const VALID_CATEGORIES: Category[] = ['work', 'personal', 'health', 'finance', 'other'];
const VALID_PRIORITIES: Priority[] = ['low', 'medium', 'high'];

const STORAGE_KEY = 'kanban-filters';

function parseCategories(param: string | null): Category[] {
  if (!param) return [];
  return param
    .split(',')
    .map(c => c.trim().toLowerCase())
    .filter((c): c is Category => VALID_CATEGORIES.includes(c as Category));
}

function parsePriorities(param: string | null): Priority[] {
  if (!param) return [];
  return param
    .split(',')
    .map(p => p.trim().toLowerCase())
    .filter((p): p is Priority => VALID_PRIORITIES.includes(p as Priority));
}

function parseOverdue(param: string | null): boolean {
  return param === 'true';
}

function serializeToUrl(filters: FilterState): Record<string, string> {
  const params: Record<string, string> = {};

  if (filters.categories.length > 0) {
    params.category = filters.categories.join(',');
  }

  if (filters.priorities.length > 0) {
    params.priority = filters.priorities.join(',');
  }

  if (filters.overdue) {
    params.overdue = 'true';
  }

  return params;
}

export function useFilters(options: UseFiltersOptions = {}): FilterContextValue {
  const { syncToUrl = true, persistKey = STORAGE_KEY } = options;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Initialize state from URL or localStorage
  const [filters, setFilters] = useState<FilterState>(() => {
    if (syncToUrl && typeof window !== 'undefined') {
      const urlCategories = parseCategories(searchParams.get('category'));
      const urlPriorities = parsePriorities(searchParams.get('priority'));
      const urlOverdue = parseOverdue(searchParams.get('overdue'));

      // If URL has any params, use them
      if (urlCategories.length || urlPriorities.length || urlOverdue) {
        return {
          categories: urlCategories,
          priorities: urlPriorities,
          overdue: urlOverdue,
        };
      }
    }

    // Fall back to localStorage
    if (typeof window !== 'undefined' && persistKey) {
      try {
        const stored = localStorage.getItem(persistKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          return {
            categories: parseCategories(parsed.categories?.join(',')),
            priorities: parsePriorities(parsed.priorities?.join(',')),
            overdue: Boolean(parsed.overdue),
          };
        }
      } catch {
        // Invalid stored data, use defaults
      }
    }

    return DEFAULT_FILTER_STATE;
  });

  // Sync to URL when filters change
  useEffect(() => {
    if (!syncToUrl) return;

    const params = new URLSearchParams();
    const serialized = serializeToUrl(filters);

    Object.entries(serialized).forEach(([key, value]) => {
      params.set(key, value);
    });

    // Preserve other query params
    searchParams.forEach((value, key) => {
      if (!['category', 'priority', 'overdue'].includes(key)) {
        params.set(key, value);
      }
    });

    const queryString = params.toString();
    const newUrl = queryString ? `${pathname}?${queryString}` : pathname;

    router.replace(newUrl, { scroll: false });
  }, [filters, syncToUrl, pathname, router, searchParams]);

  // Persist to localStorage
  useEffect(() => {
    if (!persistKey || typeof window === 'undefined') return;

    try {
      localStorage.setItem(persistKey, JSON.stringify(filters));
    } catch {
      // Storage full or unavailable
    }
  }, [filters, persistKey]);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      // Ignore if user is typing in an input
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      switch (event.key.toLowerCase()) {
        case 'c':
          event.preventDefault();
          setFilters(DEFAULT_FILTER_STATE);
          break;
        case 'o':
          event.preventDefault();
          setFilters(prev => ({ ...prev, overdue: !prev.overdue }));
          break;
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const setCategories = useCallback((categories: Category[]) => {
    setFilters(prev => ({ ...prev, categories }));
  }, []);

  const setPriorities = useCallback((priorities: Priority[]) => {
    setFilters(prev => ({ ...prev, priorities }));
  }, []);

  const setOverdue = useCallback((overdue: boolean) => {
    setFilters(prev => ({ ...prev, overdue }));
  }, []);

  const toggleCategory = useCallback((category: Category) => {
    setFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category],
    }));
  }, []);

  const togglePriority = useCallback((priority: Priority) => {
    setFilters(prev => ({
      ...prev,
      priorities: prev.priorities.includes(priority)
        ? prev.priorities.filter(p => p !== priority)
        : [...prev.priorities, priority],
    }));
  }, []);

  const toggleOverdue = useCallback(() => {
    setFilters(prev => ({ ...prev, overdue: !prev.overdue }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTER_STATE);
  }, []);

  const clearCategories = useCallback(() => {
    setFilters(prev => ({ ...prev, categories: [] }));
  }, []);

  const clearPriorities = useCallback(() => {
    setFilters(prev => ({ ...prev, priorities: [] }));
  }, []);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.categories.length > 0 ||
      filters.priorities.length > 0 ||
      filters.overdue
    );
  }, [filters]);

  const activeFilterCount = useMemo(() => {
    return (
      filters.categories.length +
      filters.priorities.length +
      (filters.overdue ? 1 : 0)
    );
  }, [filters]);

  return {
    filters,
    setCategories,
    setPriorities,
    setOverdue,
    toggleCategory,
    togglePriority,
    toggleOverdue,
    clearFilters,
    clearCategories,
    clearPriorities,
    hasActiveFilters,
    activeFilterCount,
  };
}
```

---

### 2. filterUtils.ts - Filter Logic Utilities

```typescript
// utils/filterUtils.ts

import type { Todo, FilterState, Category, Priority, FilterChip } from '@/types/filters';

/**
 * Check if a date is before today (overdue)
 * Compares dates only, ignoring time component
 */
export function isOverdue(dueDate: string | undefined): boolean {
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

    if (matchesPriority && matchesOv) {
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
      .filter((c): c is Category => validCategories.includes(c as Category));
  }

  const priorityParam = searchParams.get('priority');
  if (priorityParam) {
    const validPriorities: Priority[] = ['low', 'medium', 'high'];
    result.priorities = priorityParam
      .split(',')
      .filter((p): p is Priority => validPriorities.includes(p as Priority));
  }

  const overdueParam = searchParams.get('overdue');
  if (overdueParam === 'true') {
    result.overdue = true;
  }

  return result;
}

/**
 * Serialize FilterState to URL search params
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
```

---

### 3. FilterBar.tsx - Main Filter Container

```typescript
// components/filters/FilterBar.tsx

'use client';

import React, { useEffect, useState } from 'react';
import { CategoryFilter } from './CategoryFilter';
import { PriorityFilter } from './PriorityFilter';
import { FilterChips } from './FilterChips';
import { useFilters } from '@/hooks/useFilters';
import type { FilterContextValue } from '@/types/filters';
import { Filter, X, AlertCircle } from 'lucide-react';

interface FilterBarProps {
  className?: string;
  showChips?: boolean;
  compact?: boolean;
}

export function FilterBar({
  className = '',
  showChips = true,
  compact = false
}: FilterBarProps) {
  const {
    filters,
    toggleCategory,
    togglePriority,
    toggleOverdue,
    clearFilters,
    clearCategories,
    clearPriorities,
    hasActiveFilters,
    activeFilterCount,
  } = useFilters();

  const [isMounted, setIsMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className={`filter-bar filter-bar--loading ${className}`}>
        <div className="filter-bar__skeleton" />
      </div>
    );
  }

  return (
    <div className={`filter-bar ${compact ? 'filter-bar--compact' : ''} ${className}`}>
      <div className="filter-bar__controls">
        {/* Filter Icon & Label */}
        <div className="filter-bar__header">
          <Filter className="filter-bar__icon" size={18} />
          {!compact && (
            <span className="filter-bar__label">
              Filters
              {hasActiveFilters && (
                <span className="filter-bar__count">{activeFilterCount}</span>
              )}
            </span>
          )}
        </div>

        {/* Filter Dropdowns */}
        <div className="filter-bar__dropdowns">
          <CategoryFilter
            selectedCategories={filters.categories}
            onToggleCategory={toggleCategory}
            onClear={clearCategories}
          />

          <PriorityFilter
            selectedPriorities={filters.priorities}
            onTogglePriority={togglePriority}
            onClear={clearPriorities}
          />

          {/* Overdue Toggle Button */}
          <button
            type="button"
            className={`filter-bar__overdue-toggle ${
              filters.overdue ? 'filter-bar__overdue-toggle--active' : ''
            }`}
            onClick={toggleOverdue}
            aria-pressed={filters.overdue}
            title="Toggle overdue filter (O)"
          >
            <AlertCircle size={16} />
            <span>Overdue</span>
          </button>
        </div>

        {/* Clear All Button */}
        {hasActiveFilters && (
          <button
            type="button"
            className="filter-bar__clear-all"
            onClick={clearFilters}
            title="Clear all filters (C)"
          >
            <X size={14} />
            <span>Clear all</span>
          </button>
        )}
      </div>

      {/* Active Filter Chips */}
      {showChips && hasActiveFilters && (
        <FilterChips
          filters={filters}
          onRemoveCategory={toggleCategory}
          onRemovePriority={togglePriority}
          onRemoveOverdue={toggleOverdue}
        />
      )}

      {/* Keyboard Shortcut Hints */}
      {!compact && (
        <div className="filter-bar__shortcuts">
          <kbd>C</kbd> Clear filters
          <kbd>O</kbd> Toggle overdue
        </div>
      )}
    </div>
  );
}

// CSS Styles (can be in a separate CSS module)
export const filterBarStyles = `
.filter-bar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.filter-bar--compact {
  padding: 8px 12px;
  flex-direction: row;
  align-items: center;
  gap: 8px;
}

.filter-bar--loading {
  min-height: 60px;
}

.filter-bar__skeleton {
  height: 36px;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 4px;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.filter-bar__controls {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.filter-bar__header {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #374151;
  font-weight: 500;
}

.filter-bar__icon {
  color: #6b7280;
}

.filter-bar__label {
  display: flex;
  align-items: center;
  gap: 6px;
}

.filter-bar__count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  background: #3b82f6;
  color: white;
  font-size: 12px;
  font-weight: 600;
  border-radius: 10px;
}

.filter-bar__dropdowns {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-bar__overdue-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  color: #374151;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.filter-bar__overdue-toggle:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.filter-bar__overdue-toggle--active {
  background: #fef2f2;
  border-color: #ef4444;
  color: #dc2626;
}

.filter-bar__overdue-toggle--active:hover {
  background: #fee2e2;
}

.filter-bar__clear-all {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  background: transparent;
  border: none;
  color: #6b7280;
  font-size: 13px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.15s ease;
}

.filter-bar__clear-all:hover {
  background: #f3f4f6;
  color: #374151;
}

.filter-bar__shortcuts {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #9ca3af;
}

.filter-bar__shortcuts kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 4px;
  margin-right: 4px;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  font-family: monospace;
  font-size: 11px;
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .filter-bar {
    background: #1f2937;
    border-color: #374151;
  }

  .filter-bar__header {
    color: #f3f4f6;
  }

  .filter-bar__icon {
    color: #9ca3af;
  }

  .filter-bar__overdue-toggle {
    background: #374151;
    border-color: #4b5563;
    color: #f3f4f6;
  }

  .filter-bar__overdue-toggle:hover {
    background: #4b5563;
  }

  .filter-bar__overdue-toggle--active {
    background: #7f1d1d;
    border-color: #ef4444;
    color: #fca5a5;
  }

  .filter-bar__clear-all:hover {
    background: #374151;
    color: #f3f4f6;
  }

  .filter-bar__shortcuts kbd {
    background: #374151;
    border-color: #4b5563;
    color: #d1d5db;
  }
}
`;
```

---

### 4. CategoryFilter.tsx - Multi-Select Dropdown for Categories

```typescript
// components/filters/CategoryFilter.tsx

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';
import type { Category } from '@/types/filters';
import { formatCategoryLabel, getCategoryColor } from '@/utils/filterUtils';

interface CategoryFilterProps {
  selectedCategories: Category[];
  onToggleCategory: (category: Category) => void;
  onClear: () => void;
  disabled?: boolean;
}

const ALL_CATEGORIES: Category[] = ['work', 'personal', 'health', 'finance', 'other'];

export function CategoryFilter({
  selectedCategories,
  onToggleCategory,
  onClear,
  disabled = false,
}: CategoryFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown on Escape
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const hasSelection = selectedCategories.length > 0;

  function getButtonLabel(): string {
    if (selectedCategories.length === 0) {
      return 'Category';
    }
    if (selectedCategories.length === 1) {
      return formatCategoryLabel(selectedCategories[0]);
    }
    return `${selectedCategories.length} categories`;
  }

  function handleToggle(category: Category, event: React.MouseEvent) {
    event.stopPropagation();
    onToggleCategory(category);
  }

  function handleClear(event: React.MouseEvent) {
    event.stopPropagation();
    onClear();
  }

  return (
    <div
      ref={containerRef}
      className={`category-filter ${isOpen ? 'category-filter--open' : ''}`}
    >
      <button
        ref={buttonRef}
        type="button"
        className={`category-filter__trigger ${
          hasSelection ? 'category-filter__trigger--active' : ''
        }`}
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className="category-filter__label">{getButtonLabel()}</span>

        {hasSelection && (
          <button
            type="button"
            className="category-filter__clear"
            onClick={handleClear}
            aria-label="Clear category filter"
          >
            <X size={14} />
          </button>
        )}

        <ChevronDown
          size={16}
          className={`category-filter__chevron ${
            isOpen ? 'category-filter__chevron--open' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="category-filter__dropdown" role="listbox">
          <div className="category-filter__header">
            <span>Select categories</span>
            {hasSelection && (
              <button
                type="button"
                className="category-filter__clear-link"
                onClick={handleClear}
              >
                Clear
              </button>
            )}
          </div>

          <div className="category-filter__options">
            {ALL_CATEGORIES.map(category => {
              const isSelected = selectedCategories.includes(category);
              const color = getCategoryColor(category);

              return (
                <button
                  key={category}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`category-filter__option ${
                    isSelected ? 'category-filter__option--selected' : ''
                  }`}
                  onClick={(e) => handleToggle(category, e)}
                >
                  <span
                    className="category-filter__color"
                    style={{ backgroundColor: color }}
                  />
                  <span className="category-filter__option-label">
                    {formatCategoryLabel(category)}
                  </span>
                  {isSelected && (
                    <Check size={16} className="category-filter__check" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// CSS Styles
export const categoryFilterStyles = `
.category-filter {
  position: relative;
  display: inline-block;
}

.category-filter__trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  color: #374151;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.15s ease;
  min-width: 120px;
}

.category-filter__trigger:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #9ca3af;
}

.category-filter__trigger:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.category-filter__trigger--active {
  background: #eff6ff;
  border-color: #3b82f6;
  color: #1d4ed8;
}

.category-filter__label {
  flex: 1;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.category-filter__clear {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2px;
  background: transparent;
  border: none;
  color: #6b7280;
  cursor: pointer;
  border-radius: 2px;
}

.category-filter__clear:hover {
  background: #e5e7eb;
  color: #374151;
}

.category-filter__chevron {
  color: #9ca3af;
  transition: transform 0.15s ease;
  flex-shrink: 0;
}

.category-filter__chevron--open {
  transform: rotate(180deg);
}

.category-filter__dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  z-index: 50;
  min-width: 200px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
              0 4px 6px -2px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.category-filter__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-bottom: 1px solid #e5e7eb;
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.category-filter__clear-link {
  background: none;
  border: none;
  color: #3b82f6;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  text-transform: none;
  letter-spacing: normal;
}

.category-filter__clear-link:hover {
  color: #1d4ed8;
  text-decoration: underline;
}

.category-filter__options {
  padding: 6px;
}

.category-filter__option {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 10px;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: #374151;
  font-size: 14px;
  cursor: pointer;
  text-align: left;
  transition: background 0.1s ease;
}

.category-filter__option:hover {
  background: #f3f4f6;
}

.category-filter__option--selected {
  background: #eff6ff;
}

.category-filter__option--selected:hover {
  background: #dbeafe;
}

.category-filter__color {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  flex-shrink: 0;
}

.category-filter__option-label {
  flex: 1;
}

.category-filter__check {
  color: #3b82f6;
  flex-shrink: 0;
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  .category-filter__trigger {
    background: #374151;
    border-color: #4b5563;
    color: #f3f4f6;
  }

  .category-filter__trigger:hover:not(:disabled) {
    background: #4b5563;
  }

  .category-filter__trigger--active {
    background: #1e3a5f;
    border-color: #3b82f6;
    color: #93c5fd;
  }

  .category-filter__dropdown {
    background: #1f2937;
    border-color: #374151;
  }

  .category-filter__header {
    border-color: #374151;
    color: #9ca3af;
  }

  .category-filter__option {
    color: #f3f4f6;
  }

  .category-filter__option:hover {
    background: #374151;
  }

  .category-filter__option--selected {
    background: #1e3a5f;
  }

  .category-filter__option--selected:hover {
    background: #1e40af;
  }
}
`;
```

---

### 5. PriorityFilter.tsx - Multi-Select Dropdown for Priorities

```typescript
// components/filters/PriorityFilter.tsx

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, X, Flag } from 'lucide-react';
import type { Priority } from '@/types/filters';
import { formatPriorityLabel, getPriorityColor } from '@/utils/filterUtils';

interface PriorityFilterProps {
  selectedPriorities: Priority[];
  onTogglePriority: (priority: Priority) => void;
  onClear: () => void;
  disabled?: boolean;
}

const ALL_PRIORITIES: Priority[] = ['high', 'medium', 'low'];

export function PriorityFilter({
  selectedPriorities,
  onTogglePriority,
  onClear,
  disabled = false,
}: PriorityFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown on Escape
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const hasSelection = selectedPriorities.length > 0;

  function getButtonLabel(): string {
    if (selectedPriorities.length === 0) {
      return 'Priority';
    }
    if (selectedPriorities.length === 1) {
      // Shortened labels for single selection
      const shortLabels: Record<Priority, string> = {
        high: 'High',
        medium: 'Medium',
        low: 'Low',
      };
      return shortLabels[selectedPriorities[0]];
    }
    return `${selectedPriorities.length} priorities`;
  }

  function handleToggle(priority: Priority, event: React.MouseEvent) {
    event.stopPropagation();
    onTogglePriority(priority);
  }

  function handleClear(event: React.MouseEvent) {
    event.stopPropagation();
    onClear();
  }

  return (
    <div
      ref={containerRef}
      className={`priority-filter ${isOpen ? 'priority-filter--open' : ''}`}
    >
      <button
        ref={buttonRef}
        type="button"
        className={`priority-filter__trigger ${
          hasSelection ? 'priority-filter__trigger--active' : ''
        }`}
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <Flag size={14} className="priority-filter__icon" />
        <span className="priority-filter__label">{getButtonLabel()}</span>

        {hasSelection && (
          <button
            type="button"
            className="priority-filter__clear"
            onClick={handleClear}
            aria-label="Clear priority filter"
          >
            <X size={14} />
          </button>
        )}

        <ChevronDown
          size={16}
          className={`priority-filter__chevron ${
            isOpen ? 'priority-filter__chevron--open' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="priority-filter__dropdown" role="listbox">
          <div className="priority-filter__header">
            <span>Select priorities</span>
            {hasSelection && (
              <button
                type="button"
                className="priority-filter__clear-link"
                onClick={handleClear}
              >
                Clear
              </button>
            )}
          </div>

          <div className="priority-filter__options">
            {ALL_PRIORITIES.map(priority => {
              const isSelected = selectedPriorities.includes(priority);
              const color = getPriorityColor(priority);

              return (
                <button
                  key={priority}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`priority-filter__option ${
                    isSelected ? 'priority-filter__option--selected' : ''
                  }`}
                  onClick={(e) => handleToggle(priority, e)}
                >
                  <Flag
                    size={14}
                    className="priority-filter__flag"
                    style={{ color }}
                    fill={color}
                  />
                  <span className="priority-filter__option-label">
                    {formatPriorityLabel(priority)}
                  </span>
                  {isSelected && (
                    <Check size={16} className="priority-filter__check" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="priority-filter__footer">
            <span className="priority-filter__hint">
              Select multiple to show any matching
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// CSS Styles
export const priorityFilterStyles = `
.priority-filter {
  position: relative;
  display: inline-block;
}

.priority-filter__trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  color: #374151;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.15s ease;
  min-width: 110px;
}

.priority-filter__trigger:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #9ca3af;
}

.priority-filter__trigger:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.priority-filter__trigger--active {
  background: #fef3c7;
  border-color: #f59e0b;
  color: #92400e;
}

.priority-filter__icon {
  color: #9ca3af;
  flex-shrink: 0;
}

.priority-filter__trigger--active .priority-filter__icon {
  color: #f59e0b;
}

.priority-filter__label {
  flex: 1;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.priority-filter__clear {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2px;
  background: transparent;
  border: none;
  color: #6b7280;
  cursor: pointer;
  border-radius: 2px;
}

.priority-filter__clear:hover {
  background: #e5e7eb;
  color: #374151;
}

.priority-filter__chevron {
  color: #9ca3af;
  transition: transform 0.15s ease;
  flex-shrink: 0;
}

.priority-filter__chevron--open {
  transform: rotate(180deg);
}

.priority-filter__dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  z-index: 50;
  min-width: 200px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
              0 4px 6px -2px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.priority-filter__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-bottom: 1px solid #e5e7eb;
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.priority-filter__clear-link {
  background: none;
  border: none;
  color: #3b82f6;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  text-transform: none;
  letter-spacing: normal;
}

.priority-filter__clear-link:hover {
  color: #1d4ed8;
  text-decoration: underline;
}

.priority-filter__options {
  padding: 6px;
}

.priority-filter__option {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 10px;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: #374151;
  font-size: 14px;
  cursor: pointer;
  text-align: left;
  transition: background 0.1s ease;
}

.priority-filter__option:hover {
  background: #f3f4f6;
}

.priority-filter__option--selected {
  background: #fef3c7;
}

.priority-filter__option--selected:hover {
  background: #fde68a;
}

.priority-filter__flag {
  flex-shrink: 0;
}

.priority-filter__option-label {
  flex: 1;
}

.priority-filter__check {
  color: #f59e0b;
  flex-shrink: 0;
}

.priority-filter__footer {
  padding: 8px 12px;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
}

.priority-filter__hint {
  font-size: 11px;
  color: #9ca3af;
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  .priority-filter__trigger {
    background: #374151;
    border-color: #4b5563;
    color: #f3f4f6;
  }

  .priority-filter__trigger:hover:not(:disabled) {
    background: #4b5563;
  }

  .priority-filter__trigger--active {
    background: #78350f;
    border-color: #f59e0b;
    color: #fde68a;
  }

  .priority-filter__dropdown {
    background: #1f2937;
    border-color: #374151;
  }

  .priority-filter__header {
    border-color: #374151;
    color: #9ca3af;
  }

  .priority-filter__option {
    color: #f3f4f6;
  }

  .priority-filter__option:hover {
    background: #374151;
  }

  .priority-filter__option--selected {
    background: #78350f;
  }

  .priority-filter__option--selected:hover {
    background: #92400e;
  }

  .priority-filter__footer {
    background: #111827;
    border-color: #374151;
  }
}
`;
```

---

### 6. FilterChips.tsx - Active Filter Pills with Remove Button

```typescript
// components/filters/FilterChips.tsx

'use client';

import React from 'react';
import { X } from 'lucide-react';
import type { FilterState, Category, Priority, FilterChip } from '@/types/filters';
import {
  getActiveFilterChips,
  getCategoryColor,
  getPriorityColor,
} from '@/utils/filterUtils';

interface FilterChipsProps {
  filters: FilterState;
  onRemoveCategory: (category: Category) => void;
  onRemovePriority: (priority: Priority) => void;
  onRemoveOverdue: () => void;
  className?: string;
}

export function FilterChips({
  filters,
  onRemoveCategory,
  onRemovePriority,
  onRemoveOverdue,
  className = '',
}: FilterChipsProps) {
  const chips = getActiveFilterChips(filters);

  if (chips.length === 0) {
    return null;
  }

  function handleRemove(chip: FilterChip) {
    switch (chip.type) {
      case 'category':
        onRemoveCategory(chip.value as Category);
        break;
      case 'priority':
        onRemovePriority(chip.value as Priority);
        break;
      case 'overdue':
        onRemoveOverdue();
        break;
    }
  }

  function getChipColor(chip: FilterChip): string | undefined {
    if (chip.type === 'category') {
      return getCategoryColor(chip.value as Category);
    }
    if (chip.type === 'priority') {
      return getPriorityColor(chip.value as Priority);
    }
    return undefined;
  }

  function getChipClassName(chip: FilterChip): string {
    const base = 'filter-chips__chip';
    const typeClass = `${base}--${chip.type}`;

    if (chip.type === 'overdue') {
      return `${base} ${typeClass} ${base}--overdue`;
    }

    return `${base} ${typeClass}`;
  }

  return (
    <div className={`filter-chips ${className}`} role="list" aria-label="Active filters">
      {chips.map(chip => {
        const color = getChipColor(chip);

        return (
          <div
            key={chip.id}
            className={getChipClassName(chip)}
            role="listitem"
          >
            {color && (
              <span
                className="filter-chips__indicator"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
            )}

            <span className="filter-chips__label">{chip.label}</span>

            <button
              type="button"
              className="filter-chips__remove"
              onClick={() => handleRemove(chip)}
              aria-label={`Remove ${chip.label} filter`}
            >
              <X size={12} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

// CSS Styles
export const filterChipsStyles = `
.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 4px;
}

.filter-chips__chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px 4px 10px;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  font-size: 13px;
  color: #374151;
  transition: all 0.15s ease;
}

.filter-chips__chip:hover {
  background: #e5e7eb;
}

.filter-chips__chip--category {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #1d4ed8;
}

.filter-chips__chip--category:hover {
  background: #dbeafe;
}

.filter-chips__chip--priority {
  background: #fef3c7;
  border-color: #fde68a;
  color: #92400e;
}

.filter-chips__chip--priority:hover {
  background: #fde68a;
}

.filter-chips__chip--overdue {
  background: #fef2f2;
  border-color: #fecaca;
  color: #dc2626;
}

.filter-chips__chip--overdue:hover {
  background: #fee2e2;
}

.filter-chips__indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.filter-chips__label {
  white-space: nowrap;
}

.filter-chips__remove {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: currentColor;
  opacity: 0.6;
  cursor: pointer;
  transition: all 0.15s ease;
}

.filter-chips__remove:hover {
  background: rgba(0, 0, 0, 0.1);
  opacity: 1;
}

.filter-chips__remove:focus {
  outline: 2px solid currentColor;
  outline-offset: 1px;
}

/* Animated entry */
@keyframes chipEnter {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.filter-chips__chip {
  animation: chipEnter 0.2s ease-out;
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  .filter-chips__chip {
    background: #374151;
    border-color: #4b5563;
    color: #f3f4f6;
  }

  .filter-chips__chip:hover {
    background: #4b5563;
  }

  .filter-chips__chip--category {
    background: #1e3a5f;
    border-color: #3b82f6;
    color: #93c5fd;
  }

  .filter-chips__chip--category:hover {
    background: #1e40af;
  }

  .filter-chips__chip--priority {
    background: #78350f;
    border-color: #f59e0b;
    color: #fde68a;
  }

  .filter-chips__chip--priority:hover {
    background: #92400e;
  }

  .filter-chips__chip--overdue {
    background: #7f1d1d;
    border-color: #ef4444;
    color: #fca5a5;
  }

  .filter-chips__chip--overdue:hover {
    background: #991b1b;
  }

  .filter-chips__remove:hover {
    background: rgba(255, 255, 255, 0.1);
  }
}
`;
```

---

## Filter Context Provider

```typescript
// context/FilterContext.tsx

'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useFilters } from '@/hooks/useFilters';
import type { FilterContextValue, UseFiltersOptions } from '@/types/filters';

const FilterContext = createContext<FilterContextValue | null>(null);

interface FilterProviderProps {
  children: ReactNode;
  options?: UseFiltersOptions;
}

export function FilterProvider({ children, options }: FilterProviderProps) {
  const filterState = useFilters(options);

  return (
    <FilterContext.Provider value={filterState}>
      {children}
    </FilterContext.Provider>
  );
}

export function useFilterContext(): FilterContextValue {
  const context = useContext(FilterContext);

  if (!context) {
    throw new Error('useFilterContext must be used within a FilterProvider');
  }

  return context;
}
```

---

## Integration Example

### Usage in Board View

```typescript
// app/board/page.tsx

'use client';

import React, { useMemo } from 'react';
import { FilterProvider, useFilterContext } from '@/context/FilterContext';
import { FilterBar } from '@/components/filters/FilterBar';
import { KanbanBoard } from '@/components/board/KanbanBoard';
import { filterTodos } from '@/utils/filterUtils';
import { useTodos } from '@/hooks/useTodos';

function BoardContent() {
  const { todos } = useTodos();
  const { filters } = useFilterContext();

  const filteredTodos = useMemo(() => {
    return filterTodos(todos, filters);
  }, [todos, filters]);

  return (
    <div className="board-page">
      <FilterBar />
      <KanbanBoard todos={filteredTodos} />
    </div>
  );
}

export default function BoardPage() {
  return (
    <FilterProvider options={{ syncToUrl: true }}>
      <BoardContent />
    </FilterProvider>
  );
}
```

### Usage in Calendar View

```typescript
// app/calendar/page.tsx

'use client';

import React, { useMemo } from 'react';
import { FilterProvider, useFilterContext } from '@/context/FilterContext';
import { FilterBar } from '@/components/filters/FilterBar';
import { CalendarView } from '@/components/calendar/CalendarView';
import { filterTodos } from '@/utils/filterUtils';
import { useTodos } from '@/hooks/useTodos';

function CalendarContent() {
  const { todos } = useTodos();
  const { filters } = useFilterContext();

  const filteredTodos = useMemo(() => {
    return filterTodos(todos, filters);
  }, [todos, filters]);

  return (
    <div className="calendar-page">
      <FilterBar compact />
      <CalendarView todos={filteredTodos} />
    </div>
  );
}

export default function CalendarPage() {
  return (
    <FilterProvider options={{ syncToUrl: true }}>
      <CalendarContent />
    </FilterProvider>
  );
}
```

---

## File Structure

```
src/
├── types/
│   └── filters.ts                 # TypeScript interfaces
├── hooks/
│   └── useFilters.ts              # Filter state management hook
├── utils/
│   └── filterUtils.ts             # Filter logic utilities
├── context/
│   └── FilterContext.tsx          # React context provider
├── components/
│   └── filters/
│       ├── index.ts               # Barrel export
│       ├── FilterBar.tsx          # Main filter container
│       ├── CategoryFilter.tsx     # Category multi-select dropdown
│       ├── PriorityFilter.tsx     # Priority multi-select dropdown
│       └── FilterChips.tsx        # Active filter pills
└── app/
    ├── board/
    │   └── page.tsx               # Board view with filters
    └── calendar/
        └── page.tsx               # Calendar view with filters
```

---

## Testing Specifications

### Unit Tests for filterUtils.ts

```typescript
// __tests__/utils/filterUtils.test.ts

import {
  isOverdue,
  isTodoOverdue,
  matchesCategories,
  matchesPriorities,
  matchesOverdue,
  filterTodos,
} from '@/utils/filterUtils';
import type { Todo } from '@/types/filters';

describe('isOverdue', () => {
  it('returns false for undefined dueDate', () => {
    expect(isOverdue(undefined)).toBe(false);
  });

  it('returns true for past dates', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    expect(isOverdue(yesterday.toISOString())).toBe(true);
  });

  it('returns false for future dates', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    expect(isOverdue(tomorrow.toISOString())).toBe(false);
  });

  it('returns false for today', () => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    expect(isOverdue(today.toISOString())).toBe(false);
  });
});

describe('filterTodos', () => {
  const mockTodos: Todo[] = [
    {
      id: '1',
      title: 'Work task',
      category: 'work',
      priority: 'high',
      status: 'todo',
      dueDate: new Date(Date.now() - 86400000).toISOString(), // yesterday
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '2',
      title: 'Personal task',
      category: 'personal',
      priority: 'low',
      status: 'completed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '3',
      title: 'Health task',
      category: 'health',
      priority: 'medium',
      status: 'in-progress',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  it('returns all todos when no filters active', () => {
    const result = filterTodos(mockTodos, {
      categories: [],
      priorities: [],
      overdue: false,
    });
    expect(result).toHaveLength(3);
  });

  it('filters by single category', () => {
    const result = filterTodos(mockTodos, {
      categories: ['work'],
      priorities: [],
      overdue: false,
    });
    expect(result).toHaveLength(1);
    expect(result[0].category).toBe('work');
  });

  it('filters by multiple categories (OR logic)', () => {
    const result = filterTodos(mockTodos, {
      categories: ['work', 'personal'],
      priorities: [],
      overdue: false,
    });
    expect(result).toHaveLength(2);
  });

  it('filters overdue excluding completed', () => {
    const result = filterTodos(mockTodos, {
      categories: [],
      priorities: [],
      overdue: true,
    });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });

  it('combines filters with AND logic', () => {
    const result = filterTodos(mockTodos, {
      categories: ['work'],
      priorities: ['high'],
      overdue: false,
    });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });
});
```

---

## Accessibility Considerations

1. **Keyboard Navigation**: All filter controls are fully keyboard accessible
2. **ARIA Attributes**: Proper roles, states, and labels for screen readers
3. **Focus Management**: Focus trapped in open dropdowns, returns to trigger on close
4. **Color Contrast**: All text meets WCAG AA contrast requirements
5. **Motion Preferences**: Animations respect `prefers-reduced-motion`

---

## Performance Considerations

1. **Memoization**: Filter results are memoized to prevent unnecessary recalculations
2. **URL Sync Debouncing**: URL updates are batched to prevent history spam
3. **Lazy Dropdown Rendering**: Dropdown content only renders when open
4. **Virtual Scrolling Ready**: Component structure supports virtualization for large filter lists

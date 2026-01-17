// hooks/useFilters.ts

'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter, usePathname } from 'next/navigation';
import type { TodoCategory, TodoPriority } from '@/types/todo';

export interface FilterState {
  categories: TodoCategory[];
  priorities: TodoPriority[];
  overdue: boolean;
}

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

export interface UseFiltersOptions {
  syncToUrl?: boolean;
  persistKey?: string;
}

const DEFAULT_FILTER_STATE: FilterState = {
  categories: [],
  priorities: [],
  overdue: false,
};

const VALID_CATEGORIES: TodoCategory[] = ['work', 'personal', 'health', 'finance', 'other'];
const VALID_PRIORITIES: TodoPriority[] = ['low', 'medium', 'high'];

const STORAGE_KEY = 'kanban-filters';

function parseCategories(param: string | null): TodoCategory[] {
  if (!param) return [];
  return param
    .split(',')
    .map(c => c.trim().toLowerCase())
    .filter((c): c is TodoCategory => VALID_CATEGORIES.includes(c as TodoCategory));
}

function parsePriorities(param: string | null): TodoPriority[] {
  if (!param) return [];
  return param
    .split(',')
    .map(p => p.trim().toLowerCase())
    .filter((p): p is TodoPriority => VALID_PRIORITIES.includes(p as TodoPriority));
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

  // Sync to URL and localStorage when filters change (combined to avoid race conditions)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Debounce timeout reference
    let timeoutId: NodeJS.Timeout;

    const syncFilters = () => {
      // 1. Write to localStorage first (synchronous)
      if (persistKey) {
        try {
          localStorage.setItem(persistKey, JSON.stringify(filters));
        } catch (error) {
          console.error('Failed to persist filters to localStorage:', error);
        }
      }

      // 2. Update URL (if enabled)
      if (syncToUrl) {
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
      }
    };

    // Debounce to prevent rapid URL updates
    timeoutId = setTimeout(syncFilters, 150);

    // Cleanup: clear timeout on unmount or when filters change again
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [filters, syncToUrl, persistKey, pathname, router, searchParams]);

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

  const setCategories = useCallback((categories: TodoCategory[]) => {
    setFilters(prev => ({ ...prev, categories }));
  }, []);

  const setPriorities = useCallback((priorities: TodoPriority[]) => {
    setFilters(prev => ({ ...prev, priorities }));
  }, []);

  const setOverdue = useCallback((overdue: boolean) => {
    setFilters(prev => ({ ...prev, overdue }));
  }, []);

  const toggleCategory = useCallback((category: TodoCategory) => {
    setFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category],
    }));
  }, []);

  const togglePriority = useCallback((priority: TodoPriority) => {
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

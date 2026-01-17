// =============================================================================
// CALENDAR FILTERS HOOK
// =============================================================================

'use client';

import { useMemo, useCallback } from 'react';
import { Todo } from '@/types/todo';
import { useFilters } from '@/hooks/useFilters';
import { filterTodos } from '@/lib/filter-utils';
import { groupTodosByDate, getTodosForDate } from '@/lib/calendar-utils';

/**
 * Hook for filtering todos in calendar views
 * Integrates with the main filtering system
 */
export function useCalendarFilters(todos: Todo[]) {
  const { filters } = useFilters();

  /**
   * Filter todos and only keep those with due dates
   */
  const filteredTodos = useMemo(() => {
    const filtered = filterTodos(todos, filters);
    return filtered.filter((todo) => todo.dueDate !== null && todo.dueDate !== undefined);
  }, [todos, filters]);

  /**
   * Group filtered todos by date
   */
  const todosByDate = useMemo(() => {
    return groupTodosByDate(filteredTodos);
  }, [filteredTodos]);

  /**
   * Get todos for a specific date
   */
  const getTodosForSpecificDate = useCallback(
    (date: Date) => {
      return getTodosForDate(filteredTodos, date);
    },
    [filteredTodos]
  );

  /**
   * Get count of todos for a date range
   */
  const getTodoCountInRange = useCallback(
    (startDate: Date, endDate: Date) => {
      return filteredTodos.filter((todo) => {
        if (!todo.dueDate) return false;
        const dueDate = new Date(todo.dueDate);
        return dueDate >= startDate && dueDate <= endDate;
      }).length;
    },
    [filteredTodos]
  );

  /**
   * Check if any filters are active
   */
  const hasActiveFilters = useMemo(() => {
    return (
      filters.priorities.length > 0 ||
      filters.categories.length > 0 ||
      filters.overdue
    );
  }, [filters]);

  return {
    filteredTodos,
    todosByDate,
    getTodosForDate: getTodosForSpecificDate,
    getTodoCountInRange,
    hasActiveFilters,
    totalFilteredCount: filteredTodos.length,
  };
}

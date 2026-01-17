// types/date.ts

import type { Todo } from './todo';

/**
 * Calendar view modes
 */
export type CalendarViewMode = 'day' | 'week' | 'month';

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

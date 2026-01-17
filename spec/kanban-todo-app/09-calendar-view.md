# Calendar View Implementation Specification

## Overview

The Calendar View provides a visual timeline representation of todos organized by their due dates. Users can switch between day, week, and month views to plan and track their tasks over time. The view integrates with the existing filtering system and supports keyboard navigation for power users.

## Route Structure

```
app/
  (kanban)/
    calendar/
      page.tsx              # Calendar page with URL state
    components/
      calendar/
        CalendarView.tsx        # Main container
        CalendarHeader.tsx      # Navigation and view controls
        MonthView.tsx           # Month grid view
        WeekView.tsx            # Week view with time slots
        DayView.tsx             # Single day hourly view
        DayCell.tsx             # Individual day cell
        CalendarTodoItem.tsx    # Compact todo display
        index.ts                # Barrel export
```

---

## TypeScript Interfaces

### File: `types/calendar.ts`

```typescript
// =============================================================================
// CALENDAR VIEW TYPES
// =============================================================================

/**
 * Available calendar view modes
 */
export type CalendarViewMode = 'day' | 'week' | 'month';

/**
 * URL state for calendar view
 */
export interface CalendarUrlState {
  /** Current view mode */
  view: CalendarViewMode;
  /** Currently focused date in ISO format (YYYY-MM-DD) */
  date: string;
}

/**
 * Props for the main CalendarView container
 */
export interface CalendarViewProps {
  /** Initial view mode from URL */
  initialView?: CalendarViewMode;
  /** Initial date from URL */
  initialDate?: string;
}

/**
 * Props for CalendarHeader component
 */
export interface CalendarHeaderProps {
  /** Currently displayed date */
  currentDate: Date;
  /** Current view mode */
  viewMode: CalendarViewMode;
  /** Handler for navigating to previous period */
  onPrevious: () => void;
  /** Handler for navigating to next period */
  onNext: () => void;
  /** Handler for jumping to today */
  onToday: () => void;
  /** Handler for changing view mode */
  onViewModeChange: (mode: CalendarViewMode) => void;
}

/**
 * Props for MonthView component
 */
export interface MonthViewProps {
  /** The month to display */
  currentDate: Date;
  /** Todos to display, keyed by date string (YYYY-MM-DD) */
  todosByDate: Map<string, Todo[]>;
  /** Currently selected date */
  selectedDate: Date | null;
  /** Handler for selecting a date */
  onDateSelect: (date: Date) => void;
  /** Handler for clicking a todo */
  onTodoClick: (todo: Todo) => void;
}

/**
 * Props for WeekView component
 */
export interface WeekViewProps {
  /** Any date within the week to display */
  currentDate: Date;
  /** Todos to display, keyed by date string (YYYY-MM-DD) */
  todosByDate: Map<string, Todo[]>;
  /** Currently selected date */
  selectedDate: Date | null;
  /** Handler for selecting a date */
  onDateSelect: (date: Date) => void;
  /** Handler for clicking a todo */
  onTodoClick: (todo: Todo) => void;
  /** Handler for clicking a time slot to create todo */
  onTimeSlotClick: (date: Date, hour: number) => void;
}

/**
 * Props for DayView component
 */
export interface DayViewProps {
  /** The day to display */
  currentDate: Date;
  /** Todos for this day */
  todos: Todo[];
  /** Handler for clicking a todo */
  onTodoClick: (todo: Todo) => void;
  /** Handler for clicking a time slot to create todo */
  onTimeSlotClick: (hour: number) => void;
}

/**
 * Props for DayCell component
 */
export interface DayCellProps {
  /** The date this cell represents */
  date: Date;
  /** Whether this is the current month (for month view styling) */
  isCurrentMonth: boolean;
  /** Whether this is today */
  isToday: boolean;
  /** Whether this cell is selected */
  isSelected: boolean;
  /** Todos for this date */
  todos: Todo[];
  /** Handler for clicking the cell */
  onClick: () => void;
  /** Handler for clicking a todo within the cell */
  onTodoClick: (todo: Todo) => void;
  /** Maximum number of todos to show before collapsing */
  maxVisibleTodos?: number;
}

/**
 * Props for CalendarTodoItem component
 */
export interface CalendarTodoItemProps {
  /** The todo to display */
  todo: Todo;
  /** Display variant */
  variant: 'compact' | 'expanded';
  /** Handler for clicking the todo */
  onClick: () => void;
}

/**
 * Represents a day in the calendar grid
 */
export interface CalendarDay {
  /** The date */
  date: Date;
  /** ISO date string (YYYY-MM-DD) */
  dateString: string;
  /** Day of month (1-31) */
  dayOfMonth: number;
  /** Whether this day is in the current month */
  isCurrentMonth: boolean;
  /** Whether this is today */
  isToday: boolean;
  /** Whether this is a weekend */
  isWeekend: boolean;
}

/**
 * Represents a time slot in day/week views
 */
export interface TimeSlot {
  /** Hour (0-23) */
  hour: number;
  /** Formatted time string */
  label: string;
  /** Todos scheduled for this hour */
  todos: Todo[];
}

/**
 * Week data structure
 */
export interface CalendarWeek {
  /** Week number in year */
  weekNumber: number;
  /** Days in this week */
  days: CalendarDay[];
  /** Start date of week */
  startDate: Date;
  /** End date of week */
  endDate: Date;
}

/**
 * Month data structure
 */
export interface CalendarMonth {
  /** Year */
  year: number;
  /** Month (0-11) */
  month: number;
  /** Weeks in this month view (including overflow days) */
  weeks: CalendarWeek[];
  /** First day of the month */
  firstDay: Date;
  /** Last day of the month */
  lastDay: Date;
}

/**
 * Keyboard navigation action
 */
export type CalendarKeyboardAction =
  | 'previous'      // h or ArrowLeft
  | 'next'          // l or ArrowRight
  | 'today'         // t
  | 'dayView'       // d
  | 'weekView'      // w
  | 'monthView'     // m
  | 'up'            // k or ArrowUp
  | 'down'          // j or ArrowDown
  | 'select';       // Enter or Space
```

---

## Date Utility Functions

### File: `lib/calendar-utils.ts`

```typescript
// =============================================================================
// CALENDAR DATE UTILITIES
// =============================================================================

import { CalendarDay, CalendarWeek, CalendarMonth, TimeSlot } from '@/types/calendar';
import { Todo } from '@/types/todo';

/**
 * Format a date to ISO date string (YYYY-MM-DD)
 */
export function formatDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parse an ISO date string to Date object
 */
export function parseDateString(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Get the start of a day (midnight)
 */
export function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * Get the end of a day (23:59:59.999)
 */
export function endOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * Get the start of a week (Sunday)
 */
export function startOfWeek(date: Date): Date {
  const result = new Date(date);
  const day = result.getDay();
  result.setDate(result.getDate() - day);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * Get the end of a week (Saturday)
 */
export function endOfWeek(date: Date): Date {
  const result = new Date(date);
  const day = result.getDay();
  result.setDate(result.getDate() + (6 - day));
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * Get the start of a month
 */
export function startOfMonth(date: Date): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), 1);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * Get the end of a month
 */
export function endOfMonth(date: Date): Date {
  const result = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * Get the number of days in a month
 */
export function getDaysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

/**
 * Add days to a date
 */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Add weeks to a date
 */
export function addWeeks(date: Date, weeks: number): Date {
  return addDays(date, weeks * 7);
}

/**
 * Add months to a date
 */
export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

/**
 * Check if two dates are the same day
 */
export function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

/**
 * Check if two dates are in the same month
 */
export function isSameMonth(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth()
  );
}

/**
 * Check if a date is today
 */
export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

/**
 * Check if a date is a weekend (Saturday or Sunday)
 */
export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

/**
 * Get week number in year
 */
export function getWeekNumber(date: Date): number {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}

/**
 * Generate CalendarDay object for a date
 */
export function createCalendarDay(date: Date, referenceMonth: Date): CalendarDay {
  return {
    date: new Date(date),
    dateString: formatDateString(date),
    dayOfMonth: date.getDate(),
    isCurrentMonth: isSameMonth(date, referenceMonth),
    isToday: isToday(date),
    isWeekend: isWeekend(date),
  };
}

/**
 * Get all days for a month view (including overflow from adjacent months)
 * Returns a 2D array representing weeks
 */
export function getMonthDays(date: Date): CalendarDay[][] {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const weeks: CalendarDay[][] = [];
  let currentDate = new Date(calendarStart);
  let currentWeek: CalendarDay[] = [];

  while (currentDate <= calendarEnd) {
    currentWeek.push(createCalendarDay(currentDate, date));

    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }

    currentDate = addDays(currentDate, 1);
  }

  return weeks;
}

/**
 * Get all days for a week view
 */
export function getWeekDays(date: Date): CalendarDay[] {
  const weekStart = startOfWeek(date);
  const days: CalendarDay[] = [];

  for (let i = 0; i < 7; i++) {
    const day = addDays(weekStart, i);
    days.push(createCalendarDay(day, date));
  }

  return days;
}

/**
 * Generate CalendarMonth data structure
 */
export function getCalendarMonth(date: Date): CalendarMonth {
  const weeks = getMonthDays(date);

  return {
    year: date.getFullYear(),
    month: date.getMonth(),
    weeks: weeks.map((days, index) => ({
      weekNumber: getWeekNumber(days[0].date),
      days,
      startDate: days[0].date,
      endDate: days[6].date,
    })),
    firstDay: startOfMonth(date),
    lastDay: endOfMonth(date),
  };
}

/**
 * Generate CalendarWeek data structure
 */
export function getCalendarWeek(date: Date): CalendarWeek {
  const days = getWeekDays(date);

  return {
    weekNumber: getWeekNumber(date),
    days,
    startDate: days[0].date,
    endDate: days[6].date,
  };
}

/**
 * Generate time slots for a day (24 hours)
 */
export function getDayTimeSlots(date: Date, todos: Todo[]): TimeSlot[] {
  const slots: TimeSlot[] = [];

  for (let hour = 0; hour < 24; hour++) {
    const hourTodos = todos.filter((todo) => {
      if (!todo.dueDate) return false;
      const dueDate = new Date(todo.dueDate);
      return dueDate.getHours() === hour;
    });

    slots.push({
      hour,
      label: formatHour(hour),
      todos: hourTodos,
    });
  }

  return slots;
}

/**
 * Format hour to 12-hour time string
 */
export function formatHour(hour: number): string {
  if (hour === 0) return '12 AM';
  if (hour === 12) return '12 PM';
  if (hour < 12) return `${hour} AM`;
  return `${hour - 12} PM`;
}

/**
 * Format date for display in header
 */
export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Format date range for week view header
 */
export function formatWeekRange(date: Date): string {
  const weekStart = startOfWeek(date);
  const weekEnd = endOfWeek(date);

  const startMonth = weekStart.toLocaleDateString('en-US', { month: 'short' });
  const endMonth = weekEnd.toLocaleDateString('en-US', { month: 'short' });
  const year = weekEnd.getFullYear();

  if (startMonth === endMonth) {
    return `${startMonth} ${weekStart.getDate()} - ${weekEnd.getDate()}, ${year}`;
  }

  return `${startMonth} ${weekStart.getDate()} - ${endMonth} ${weekEnd.getDate()}, ${year}`;
}

/**
 * Format date for day view header
 */
export function formatFullDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Group todos by date string
 */
export function groupTodosByDate(todos: Todo[]): Map<string, Todo[]> {
  const map = new Map<string, Todo[]>();

  todos.forEach((todo) => {
    if (!todo.dueDate) return;

    const dateString = formatDateString(new Date(todo.dueDate));
    const existing = map.get(dateString) || [];
    map.set(dateString, [...existing, todo]);
  });

  return map;
}

/**
 * Get todos for a specific date
 */
export function getTodosForDate(todos: Todo[], date: Date): Todo[] {
  const dateString = formatDateString(date);

  return todos.filter((todo) => {
    if (!todo.dueDate) return false;
    return formatDateString(new Date(todo.dueDate)) === dateString;
  });
}

/**
 * Sort todos by time within a day
 */
export function sortTodosByTime(todos: Todo[]): Todo[] {
  return [...todos].sort((a, b) => {
    const dateA = a.dueDate ? new Date(a.dueDate).getTime() : 0;
    const dateB = b.dueDate ? new Date(b.dueDate).getTime() : 0;
    return dateA - dateB;
  });
}
```

---

## Component Implementations

### File: `app/(kanban)/calendar/page.tsx`

```typescript
// =============================================================================
// CALENDAR PAGE
// =============================================================================

import { Suspense } from 'react';
import { CalendarView } from '../components/calendar/CalendarView';
import { CalendarViewMode } from '@/types/calendar';

interface CalendarPageProps {
  searchParams: {
    view?: string;
    date?: string;
  };
}

/**
 * Validate and parse view mode from URL
 */
function parseViewMode(view: string | undefined): CalendarViewMode {
  if (view === 'day' || view === 'week' || view === 'month') {
    return view;
  }
  return 'month'; // Default to month view
}

/**
 * Validate and parse date from URL
 */
function parseDate(date: string | undefined): string {
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    // Validate it's a real date
    const parsed = new Date(date);
    if (!isNaN(parsed.getTime())) {
      return date;
    }
  }
  // Default to today
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

/**
 * Calendar page component
 * Route: /calendar?view=month&date=2026-01-13
 */
export default function CalendarPage({ searchParams }: CalendarPageProps) {
  const initialView = parseViewMode(searchParams.view);
  const initialDate = parseDate(searchParams.date);

  return (
    <div className="h-full flex flex-col">
      <Suspense fallback={<CalendarSkeleton />}>
        <CalendarView
          initialView={initialView}
          initialDate={initialDate}
        />
      </Suspense>
    </div>
  );
}

/**
 * Loading skeleton for calendar
 */
function CalendarSkeleton() {
  return (
    <div className="h-full flex flex-col animate-pulse">
      {/* Header skeleton */}
      <div className="h-16 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4">
        <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded" />
        <div className="flex gap-2">
          <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="h-8 w-32 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      </div>
      {/* Grid skeleton */}
      <div className="flex-1 grid grid-cols-7 gap-px bg-gray-200 dark:bg-gray-700 p-4">
        {Array.from({ length: 35 }).map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-gray-800 min-h-[100px]"
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Metadata for the calendar page
 */
export const metadata = {
  title: 'Calendar | Kanban Todo',
  description: 'View and manage your todos in a calendar view',
};
```

---

### File: `app/(kanban)/components/calendar/CalendarView.tsx`

```typescript
// =============================================================================
// CALENDAR VIEW - MAIN CONTAINER
// =============================================================================

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CalendarHeader } from './CalendarHeader';
import { MonthView } from './MonthView';
import { WeekView } from './WeekView';
import { DayView } from './DayView';
import { CalendarViewMode, CalendarViewProps } from '@/types/calendar';
import { Todo } from '@/types/todo';
import { useTodos } from '@/hooks/useTodos';
import { useFilters } from '@/hooks/useFilters';
import {
  formatDateString,
  parseDateString,
  addDays,
  addWeeks,
  addMonths,
  groupTodosByDate,
  getTodosForDate,
} from '@/lib/calendar-utils';

/**
 * Main calendar container component
 * Manages view mode state, navigation, and keyboard shortcuts
 */
export function CalendarView({ initialView = 'month', initialDate }: CalendarViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Parse initial date
  const parsedInitialDate = useMemo(() => {
    return initialDate ? parseDateString(initialDate) : new Date();
  }, [initialDate]);

  // State
  const [viewMode, setViewMode] = useState<CalendarViewMode>(initialView);
  const [currentDate, setCurrentDate] = useState<Date>(parsedInitialDate);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Get todos with filters applied
  const { todos } = useTodos();
  const { filters, applyFilters } = useFilters();

  // Filter todos that have due dates
  const filteredTodos = useMemo(() => {
    const filtered = applyFilters(todos);
    return filtered.filter((todo) => todo.dueDate);
  }, [todos, applyFilters]);

  // Group todos by date for efficient lookup
  const todosByDate = useMemo(() => {
    return groupTodosByDate(filteredTodos);
  }, [filteredTodos]);

  // Get todos for current day (day view)
  const todosForCurrentDay = useMemo(() => {
    return getTodosForDate(filteredTodos, currentDate);
  }, [filteredTodos, currentDate]);

  /**
   * Update URL when view mode or date changes
   */
  const updateUrl = useCallback(
    (view: CalendarViewMode, date: Date) => {
      const dateString = formatDateString(date);
      const params = new URLSearchParams(searchParams.toString());
      params.set('view', view);
      params.set('date', dateString);
      router.push(`/calendar?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  /**
   * Handle navigation to previous period
   */
  const handlePrevious = useCallback(() => {
    let newDate: Date;

    switch (viewMode) {
      case 'day':
        newDate = addDays(currentDate, -1);
        break;
      case 'week':
        newDate = addWeeks(currentDate, -1);
        break;
      case 'month':
      default:
        newDate = addMonths(currentDate, -1);
        break;
    }

    setCurrentDate(newDate);
    updateUrl(viewMode, newDate);
  }, [viewMode, currentDate, updateUrl]);

  /**
   * Handle navigation to next period
   */
  const handleNext = useCallback(() => {
    let newDate: Date;

    switch (viewMode) {
      case 'day':
        newDate = addDays(currentDate, 1);
        break;
      case 'week':
        newDate = addWeeks(currentDate, 1);
        break;
      case 'month':
      default:
        newDate = addMonths(currentDate, 1);
        break;
    }

    setCurrentDate(newDate);
    updateUrl(viewMode, newDate);
  }, [viewMode, currentDate, updateUrl]);

  /**
   * Handle jumping to today
   */
  const handleToday = useCallback(() => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
    updateUrl(viewMode, today);
  }, [viewMode, updateUrl]);

  /**
   * Handle view mode change
   */
  const handleViewModeChange = useCallback(
    (mode: CalendarViewMode) => {
      setViewMode(mode);
      updateUrl(mode, currentDate);
    },
    [currentDate, updateUrl]
  );

  /**
   * Handle date selection
   */
  const handleDateSelect = useCallback(
    (date: Date) => {
      setSelectedDate(date);
      setCurrentDate(date);
      updateUrl(viewMode, date);
    },
    [viewMode, updateUrl]
  );

  /**
   * Handle todo click - navigate to todo detail or open modal
   */
  const handleTodoClick = useCallback(
    (todo: Todo) => {
      router.push(`/todo/${todo.id}`);
    },
    [router]
  );

  /**
   * Handle time slot click - create new todo with due date
   */
  const handleTimeSlotClick = useCallback(
    (date: Date, hour?: number) => {
      const dueDate = new Date(date);
      if (hour !== undefined) {
        dueDate.setHours(hour, 0, 0, 0);
      }
      // Navigate to create todo with pre-filled due date
      router.push(`/todo/new?dueDate=${dueDate.toISOString()}`);
    },
    [router]
  );

  /**
   * Keyboard navigation
   */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if typing in an input
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      switch (event.key.toLowerCase()) {
        case 'h':
        case 'arrowleft':
          event.preventDefault();
          handlePrevious();
          break;

        case 'l':
        case 'arrowright':
          event.preventDefault();
          handleNext();
          break;

        case 't':
          event.preventDefault();
          handleToday();
          break;

        case 'd':
          event.preventDefault();
          handleViewModeChange('day');
          break;

        case 'w':
          event.preventDefault();
          handleViewModeChange('week');
          break;

        case 'm':
          event.preventDefault();
          handleViewModeChange('month');
          break;

        case 'arrowup':
        case 'k':
          event.preventDefault();
          // Navigate up in grid (previous week in month view)
          if (viewMode === 'month') {
            setCurrentDate((prev) => addDays(prev, -7));
          }
          break;

        case 'arrowdown':
        case 'j':
          event.preventDefault();
          // Navigate down in grid (next week in month view)
          if (viewMode === 'month') {
            setCurrentDate((prev) => addDays(prev, 7));
          }
          break;

        case 'enter':
        case ' ':
          event.preventDefault();
          // Select current date
          setSelectedDate(currentDate);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePrevious, handleNext, handleToday, handleViewModeChange, viewMode, currentDate]);

  /**
   * Render the appropriate view based on mode
   */
  const renderView = () => {
    switch (viewMode) {
      case 'day':
        return (
          <DayView
            currentDate={currentDate}
            todos={todosForCurrentDay}
            onTodoClick={handleTodoClick}
            onTimeSlotClick={(hour) => handleTimeSlotClick(currentDate, hour)}
          />
        );

      case 'week':
        return (
          <WeekView
            currentDate={currentDate}
            todosByDate={todosByDate}
            selectedDate={selectedDate}
            onDateSelect={handleDateSelect}
            onTodoClick={handleTodoClick}
            onTimeSlotClick={handleTimeSlotClick}
          />
        );

      case 'month':
      default:
        return (
          <MonthView
            currentDate={currentDate}
            todosByDate={todosByDate}
            selectedDate={selectedDate}
            onDateSelect={handleDateSelect}
            onTodoClick={handleTodoClick}
          />
        );
    }
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-900">
      {/* Calendar Header */}
      <CalendarHeader
        currentDate={currentDate}
        viewMode={viewMode}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onToday={handleToday}
        onViewModeChange={handleViewModeChange}
      />

      {/* Calendar Content */}
      <div className="flex-1 overflow-hidden">{renderView()}</div>

      {/* Keyboard Shortcuts Help (optional footer) */}
      <div className="hidden lg:flex items-center justify-center gap-4 py-2 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
        <span>
          <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs">h/l</kbd>{' '}
          Navigate
        </span>
        <span>
          <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs">t</kbd> Today
        </span>
        <span>
          <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs">d/w/m</kbd>{' '}
          Views
        </span>
      </div>
    </div>
  );
}
```

---

### File: `app/(kanban)/components/calendar/CalendarHeader.tsx`

```typescript
// =============================================================================
// CALENDAR HEADER
// =============================================================================

'use client';

import { memo } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { CalendarHeaderProps, CalendarViewMode } from '@/types/calendar';
import {
  formatMonthYear,
  formatWeekRange,
  formatFullDate,
} from '@/lib/calendar-utils';
import { cn } from '@/lib/utils';

/**
 * View mode button component
 */
interface ViewModeButtonProps {
  mode: CalendarViewMode;
  currentMode: CalendarViewMode;
  label: string;
  shortcut: string;
  onClick: () => void;
}

const ViewModeButton = memo(function ViewModeButton({
  mode,
  currentMode,
  label,
  shortcut,
  onClick,
}: ViewModeButtonProps) {
  const isActive = mode === currentMode;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        isActive
          ? 'bg-blue-600 text-white'
          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
      )}
      title={`${label} view (${shortcut})`}
    >
      {label}
    </button>
  );
});

/**
 * Calendar header with navigation and view mode controls
 */
export const CalendarHeader = memo(function CalendarHeader({
  currentDate,
  viewMode,
  onPrevious,
  onNext,
  onToday,
  onViewModeChange,
}: CalendarHeaderProps) {
  /**
   * Get the formatted title based on view mode
   */
  const getTitle = () => {
    switch (viewMode) {
      case 'day':
        return formatFullDate(currentDate);
      case 'week':
        return formatWeekRange(currentDate);
      case 'month':
      default:
        return formatMonthYear(currentDate);
    }
  };

  return (
    <header className="flex-shrink-0 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Left Section: Title and Navigation */}
        <div className="flex items-center gap-4">
          {/* Calendar Icon */}
          <div className="flex items-center gap-2">
            <Calendar className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              {getTitle()}
            </h1>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrevious}
              className={cn(
                'p-2 rounded-md transition-colors',
                'text-gray-600 dark:text-gray-400',
                'hover:bg-gray-100 dark:hover:bg-gray-800',
                'focus:outline-none focus:ring-2 focus:ring-blue-500'
              )}
              title="Previous (h or Left Arrow)"
              aria-label="Previous period"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={onNext}
              className={cn(
                'p-2 rounded-md transition-colors',
                'text-gray-600 dark:text-gray-400',
                'hover:bg-gray-100 dark:hover:bg-gray-800',
                'focus:outline-none focus:ring-2 focus:ring-blue-500'
              )}
              title="Next (l or Right Arrow)"
              aria-label="Next period"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={onToday}
              className={cn(
                'ml-2 px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
                'bg-gray-100 dark:bg-gray-800',
                'text-gray-700 dark:text-gray-300',
                'hover:bg-gray-200 dark:hover:bg-gray-700',
                'focus:outline-none focus:ring-2 focus:ring-blue-500'
              )}
              title="Go to today (t)"
            >
              Today
            </button>
          </div>
        </div>

        {/* Right Section: View Mode Toggle */}
        <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <ViewModeButton
            mode="day"
            currentMode={viewMode}
            label="Day"
            shortcut="d"
            onClick={() => onViewModeChange('day')}
          />
          <ViewModeButton
            mode="week"
            currentMode={viewMode}
            label="Week"
            shortcut="w"
            onClick={() => onViewModeChange('week')}
          />
          <ViewModeButton
            mode="month"
            currentMode={viewMode}
            label="Month"
            shortcut="m"
            onClick={() => onViewModeChange('month')}
          />
        </div>
      </div>
    </header>
  );
});
```

---

### File: `app/(kanban)/components/calendar/MonthView.tsx`

```typescript
// =============================================================================
// MONTH VIEW
// =============================================================================

'use client';

import { memo, useMemo } from 'react';
import { MonthViewProps } from '@/types/calendar';
import { DayCell } from './DayCell';
import { getMonthDays } from '@/lib/calendar-utils';
import { cn } from '@/lib/utils';

/**
 * Day of week header labels
 */
const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Month view component showing a full month grid
 * 7 columns (days of week) x 5-6 rows (weeks)
 */
export const MonthView = memo(function MonthView({
  currentDate,
  todosByDate,
  selectedDate,
  onDateSelect,
  onTodoClick,
}: MonthViewProps) {
  // Generate calendar grid
  const weeks = useMemo(() => getMonthDays(currentDate), [currentDate]);

  return (
    <div className="h-full flex flex-col">
      {/* Weekday Headers */}
      <div className="flex-shrink-0 grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
        {WEEKDAY_LABELS.map((label, index) => (
          <div
            key={label}
            className={cn(
              'py-2 text-center text-sm font-medium',
              'text-gray-500 dark:text-gray-400',
              index === 0 || index === 6
                ? 'text-gray-400 dark:text-gray-500'
                : ''
            )}
          >
            {label}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 grid grid-rows-[repeat(auto-fit,minmax(0,1fr))]">
        {weeks.map((week, weekIndex) => (
          <div
            key={`week-${weekIndex}`}
            className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700 last:border-b-0"
          >
            {week.map((day) => {
              const dayTodos = todosByDate.get(day.dateString) || [];
              const isSelected =
                selectedDate !== null &&
                day.dateString ===
                  `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;

              return (
                <DayCell
                  key={day.dateString}
                  date={day.date}
                  isCurrentMonth={day.isCurrentMonth}
                  isToday={day.isToday}
                  isSelected={isSelected}
                  todos={dayTodos}
                  onClick={() => onDateSelect(day.date)}
                  onTodoClick={onTodoClick}
                  maxVisibleTodos={3}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
});
```

---

### File: `app/(kanban)/components/calendar/WeekView.tsx`

```typescript
// =============================================================================
// WEEK VIEW
// =============================================================================

'use client';

import { memo, useMemo, useRef, useEffect } from 'react';
import { WeekViewProps, TimeSlot } from '@/types/calendar';
import { CalendarTodoItem } from './CalendarTodoItem';
import {
  getWeekDays,
  formatHour,
  formatDateString,
  sortTodosByTime,
} from '@/lib/calendar-utils';
import { cn } from '@/lib/utils';

/**
 * Hours to display in the time column
 */
const HOURS = Array.from({ length: 24 }, (_, i) => i);

/**
 * Current time indicator line
 */
const CurrentTimeIndicator = memo(function CurrentTimeIndicator() {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const percentage = (minutes / (24 * 60)) * 100;

  return (
    <div
      className="absolute left-0 right-0 z-20 pointer-events-none"
      style={{ top: `${percentage}%` }}
    >
      <div className="relative">
        <div className="absolute -left-1 w-2 h-2 rounded-full bg-red-500" />
        <div className="h-px bg-red-500" />
      </div>
    </div>
  );
});

/**
 * Week view component showing 7 days with time slots
 */
export const WeekView = memo(function WeekView({
  currentDate,
  todosByDate,
  selectedDate,
  onDateSelect,
  onTodoClick,
  onTimeSlotClick,
}: WeekViewProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Generate week days
  const weekDays = useMemo(() => getWeekDays(currentDate), [currentDate]);

  // Scroll to current time on mount
  useEffect(() => {
    if (scrollContainerRef.current) {
      const now = new Date();
      const scrollPosition = (now.getHours() - 1) * 60; // 60px per hour
      scrollContainerRef.current.scrollTop = Math.max(0, scrollPosition);
    }
  }, []);

  return (
    <div className="h-full flex flex-col">
      {/* Day Headers */}
      <div className="flex-shrink-0 grid grid-cols-[60px_repeat(7,1fr)] border-b border-gray-200 dark:border-gray-700">
        {/* Empty cell for time column */}
        <div className="border-r border-gray-200 dark:border-gray-700" />

        {/* Day headers */}
        {weekDays.map((day) => {
          const isSelected =
            selectedDate !== null &&
            day.dateString === formatDateString(selectedDate);

          return (
            <button
              key={day.dateString}
              type="button"
              onClick={() => onDateSelect(day.date)}
              className={cn(
                'py-3 text-center border-r border-gray-200 dark:border-gray-700 last:border-r-0',
                'transition-colors hover:bg-gray-50 dark:hover:bg-gray-800',
                isSelected && 'bg-blue-50 dark:bg-blue-900/20'
              )}
            >
              <div
                className={cn(
                  'text-xs font-medium uppercase',
                  day.isWeekend
                    ? 'text-gray-400 dark:text-gray-500'
                    : 'text-gray-500 dark:text-gray-400'
                )}
              >
                {day.date.toLocaleDateString('en-US', { weekday: 'short' })}
              </div>
              <div
                className={cn(
                  'mt-1 text-lg font-semibold',
                  day.isToday
                    ? 'w-8 h-8 mx-auto rounded-full bg-blue-600 text-white flex items-center justify-center'
                    : day.isWeekend
                      ? 'text-gray-400 dark:text-gray-500'
                      : 'text-gray-900 dark:text-white'
                )}
              >
                {day.dayOfMonth}
              </div>
            </button>
          );
        })}
      </div>

      {/* Time Grid */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden"
      >
        <div className="relative grid grid-cols-[60px_repeat(7,1fr)] min-h-[1440px]">
          {/* Time Labels Column */}
          <div className="border-r border-gray-200 dark:border-gray-700">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="h-[60px] relative border-b border-gray-100 dark:border-gray-800"
              >
                <span className="absolute -top-2.5 right-2 text-xs text-gray-500 dark:text-gray-400">
                  {formatHour(hour)}
                </span>
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {weekDays.map((day, dayIndex) => {
            const dayTodos = todosByDate.get(day.dateString) || [];
            const sortedTodos = sortTodosByTime(dayTodos);

            return (
              <div
                key={day.dateString}
                className={cn(
                  'relative border-r border-gray-200 dark:border-gray-700 last:border-r-0',
                  day.isWeekend && 'bg-gray-50 dark:bg-gray-800/50'
                )}
              >
                {/* Hour slots */}
                {HOURS.map((hour) => (
                  <button
                    key={hour}
                    type="button"
                    onClick={() => onTimeSlotClick(day.date, hour)}
                    className={cn(
                      'absolute left-0 right-0 h-[60px] border-b border-gray-100 dark:border-gray-800',
                      'hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors'
                    )}
                    style={{ top: hour * 60 }}
                    aria-label={`Create todo on ${day.dateString} at ${formatHour(hour)}`}
                  />
                ))}

                {/* Current time indicator (only for today) */}
                {day.isToday && <CurrentTimeIndicator />}

                {/* Todos */}
                {sortedTodos.map((todo) => {
                  const todoDate = new Date(todo.dueDate!);
                  const hour = todoDate.getHours();
                  const minutes = todoDate.getMinutes();
                  const topPosition = hour * 60 + minutes;

                  return (
                    <div
                      key={todo.id}
                      className="absolute left-1 right-1 z-10"
                      style={{ top: topPosition }}
                    >
                      <CalendarTodoItem
                        todo={todo}
                        variant="compact"
                        onClick={() => onTodoClick(todo)}
                      />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});
```

---

### File: `app/(kanban)/components/calendar/DayView.tsx`

```typescript
// =============================================================================
// DAY VIEW
// =============================================================================

'use client';

import { memo, useMemo, useRef, useEffect } from 'react';
import { DayViewProps, TimeSlot } from '@/types/calendar';
import { CalendarTodoItem } from './CalendarTodoItem';
import { getDayTimeSlots, formatHour, sortTodosByTime } from '@/lib/calendar-utils';
import { cn } from '@/lib/utils';

/**
 * Hours to display
 */
const HOURS = Array.from({ length: 24 }, (_, i) => i);

/**
 * Current time indicator line
 */
const CurrentTimeIndicator = memo(function CurrentTimeIndicator() {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const percentage = (minutes / (24 * 60)) * 100;

  return (
    <div
      className="absolute left-0 right-0 z-20 pointer-events-none"
      style={{ top: `${percentage}%` }}
    >
      <div className="relative flex items-center">
        <div className="w-2 h-2 rounded-full bg-red-500 -ml-1" />
        <div className="flex-1 h-px bg-red-500" />
      </div>
    </div>
  );
});

/**
 * Day view component showing a single day with hourly breakdown
 */
export const DayView = memo(function DayView({
  currentDate,
  todos,
  onTodoClick,
  onTimeSlotClick,
}: DayViewProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Generate time slots with todos
  const timeSlots = useMemo(
    () => getDayTimeSlots(currentDate, todos),
    [currentDate, todos]
  );

  // Sort all todos by time
  const sortedTodos = useMemo(() => sortTodosByTime(todos), [todos]);

  // Check if today
  const isToday = useMemo(() => {
    const today = new Date();
    return (
      currentDate.getFullYear() === today.getFullYear() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getDate() === today.getDate()
    );
  }, [currentDate]);

  // Scroll to current time on mount
  useEffect(() => {
    if (scrollContainerRef.current) {
      const now = new Date();
      const scrollPosition = (now.getHours() - 1) * 80; // 80px per hour
      scrollContainerRef.current.scrollTop = Math.max(0, scrollPosition);
    }
  }, []);

  return (
    <div className="h-full flex">
      {/* Time Grid */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden"
      >
        <div className="relative min-h-[1920px]">
          {/* Hour Rows */}
          {HOURS.map((hour) => {
            const slotTodos = timeSlots[hour]?.todos || [];

            return (
              <div
                key={hour}
                className="flex border-b border-gray-100 dark:border-gray-800 h-[80px]"
              >
                {/* Time Label */}
                <div className="flex-shrink-0 w-20 pr-3 pt-1 text-right">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {formatHour(hour)}
                  </span>
                </div>

                {/* Time Slot Content */}
                <button
                  type="button"
                  onClick={() => onTimeSlotClick(hour)}
                  className={cn(
                    'flex-1 relative min-h-full p-1',
                    'hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors',
                    'border-l border-gray-200 dark:border-gray-700'
                  )}
                  aria-label={`Create todo at ${formatHour(hour)}`}
                >
                  {/* Todos in this time slot */}
                  <div className="space-y-1">
                    {slotTodos.map((todo) => (
                      <div key={todo.id} onClick={(e) => e.stopPropagation()}>
                        <CalendarTodoItem
                          todo={todo}
                          variant="expanded"
                          onClick={() => onTodoClick(todo)}
                        />
                      </div>
                    ))}
                  </div>
                </button>
              </div>
            );
          })}

          {/* Current Time Indicator */}
          {isToday && <CurrentTimeIndicator />}
        </div>
      </div>

      {/* Sidebar: All Day Events / Summary */}
      <div className="hidden lg:block w-72 border-l border-gray-200 dark:border-gray-700 overflow-y-auto">
        <div className="p-4">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
            All Tasks ({todos.length})
          </h3>

          {todos.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No tasks scheduled for this day.
            </p>
          ) : (
            <div className="space-y-2">
              {sortedTodos.map((todo) => (
                <CalendarTodoItem
                  key={todo.id}
                  todo={todo}
                  variant="expanded"
                  onClick={() => onTodoClick(todo)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
```

---

### File: `app/(kanban)/components/calendar/DayCell.tsx`

```typescript
// =============================================================================
// DAY CELL
// =============================================================================

'use client';

import { memo, useMemo } from 'react';
import { DayCellProps } from '@/types/calendar';
import { CalendarTodoItem } from './CalendarTodoItem';
import { cn } from '@/lib/utils';

/**
 * Individual day cell for month view
 * Shows date number and todo count/previews
 */
export const DayCell = memo(function DayCell({
  date,
  isCurrentMonth,
  isToday,
  isSelected,
  todos,
  onClick,
  onTodoClick,
  maxVisibleTodos = 3,
}: DayCellProps) {
  const dayOfMonth = date.getDate();
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;

  // Split todos into visible and overflow
  const { visibleTodos, overflowCount } = useMemo(() => {
    if (todos.length <= maxVisibleTodos) {
      return { visibleTodos: todos, overflowCount: 0 };
    }
    return {
      visibleTodos: todos.slice(0, maxVisibleTodos - 1),
      overflowCount: todos.length - maxVisibleTodos + 1,
    };
  }, [todos, maxVisibleTodos]);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'relative flex flex-col p-1 min-h-[100px] text-left transition-colors',
        'border-r border-gray-200 dark:border-gray-700 last:border-r-0',
        'hover:bg-gray-50 dark:hover:bg-gray-800/50',
        'focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500',
        // Current month vs other months
        isCurrentMonth
          ? 'bg-white dark:bg-gray-900'
          : 'bg-gray-50 dark:bg-gray-800/30',
        // Selected state
        isSelected && 'bg-blue-50 dark:bg-blue-900/20',
        // Weekend styling
        isWeekend && isCurrentMonth && 'bg-gray-50/50 dark:bg-gray-800/20'
      )}
    >
      {/* Date Number */}
      <div className="flex-shrink-0 mb-1">
        <span
          className={cn(
            'inline-flex items-center justify-center w-7 h-7 text-sm font-medium rounded-full',
            // Today highlight
            isToday
              ? 'bg-blue-600 text-white'
              : isCurrentMonth
                ? isWeekend
                  ? 'text-gray-400 dark:text-gray-500'
                  : 'text-gray-900 dark:text-white'
                : 'text-gray-400 dark:text-gray-600'
          )}
        >
          {dayOfMonth}
        </span>
      </div>

      {/* Todo List */}
      <div className="flex-1 overflow-hidden space-y-0.5">
        {visibleTodos.map((todo) => (
          <div
            key={todo.id}
            onClick={(e) => {
              e.stopPropagation();
              onTodoClick(todo);
            }}
          >
            <CalendarTodoItem todo={todo} variant="compact" onClick={() => {}} />
          </div>
        ))}

        {/* Overflow Indicator */}
        {overflowCount > 0 && (
          <div className="text-xs text-gray-500 dark:text-gray-400 pl-1 truncate">
            +{overflowCount} more
          </div>
        )}
      </div>

      {/* Todo Count Badge (when no todos shown) */}
      {todos.length > 0 && visibleTodos.length === 0 && (
        <div className="absolute bottom-1 right-1">
          <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded">
            {todos.length}
          </span>
        </div>
      )}
    </button>
  );
});
```

---

### File: `app/(kanban)/components/calendar/CalendarTodoItem.tsx`

```typescript
// =============================================================================
// CALENDAR TODO ITEM
// =============================================================================

'use client';

import { memo } from 'react';
import { CheckCircle, Circle, Clock, Flag } from 'lucide-react';
import { CalendarTodoItemProps } from '@/types/calendar';
import { cn } from '@/lib/utils';

/**
 * Priority color mapping
 */
const PRIORITY_COLORS = {
  low: 'bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600',
  medium: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-300 dark:border-yellow-600',
  high: 'bg-orange-50 dark:bg-orange-900/20 border-orange-300 dark:border-orange-600',
  urgent: 'bg-red-50 dark:bg-red-900/20 border-red-300 dark:border-red-600',
} as const;

/**
 * Priority indicator colors
 */
const PRIORITY_INDICATOR_COLORS = {
  low: 'text-gray-400 dark:text-gray-500',
  medium: 'text-yellow-500 dark:text-yellow-400',
  high: 'text-orange-500 dark:text-orange-400',
  urgent: 'text-red-500 dark:text-red-400',
} as const;

/**
 * Compact todo display for calendar cells
 * Shows minimal info to fit in small spaces
 */
export const CalendarTodoItem = memo(function CalendarTodoItem({
  todo,
  variant,
  onClick,
}: CalendarTodoItemProps) {
  const isCompact = variant === 'compact';
  const priorityColor = PRIORITY_COLORS[todo.priority] || PRIORITY_COLORS.low;
  const indicatorColor = PRIORITY_INDICATOR_COLORS[todo.priority] || PRIORITY_INDICATOR_COLORS.low;

  // Format time if available
  const timeLabel = todo.dueDate
    ? new Date(todo.dueDate).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
    : null;

  if (isCompact) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          'w-full text-left px-1.5 py-0.5 rounded text-xs truncate',
          'border-l-2 transition-colors',
          'hover:opacity-80',
          priorityColor,
          todo.status === 'done' && 'opacity-50 line-through'
        )}
        title={todo.title}
      >
        <span className="truncate">{todo.title}</span>
      </button>
    );
  }

  // Expanded variant
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full text-left p-2 rounded-md border transition-colors',
        'hover:shadow-sm',
        priorityColor,
        todo.status === 'done' && 'opacity-60'
      )}
    >
      <div className="flex items-start gap-2">
        {/* Status Icon */}
        <div className="flex-shrink-0 mt-0.5">
          {todo.status === 'done' ? (
            <CheckCircle className="h-4 w-4 text-green-500" />
          ) : (
            <Circle className="h-4 w-4 text-gray-400 dark:text-gray-500" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p
            className={cn(
              'text-sm font-medium text-gray-900 dark:text-white truncate',
              todo.status === 'done' && 'line-through text-gray-500 dark:text-gray-400'
            )}
          >
            {todo.title}
          </p>

          {/* Meta Info */}
          <div className="flex items-center gap-2 mt-1">
            {/* Time */}
            {timeLabel && (
              <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" />
                <span>{timeLabel}</span>
              </div>
            )}

            {/* Priority */}
            {todo.priority !== 'low' && (
              <div className={cn('flex items-center gap-1 text-xs', indicatorColor)}>
                <Flag className="h-3 w-3" />
                <span className="capitalize">{todo.priority}</span>
              </div>
            )}
          </div>

          {/* Tags (if any) */}
          {todo.tags && todo.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {todo.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="inline-flex px-1.5 py-0.5 text-xs rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                >
                  {tag}
                </span>
              ))}
              {todo.tags.length > 2 && (
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  +{todo.tags.length - 2}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </button>
  );
});
```

---

### File: `app/(kanban)/components/calendar/index.ts`

```typescript
// =============================================================================
// CALENDAR COMPONENTS BARREL EXPORT
// =============================================================================

export { CalendarView } from './CalendarView';
export { CalendarHeader } from './CalendarHeader';
export { MonthView } from './MonthView';
export { WeekView } from './WeekView';
export { DayView } from './DayView';
export { DayCell } from './DayCell';
export { CalendarTodoItem } from './CalendarTodoItem';
```

---

## URL State Management Hook

### File: `hooks/useCalendarUrl.ts`

```typescript
// =============================================================================
// CALENDAR URL STATE HOOK
// =============================================================================

'use client';

import { useCallback } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { CalendarViewMode, CalendarUrlState } from '@/types/calendar';
import { formatDateString, parseDateString } from '@/lib/calendar-utils';

/**
 * Default URL state values
 */
const DEFAULT_STATE: CalendarUrlState = {
  view: 'month',
  date: formatDateString(new Date()),
};

/**
 * Hook for managing calendar URL state
 * Syncs view mode and current date with URL query parameters
 */
export function useCalendarUrl() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /**
   * Get current state from URL
   */
  const getState = useCallback((): CalendarUrlState => {
    const viewParam = searchParams.get('view');
    const dateParam = searchParams.get('date');

    // Validate view mode
    const view: CalendarViewMode =
      viewParam === 'day' || viewParam === 'week' || viewParam === 'month'
        ? viewParam
        : DEFAULT_STATE.view;

    // Validate date
    let date = DEFAULT_STATE.date;
    if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
      const parsed = new Date(dateParam);
      if (!isNaN(parsed.getTime())) {
        date = dateParam;
      }
    }

    return { view, date };
  }, [searchParams]);

  /**
   * Update URL with new state
   */
  const setState = useCallback(
    (updates: Partial<CalendarUrlState>) => {
      const currentState = getState();
      const newState = { ...currentState, ...updates };

      const params = new URLSearchParams();
      params.set('view', newState.view);
      params.set('date', newState.date);

      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, getState]
  );

  /**
   * Set view mode
   */
  const setView = useCallback(
    (view: CalendarViewMode) => {
      setState({ view });
    },
    [setState]
  );

  /**
   * Set current date
   */
  const setDate = useCallback(
    (date: Date) => {
      setState({ date: formatDateString(date) });
    },
    [setState]
  );

  /**
   * Set both view and date
   */
  const setViewAndDate = useCallback(
    (view: CalendarViewMode, date: Date) => {
      setState({ view, date: formatDateString(date) });
    },
    [setState]
  );

  /**
   * Reset to today in current view
   */
  const goToToday = useCallback(() => {
    setDate(new Date());
  }, [setDate]);

  /**
   * Get current state values
   */
  const state = getState();

  return {
    // Current state
    view: state.view,
    date: parseDateString(state.date),
    dateString: state.date,

    // Setters
    setView,
    setDate,
    setViewAndDate,
    goToToday,

    // Raw state access
    getState,
    setState,
  };
}
```

---

## Keyboard Navigation Hook

### File: `hooks/useCalendarKeyboard.ts`

```typescript
// =============================================================================
// CALENDAR KEYBOARD NAVIGATION HOOK
// =============================================================================

'use client';

import { useEffect, useCallback } from 'react';
import { CalendarViewMode, CalendarKeyboardAction } from '@/types/calendar';

/**
 * Keyboard shortcut configuration
 */
interface CalendarKeyboardConfig {
  /** Handler for navigation actions */
  onNavigate: (direction: 'previous' | 'next' | 'up' | 'down') => void;
  /** Handler for going to today */
  onToday: () => void;
  /** Handler for view mode changes */
  onViewChange: (mode: CalendarViewMode) => void;
  /** Handler for selecting current cell */
  onSelect: () => void;
  /** Whether keyboard shortcuts are enabled */
  enabled?: boolean;
}

/**
 * Map keyboard keys to actions
 */
function keyToAction(key: string): CalendarKeyboardAction | null {
  switch (key.toLowerCase()) {
    case 'h':
    case 'arrowleft':
      return 'previous';
    case 'l':
    case 'arrowright':
      return 'next';
    case 'k':
    case 'arrowup':
      return 'up';
    case 'j':
    case 'arrowdown':
      return 'down';
    case 't':
      return 'today';
    case 'd':
      return 'dayView';
    case 'w':
      return 'weekView';
    case 'm':
      return 'monthView';
    case 'enter':
    case ' ':
      return 'select';
    default:
      return null;
  }
}

/**
 * Hook for calendar keyboard navigation
 *
 * Shortcuts:
 * - h / ArrowLeft: Previous (day/week/month depending on view)
 * - l / ArrowRight: Next
 * - k / ArrowUp: Up in grid
 * - j / ArrowDown: Down in grid
 * - t: Go to today
 * - d: Switch to day view
 * - w: Switch to week view
 * - m: Switch to month view
 * - Enter / Space: Select current cell
 */
export function useCalendarKeyboard({
  onNavigate,
  onToday,
  onViewChange,
  onSelect,
  enabled = true,
}: CalendarKeyboardConfig) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Ignore if typing in an input or textarea
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      const action = keyToAction(event.key);
      if (!action) return;

      // Prevent default browser behavior
      event.preventDefault();

      switch (action) {
        case 'previous':
          onNavigate('previous');
          break;
        case 'next':
          onNavigate('next');
          break;
        case 'up':
          onNavigate('up');
          break;
        case 'down':
          onNavigate('down');
          break;
        case 'today':
          onToday();
          break;
        case 'dayView':
          onViewChange('day');
          break;
        case 'weekView':
          onViewChange('week');
          break;
        case 'monthView':
          onViewChange('month');
          break;
        case 'select':
          onSelect();
          break;
      }
    },
    [enabled, onNavigate, onToday, onViewChange, onSelect]
  );

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, handleKeyDown]);
}

/**
 * Get keyboard shortcut help text
 */
export function getKeyboardShortcuts(): Array<{ keys: string[]; description: string }> {
  return [
    { keys: ['h', '\u2190'], description: 'Previous period' },
    { keys: ['l', '\u2192'], description: 'Next period' },
    { keys: ['k', '\u2191'], description: 'Move up' },
    { keys: ['j', '\u2193'], description: 'Move down' },
    { keys: ['t'], description: 'Go to today' },
    { keys: ['d'], description: 'Day view' },
    { keys: ['w'], description: 'Week view' },
    { keys: ['m'], description: 'Month view' },
    { keys: ['Enter', 'Space'], description: 'Select date' },
  ];
}
```

---

## Filter Integration

### File: `hooks/useCalendarFilters.ts`

```typescript
// =============================================================================
// CALENDAR FILTERS HOOK
// =============================================================================

'use client';

import { useMemo, useCallback } from 'react';
import { Todo } from '@/types/todo';
import { useFilters } from '@/hooks/useFilters';
import { groupTodosByDate, getTodosForDate } from '@/lib/calendar-utils';

/**
 * Hook for filtering todos in calendar views
 * Integrates with the main filtering system
 */
export function useCalendarFilters(todos: Todo[]) {
  const { filters, applyFilters } = useFilters();

  /**
   * Filter todos and only keep those with due dates
   */
  const filteredTodos = useMemo(() => {
    const filtered = applyFilters(todos);
    return filtered.filter((todo) => todo.dueDate !== null && todo.dueDate !== undefined);
  }, [todos, applyFilters]);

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
      filters.status.length > 0 ||
      filters.priority.length > 0 ||
      filters.tags.length > 0 ||
      filters.search !== ''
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
```

---

## CSS Styles

### File: `app/(kanban)/components/calendar/calendar.css`

```css
/* =============================================================================
   CALENDAR VIEW STYLES
   ============================================================================= */

/* Calendar Container */
.calendar-view {
  @apply h-full flex flex-col bg-white dark:bg-gray-900;
}

/* Calendar Header */
.calendar-header {
  @apply flex-shrink-0 border-b border-gray-200 dark:border-gray-700;
  @apply px-4 py-3;
}

/* Month View Grid */
.month-grid {
  @apply flex-1 grid grid-rows-[repeat(auto-fit,minmax(0,1fr))];
}

.month-week {
  @apply grid grid-cols-7 border-b border-gray-200 dark:border-gray-700;
}

.month-week:last-child {
  @apply border-b-0;
}

/* Day Cell */
.day-cell {
  @apply relative flex flex-col p-1 min-h-[100px] text-left;
  @apply border-r border-gray-200 dark:border-gray-700;
  @apply transition-colors;
}

.day-cell:last-child {
  @apply border-r-0;
}

.day-cell:hover {
  @apply bg-gray-50 dark:bg-gray-800/50;
}

.day-cell--other-month {
  @apply bg-gray-50 dark:bg-gray-800/30;
}

.day-cell--today .day-number {
  @apply bg-blue-600 text-white rounded-full;
}

.day-cell--selected {
  @apply bg-blue-50 dark:bg-blue-900/20;
}

.day-cell--weekend {
  @apply bg-gray-50/50 dark:bg-gray-800/20;
}

/* Day Number */
.day-number {
  @apply inline-flex items-center justify-center w-7 h-7;
  @apply text-sm font-medium;
}

/* Week View */
.week-view {
  @apply h-full flex flex-col;
}

.week-header {
  @apply flex-shrink-0 grid grid-cols-[60px_repeat(7,1fr)];
  @apply border-b border-gray-200 dark:border-gray-700;
}

.week-grid {
  @apply flex-1 overflow-y-auto overflow-x-hidden;
}

.week-grid-inner {
  @apply relative grid grid-cols-[60px_repeat(7,1fr)] min-h-[1440px];
}

/* Time Column */
.time-column {
  @apply border-r border-gray-200 dark:border-gray-700;
}

.time-slot {
  @apply h-[60px] relative border-b border-gray-100 dark:border-gray-800;
}

.time-label {
  @apply absolute -top-2.5 right-2 text-xs text-gray-500 dark:text-gray-400;
}

/* Day Column */
.day-column {
  @apply relative border-r border-gray-200 dark:border-gray-700;
}

.day-column:last-child {
  @apply border-r-0;
}

.day-column--weekend {
  @apply bg-gray-50 dark:bg-gray-800/50;
}

/* Current Time Indicator */
.current-time-indicator {
  @apply absolute left-0 right-0 z-20 pointer-events-none;
}

.current-time-indicator::before {
  @apply content-[''] absolute -left-1 w-2 h-2 rounded-full bg-red-500;
}

.current-time-indicator::after {
  @apply content-[''] absolute left-0 right-0 h-px bg-red-500;
}

/* Calendar Todo Item */
.calendar-todo {
  @apply w-full text-left rounded transition-colors;
}

.calendar-todo--compact {
  @apply px-1.5 py-0.5 text-xs truncate border-l-2;
}

.calendar-todo--expanded {
  @apply p-2 rounded-md border;
}

.calendar-todo--done {
  @apply opacity-60 line-through;
}

/* Priority Colors */
.calendar-todo--priority-low {
  @apply bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600;
}

.calendar-todo--priority-medium {
  @apply bg-yellow-50 dark:bg-yellow-900/20 border-yellow-300 dark:border-yellow-600;
}

.calendar-todo--priority-high {
  @apply bg-orange-50 dark:bg-orange-900/20 border-orange-300 dark:border-orange-600;
}

.calendar-todo--priority-urgent {
  @apply bg-red-50 dark:bg-red-900/20 border-red-300 dark:border-red-600;
}

/* View Mode Toggle */
.view-mode-toggle {
  @apply flex items-center gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg;
}

.view-mode-button {
  @apply px-3 py-1.5 text-sm font-medium rounded-md transition-colors;
}

.view-mode-button--active {
  @apply bg-blue-600 text-white;
}

.view-mode-button--inactive {
  @apply bg-transparent text-gray-700 dark:text-gray-300;
  @apply hover:bg-gray-200 dark:hover:bg-gray-700;
}

/* Keyboard Shortcuts Footer */
.keyboard-shortcuts {
  @apply hidden lg:flex items-center justify-center gap-4;
  @apply py-2 text-xs text-gray-500 dark:text-gray-400;
  @apply border-t border-gray-200 dark:border-gray-700;
}

.keyboard-shortcut {
  @apply flex items-center gap-1;
}

.keyboard-shortcut kbd {
  @apply px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs;
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .day-cell {
    @apply min-h-[80px];
  }

  .calendar-todo--compact {
    @apply text-[10px];
  }

  .week-view .time-column {
    @apply w-12;
  }
}

/* Print Styles */
@media print {
  .calendar-header {
    @apply bg-white border-b-2 border-black;
  }

  .view-mode-toggle,
  .keyboard-shortcuts {
    @apply hidden;
  }

  .day-cell {
    @apply border border-gray-400;
  }

  .calendar-todo {
    @apply border-l-2 border-black;
  }
}
```

---

## Integration with Main Navigation

### File: `app/(kanban)/components/Sidebar.tsx` (partial update)

```typescript
// Add calendar link to sidebar navigation

import { Calendar } from 'lucide-react';

// In the navigation items array:
const navigationItems = [
  // ... existing items
  {
    name: 'Calendar',
    href: '/calendar',
    icon: Calendar,
    shortcut: 'G C',
  },
];
```

---

## Summary

This implementation provides:

1. **CalendarView.tsx** - Main container managing view state, keyboard navigation, and URL synchronization
2. **CalendarHeader.tsx** - Navigation controls with prev/next/today buttons and view mode toggle (day/week/month)
3. **MonthView.tsx** - Full month grid with 7 columns, showing todo indicators per day
4. **WeekView.tsx** - 7-day horizontal view with 24-hour time slots and current time indicator
5. **DayView.tsx** - Single day with hourly breakdown and sidebar summary
6. **DayCell.tsx** - Individual cell showing date number and todo previews with overflow indicator
7. **CalendarTodoItem.tsx** - Compact and expanded variants for todo display in calendar

### Key Features:
- **URL State Management**: View mode and date sync with `?view=month&date=2026-01-13`
- **Keyboard Navigation**: h/l for prev/next, t for today, d/w/m for view switching
- **Filter Integration**: Works with existing filtering system
- **Responsive Design**: Adapts to different screen sizes
- **Accessibility**: Proper ARIA labels, keyboard focus management
- **Performance**: Memoized components and efficient date calculations

// =============================================================================
// CALENDAR VIEW TYPES
// =============================================================================

import { Todo } from './todo';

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

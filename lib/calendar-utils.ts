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
    weeks: weeks.map((days) => ({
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

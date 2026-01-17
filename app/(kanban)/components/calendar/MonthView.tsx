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
      <div className="flex-shrink-0 grid grid-cols-7 border-b border-gray-200">
        {WEEKDAY_LABELS.map((label, index) => (
          <div
            key={label}
            className={cn(
              'py-2 text-center text-sm font-medium',
              'text-gray-500',
              index === 0 || index === 6
                ? 'text-gray-400'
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
            className="grid grid-cols-7 border-b border-gray-200 last:border-b-0"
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

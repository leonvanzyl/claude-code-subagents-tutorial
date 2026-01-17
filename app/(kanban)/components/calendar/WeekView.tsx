// =============================================================================
// WEEK VIEW
// =============================================================================

'use client';

import { memo, useMemo, useRef, useEffect } from 'react';
import { WeekViewProps } from '@/types/calendar';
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
      <div className="flex-shrink-0 grid grid-cols-[60px_repeat(7,1fr)] border-b border-gray-200 border-gray-700">
        {/* Empty cell for time column */}
        <div className="border-r border-gray-200 border-gray-700" />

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
                'py-3 text-center border-r border-gray-200 border-gray-700 last:border-r-0',
                'transition-colors hover:bg-gray-50 hover:bg-gray-800',
                isSelected && 'bg-blue-50 bg-blue-900/20'
              )}
            >
              <div
                className={cn(
                  'text-xs font-medium uppercase',
                  day.isWeekend
                    ? 'text-gray-400 text-gray-500'
                    : 'text-gray-500 text-gray-400'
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
                      ? 'text-gray-400 text-gray-500'
                      : 'text-gray-900 text-white'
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
          <div className="border-r border-gray-200 border-gray-700">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="h-[60px] relative border-b border-gray-100 border-gray-800"
              >
                <span className="absolute -top-2.5 right-2 text-xs text-gray-500 text-gray-400">
                  {formatHour(hour)}
                </span>
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {weekDays.map((day) => {
            const dayTodos = todosByDate.get(day.dateString) || [];
            const sortedTodos = sortTodosByTime(dayTodos);

            return (
              <div
                key={day.dateString}
                className={cn(
                  'relative border-r border-gray-200 border-gray-700 last:border-r-0',
                  day.isWeekend && 'bg-gray-50 bg-gray-800/50'
                )}
              >
                {/* Hour slots */}
                {HOURS.map((hour) => (
                  <button
                    key={hour}
                    type="button"
                    onClick={() => onTimeSlotClick(day.date, hour)}
                    className={cn(
                      'absolute left-0 right-0 h-[60px] border-b border-gray-100 border-gray-800',
                      'hover:bg-blue-50 hover:bg-blue-900/20 transition-colors'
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

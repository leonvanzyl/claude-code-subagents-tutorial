// =============================================================================
// DAY VIEW
// =============================================================================

'use client';

import { memo, useMemo, useRef, useEffect } from 'react';
import { DayViewProps } from '@/types/calendar';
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
                className="flex border-b border-gray-100 border-gray-800 h-[80px]"
              >
                {/* Time Label */}
                <div className="flex-shrink-0 w-20 pr-3 pt-1 text-right">
                  <span className="text-sm text-gray-500 text-gray-400">
                    {formatHour(hour)}
                  </span>
                </div>

                {/* Time Slot Content */}
                <button
                  type="button"
                  onClick={() => onTimeSlotClick(hour)}
                  className={cn(
                    'flex-1 relative min-h-full p-1',
                    'hover:bg-blue-50 hover:bg-blue-900/20 transition-colors',
                    'border-l border-gray-200 border-gray-700'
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
      <div className="hidden lg:block w-72 border-l border-gray-200 border-gray-700 overflow-y-auto">
        <div className="p-4">
          <h3 className="text-sm font-medium text-gray-900 text-white mb-3">
            All Tasks ({todos.length})
          </h3>

          {todos.length === 0 ? (
            <p className="text-sm text-gray-500 text-gray-400">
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

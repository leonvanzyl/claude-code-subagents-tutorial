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
        'border-r border-gray-200 last:border-r-0',
        'hover:bg-gray-50',
        'focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500',
        // Current month vs other months
        isCurrentMonth
          ? 'bg-white'
          : 'bg-gray-50',
        // Selected state
        isSelected && 'bg-blue-50',
        // Weekend styling
        isWeekend && isCurrentMonth && 'bg-gray-50/50'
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
                  ? 'text-gray-400'
                  : 'text-gray-900'
                : 'text-gray-400'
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
          <div className="text-xs text-gray-500 pl-1 truncate">
            +{overflowCount} more
          </div>
        )}
      </div>

      {/* Todo Count Badge (when no todos shown) */}
      {todos.length > 0 && visibleTodos.length === 0 && (
        <div className="absolute bottom-1 right-1">
          <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 rounded">
            {todos.length}
          </span>
        </div>
      )}
    </button>
  );
});

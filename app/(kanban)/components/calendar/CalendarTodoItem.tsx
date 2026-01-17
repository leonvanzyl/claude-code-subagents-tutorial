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
  low: 'bg-gray-100 border-gray-300',
  medium: 'bg-yellow-50 border-yellow-300',
  high: 'bg-orange-50 border-orange-300',
  urgent: 'bg-red-50 border-red-300',
} as const;

/**
 * Priority indicator colors
 */
const PRIORITY_INDICATOR_COLORS = {
  low: 'text-gray-400',
  medium: 'text-yellow-500',
  high: 'text-orange-500',
  urgent: 'text-red-500',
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
          todo.status === 'completed' && 'opacity-50 line-through'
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
        todo.status === 'completed' && 'opacity-60'
      )}
    >
      <div className="flex items-start gap-2">
        {/* Status Icon */}
        <div className="flex-shrink-0 mt-0.5">
          {todo.status === 'completed' ? (
            <CheckCircle className="h-4 w-4 text-green-500" />
          ) : (
            <Circle className="h-4 w-4 text-gray-400" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p
            className={cn(
              'text-sm font-medium text-gray-900 truncate',
              todo.status === 'completed' && 'line-through text-gray-500'
            )}
          >
            {todo.title}
          </p>

          {/* Meta Info */}
          <div className="flex items-center gap-2 mt-1">
            {/* Time */}
            {timeLabel && (
              <div className="flex items-center gap-1 text-xs text-gray-500">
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

          {/* Category */}
          {todo.category && (
            <div className="flex flex-wrap gap-1 mt-1">
              <span className="inline-flex px-1.5 py-0.5 text-xs rounded bg-gray-100 text-gray-600">
                {todo.category}
              </span>
            </div>
          )}
        </div>
      </div>
    </button>
  );
});

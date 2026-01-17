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
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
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
    <header className="flex-shrink-0 border-b border-gray-200 bg-white">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Left Section: Title and Navigation */}
        <div className="flex items-center gap-4">
          {/* Calendar Icon */}
          <div className="flex items-center gap-2">
            <Calendar className="h-6 w-6 text-blue-600" />
            <h1 className="text-xl font-semibold text-gray-900">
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
                'text-gray-600',
                'hover:bg-gray-100',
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
                'text-gray-600',
                'hover:bg-gray-100',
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
                'bg-gray-100',
                'text-gray-700',
                'hover:bg-gray-200',
                'focus:outline-none focus:ring-2 focus:ring-blue-500'
              )}
              title="Go to today (t)"
            >
              Today
            </button>
          </div>
        </div>

        {/* Right Section: View Mode Toggle */}
        <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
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

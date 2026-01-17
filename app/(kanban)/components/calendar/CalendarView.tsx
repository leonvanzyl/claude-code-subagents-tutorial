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
import { filterTodos } from '@/lib/filter-utils';
import { KeyboardProvider, useKeyboardContext } from '@/context/KeyboardProvider';
import { ShortcutsHelpModal } from '@/components/ui/ShortcutsHelpModal';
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
 * Inner calendar component with keyboard provider context
 */
function CalendarViewInner({ initialView = 'month', initialDate }: CalendarViewProps) {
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

  const {
    isShortcutsHelpOpen,
    setIsShortcutsHelpOpen,
    isKeyboardNavigationActive,
  } = useKeyboardContext();

  // Get todos with filters applied
  const { todos } = useTodos();
  const { filters } = useFilters();

  // Filter todos that have due dates
  const filteredTodos = useMemo(() => {
    const filtered = filterTodos(todos, filters);
    return filtered.filter((todo: Todo) => todo.dueDate);
  }, [todos, filters]);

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

        case '?':
          event.preventDefault();
          setIsShortcutsHelpOpen(true);
          break;

        case 'escape':
          event.preventDefault();
          if (isShortcutsHelpOpen) {
            setIsShortcutsHelpOpen(false);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePrevious, handleNext, handleToday, handleViewModeChange, viewMode, currentDate, isShortcutsHelpOpen, setIsShortcutsHelpOpen]);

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
    <div className={`h-full flex flex-col bg-white ${isKeyboardNavigationActive ? 'keyboard-navigation-active' : ''}`}>
      {/* Skip link for accessibility */}
      <a href="#calendar-content" className="skip-link">
        Skip to calendar content
      </a>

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
      <div id="calendar-content" className="flex-1 overflow-hidden">{renderView()}</div>

      {/* Keyboard Shortcuts Help (optional footer) */}
      <div className="hidden lg:flex items-center justify-center gap-4 py-2 text-xs text-gray-500 border-t border-gray-200">
        <span>
          <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">h/l</kbd>{' '}
          Navigate
        </span>
        <span>
          <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">t</kbd> Today
        </span>
        <span>
          <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">d/w/m</kbd>{' '}
          Views
        </span>
        <span>
          <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">?</kbd>{' '}
          Help
        </span>
      </div>

      {/* Shortcuts Help Modal */}
      <ShortcutsHelpModal
        isOpen={isShortcutsHelpOpen}
        onClose={() => setIsShortcutsHelpOpen(false)}
      />

      {/* Keyboard navigation hint */}
      <div
        className={`
          fixed bottom-4 right-4 px-3 py-2 bg-black/75 text-white rounded-lg text-sm
          transition-opacity duration-200 pointer-events-none
          ${isKeyboardNavigationActive ? 'opacity-100' : 'opacity-0'}
        `}
        aria-hidden="true"
      >
        Press <kbd className="inline-flex items-center justify-center px-2 py-1 mx-1 text-xs font-mono font-bold bg-white/20 rounded">?</kbd> for keyboard shortcuts
      </div>
    </div>
  );
}

/**
 * Main calendar container component wrapped with KeyboardProvider
 * Manages view mode state, navigation, and keyboard shortcuts
 */
export function CalendarView(props: CalendarViewProps) {
  return (
    <KeyboardProvider>
      <CalendarViewInner {...props} />
    </KeyboardProvider>
  );
}

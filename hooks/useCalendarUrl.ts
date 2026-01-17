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

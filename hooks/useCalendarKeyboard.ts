// =============================================================================
// CALENDAR KEYBOARD NAVIGATION HOOK
// =============================================================================

'use client';

import { useEffect, useCallback } from 'react';
import { CalendarViewMode, CalendarKeyboardAction } from '@/types/calendar';

/**
 * Keyboard shortcut configuration
 */
interface CalendarKeyboardConfig {
  /** Handler for navigation actions */
  onNavigate: (direction: 'previous' | 'next' | 'up' | 'down') => void;
  /** Handler for going to today */
  onToday: () => void;
  /** Handler for view mode changes */
  onViewChange: (mode: CalendarViewMode) => void;
  /** Handler for selecting current cell */
  onSelect: () => void;
  /** Whether keyboard shortcuts are enabled */
  enabled?: boolean;
}

/**
 * Map keyboard keys to actions
 */
function keyToAction(key: string): CalendarKeyboardAction | null {
  switch (key.toLowerCase()) {
    case 'h':
    case 'arrowleft':
      return 'previous';
    case 'l':
    case 'arrowright':
      return 'next';
    case 'k':
    case 'arrowup':
      return 'up';
    case 'j':
    case 'arrowdown':
      return 'down';
    case 't':
      return 'today';
    case 'd':
      return 'dayView';
    case 'w':
      return 'weekView';
    case 'm':
      return 'monthView';
    case 'enter':
    case ' ':
      return 'select';
    default:
      return null;
  }
}

/**
 * Hook for calendar keyboard navigation
 *
 * Shortcuts:
 * - h / ArrowLeft: Previous (day/week/month depending on view)
 * - l / ArrowRight: Next
 * - k / ArrowUp: Up in grid
 * - j / ArrowDown: Down in grid
 * - t: Go to today
 * - d: Switch to day view
 * - w: Switch to week view
 * - m: Switch to month view
 * - Enter / Space: Select current cell
 */
export function useCalendarKeyboard({
  onNavigate,
  onToday,
  onViewChange,
  onSelect,
  enabled = true,
}: CalendarKeyboardConfig) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Ignore if typing in an input or textarea
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      const action = keyToAction(event.key);
      if (!action) return;

      // Prevent default browser behavior
      event.preventDefault();

      switch (action) {
        case 'previous':
          onNavigate('previous');
          break;
        case 'next':
          onNavigate('next');
          break;
        case 'up':
          onNavigate('up');
          break;
        case 'down':
          onNavigate('down');
          break;
        case 'today':
          onToday();
          break;
        case 'dayView':
          onViewChange('day');
          break;
        case 'weekView':
          onViewChange('week');
          break;
        case 'monthView':
          onViewChange('month');
          break;
        case 'select':
          onSelect();
          break;
      }
    },
    [enabled, onNavigate, onToday, onViewChange, onSelect]
  );

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, handleKeyDown]);
}

/**
 * Get keyboard shortcut help text
 */
export function getKeyboardShortcuts(): Array<{ keys: string[]; description: string }> {
  return [
    { keys: ['h', '\u2190'], description: 'Previous period' },
    { keys: ['l', '\u2192'], description: 'Next period' },
    { keys: ['k', '\u2191'], description: 'Move up' },
    { keys: ['j', '\u2193'], description: 'Move down' },
    { keys: ['t'], description: 'Go to today' },
    { keys: ['d'], description: 'Day view' },
    { keys: ['w'], description: 'Week view' },
    { keys: ['m'], description: 'Month view' },
    { keys: ['Enter', 'Space'], description: 'Select date' },
  ];
}

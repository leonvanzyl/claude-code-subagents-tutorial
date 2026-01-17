// types/keyboard.ts

import type { TodoStatus } from './todo';

/**
 * Keyboard navigation state
 */
export interface KeyboardNavState {
  focusedColumnIndex: number; // 0, 1, or 2
  focusedCardIndex: number; // -1 means column header
  isNavigating: boolean; // True when using keyboard nav
}

/**
 * Keyboard shortcut definition
 */
export interface KeyboardShortcut {
  key: string;
  description: string;
  category: 'navigation' | 'actions' | 'views' | 'filters';
}

/**
 * Focus target for navigation
 */
export interface FocusTarget {
  columnId: TodoStatus;
  cardIndex: number;
}

# Keyboard Navigation Implementation Specification

## Overview

This specification details the implementation of comprehensive keyboard navigation for the Kanban to-do app. The system uses simple single-key shortcuts (no modifier combinations) for efficient navigation and actions.

---

## 1. useKanbanKeyboard.ts Hook

```typescript
// hooks/useKanbanKeyboard.ts
import { useCallback, useEffect, useRef } from 'react';
import { useKeyboardContext } from '../context/KeyboardProvider';
import { useTodoContext } from '../context/TodoContext';
import { KanbanColumn, Todo } from '../types';

interface UseKanbanKeyboardOptions {
  onEditCard?: (todoId: string) => void;
  onNewTodo?: () => void;
  onDeleteCard?: (todoId: string) => void;
  onMoveCard?: (todoId: string, column: KanbanColumn) => void;
  onShowHelp?: () => void;
  onCloseModal?: () => void;
  onViewChange?: (view: 'day' | 'week' | 'month') => void;
  onGoToToday?: () => void;
  onToggleOverdueFilter?: () => void;
  onClearFilters?: () => void;
}

interface FocusPosition {
  columnIndex: number;
  cardIndex: number;
}

const COLUMNS: KanbanColumn[] = ['todo', 'in-progress', 'completed'];

export function useKanbanKeyboard(options: UseKanbanKeyboardOptions = {}) {
  const {
    onEditCard,
    onNewTodo,
    onDeleteCard,
    onMoveCard,
    onShowHelp,
    onCloseModal,
    onViewChange,
    onGoToToday,
    onToggleOverdueFilter,
    onClearFilters,
  } = options;

  const {
    focusedCardId,
    setFocusedCardId,
    focusPosition,
    setFocusPosition,
    isModalOpen,
    setIsModalOpen,
    announce,
  } = useKeyboardContext();

  const { todos, getTodosByColumn } = useTodoContext();

  // Ref to track if keyboard navigation is active
  const isNavigationActiveRef = useRef(false);

  /**
   * Check if the event target is an input element
   * Returns true if keypresses should be ignored
   */
  const shouldIgnoreKeypress = useCallback((event: KeyboardEvent): boolean => {
    const target = event.target as HTMLElement;
    const tagName = target.tagName.toLowerCase();

    // Ignore keypresses in form elements
    if (
      tagName === 'input' ||
      tagName === 'textarea' ||
      tagName === 'select' ||
      target.isContentEditable
    ) {
      // Exception: Escape should always work to close modals
      if (event.key === 'Escape') {
        return false;
      }
      return true;
    }

    return false;
  }, []);

  /**
   * Get cards organized by column
   */
  const getColumnCards = useCallback(() => {
    return COLUMNS.map(column => getTodosByColumn(column));
  }, [getTodosByColumn]);

  /**
   * Navigate to previous column (left)
   */
  const navigatePreviousColumn = useCallback(() => {
    const columnCards = getColumnCards();

    setFocusPosition(prev => {
      const newColumnIndex = Math.max(0, prev.columnIndex - 1);
      const newColumnLength = columnCards[newColumnIndex].length;
      const newCardIndex = Math.min(prev.cardIndex, Math.max(0, newColumnLength - 1));

      // Update focused card ID
      if (newColumnLength > 0) {
        const newCard = columnCards[newColumnIndex][newCardIndex];
        setFocusedCardId(newCard.id);
        announce(`Moved to ${COLUMNS[newColumnIndex]} column, ${newCard.title}`);
      } else {
        setFocusedCardId(null);
        announce(`Moved to ${COLUMNS[newColumnIndex]} column, empty`);
      }

      return { columnIndex: newColumnIndex, cardIndex: newCardIndex };
    });
  }, [getColumnCards, setFocusPosition, setFocusedCardId, announce]);

  /**
   * Navigate to next column (right)
   */
  const navigateNextColumn = useCallback(() => {
    const columnCards = getColumnCards();

    setFocusPosition(prev => {
      const newColumnIndex = Math.min(COLUMNS.length - 1, prev.columnIndex + 1);
      const newColumnLength = columnCards[newColumnIndex].length;
      const newCardIndex = Math.min(prev.cardIndex, Math.max(0, newColumnLength - 1));

      // Update focused card ID
      if (newColumnLength > 0) {
        const newCard = columnCards[newColumnIndex][newCardIndex];
        setFocusedCardId(newCard.id);
        announce(`Moved to ${COLUMNS[newColumnIndex]} column, ${newCard.title}`);
      } else {
        setFocusedCardId(null);
        announce(`Moved to ${COLUMNS[newColumnIndex]} column, empty`);
      }

      return { columnIndex: newColumnIndex, cardIndex: newCardIndex };
    });
  }, [getColumnCards, setFocusPosition, setFocusedCardId, announce]);

  /**
   * Navigate to previous card (up)
   */
  const navigatePreviousCard = useCallback(() => {
    const columnCards = getColumnCards();

    setFocusPosition(prev => {
      const currentColumn = columnCards[prev.columnIndex];
      if (currentColumn.length === 0) return prev;

      const newCardIndex = Math.max(0, prev.cardIndex - 1);
      const newCard = currentColumn[newCardIndex];

      setFocusedCardId(newCard.id);
      announce(`${newCard.title}, ${newCardIndex + 1} of ${currentColumn.length}`);

      return { ...prev, cardIndex: newCardIndex };
    });
  }, [getColumnCards, setFocusPosition, setFocusedCardId, announce]);

  /**
   * Navigate to next card (down)
   */
  const navigateNextCard = useCallback(() => {
    const columnCards = getColumnCards();

    setFocusPosition(prev => {
      const currentColumn = columnCards[prev.columnIndex];
      if (currentColumn.length === 0) return prev;

      const newCardIndex = Math.min(currentColumn.length - 1, prev.cardIndex + 1);
      const newCard = currentColumn[newCardIndex];

      setFocusedCardId(newCard.id);
      announce(`${newCard.title}, ${newCardIndex + 1} of ${currentColumn.length}`);

      return { ...prev, cardIndex: newCardIndex };
    });
  }, [getColumnCards, setFocusPosition, setFocusedCardId, announce]);

  /**
   * Move focused card to specific column
   */
  const moveCardToColumn = useCallback((columnNumber: 1 | 2 | 3) => {
    if (!focusedCardId) {
      announce('No card selected');
      return;
    }

    const columnMap: Record<number, KanbanColumn> = {
      1: 'todo',
      2: 'in-progress',
      3: 'completed',
    };

    const targetColumn = columnMap[columnNumber];
    const columnNames: Record<KanbanColumn, string> = {
      'todo': 'To Do',
      'in-progress': 'In Progress',
      'completed': 'Completed',
    };

    onMoveCard?.(focusedCardId, targetColumn);
    announce(`Moved card to ${columnNames[targetColumn]}`);
  }, [focusedCardId, onMoveCard, announce]);

  /**
   * Handle edit action on focused card
   */
  const handleEditCard = useCallback(() => {
    if (!focusedCardId) {
      announce('No card selected to edit');
      return;
    }

    onEditCard?.(focusedCardId);
    announce('Editing card');
  }, [focusedCardId, onEditCard, announce]);

  /**
   * Handle delete action on focused card
   */
  const handleDeleteCard = useCallback(() => {
    if (!focusedCardId) {
      announce('No card selected to delete');
      return;
    }

    onDeleteCard?.(focusedCardId);
    announce('Card deleted');

    // Move focus to next available card
    const columnCards = getColumnCards();
    const currentColumn = columnCards[focusPosition.columnIndex];

    if (currentColumn.length > 1) {
      const nextIndex = Math.min(focusPosition.cardIndex, currentColumn.length - 2);
      const nextCard = currentColumn.filter(c => c.id !== focusedCardId)[nextIndex];
      if (nextCard) {
        setFocusedCardId(nextCard.id);
      }
    } else {
      setFocusedCardId(null);
    }
  }, [
    focusedCardId,
    focusPosition,
    onDeleteCard,
    getColumnCards,
    setFocusedCardId,
    announce,
  ]);

  /**
   * Handle new todo action
   */
  const handleNewTodo = useCallback(() => {
    onNewTodo?.();
    announce('Creating new todo');
  }, [onNewTodo, announce]);

  /**
   * Handle modal close / cancel
   */
  const handleEscape = useCallback(() => {
    if (isModalOpen) {
      setIsModalOpen(false);
      onCloseModal?.();
      announce('Modal closed');
    }
  }, [isModalOpen, setIsModalOpen, onCloseModal, announce]);

  /**
   * Handle showing shortcuts help
   */
  const handleShowHelp = useCallback(() => {
    setIsModalOpen(true);
    onShowHelp?.();
    announce('Keyboard shortcuts help opened');
  }, [setIsModalOpen, onShowHelp, announce]);

  /**
   * Handle calendar view changes
   */
  const handleViewChange = useCallback((view: 'day' | 'week' | 'month') => {
    onViewChange?.(view);
    const viewNames = { day: 'Day', week: 'Week', month: 'Month' };
    announce(`Switched to ${viewNames[view]} view`);
  }, [onViewChange, announce]);

  /**
   * Handle go to today action
   */
  const handleGoToToday = useCallback(() => {
    onGoToToday?.();
    announce('Navigated to today');
  }, [onGoToToday, announce]);

  /**
   * Handle toggle overdue filter
   */
  const handleToggleOverdueFilter = useCallback(() => {
    onToggleOverdueFilter?.();
    announce('Toggled overdue filter');
  }, [onToggleOverdueFilter, announce]);

  /**
   * Handle clear filters
   */
  const handleClearFilters = useCallback(() => {
    onClearFilters?.();
    announce('Filters cleared');
  }, [onClearFilters, announce]);

  /**
   * Main keyboard event handler
   */
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Check if we should ignore this keypress
    if (shouldIgnoreKeypress(event)) {
      return;
    }

    const key = event.key.toLowerCase();

    // Handle key mappings
    switch (key) {
      // Navigation - Previous column
      case 'h':
      case 'arrowleft':
        event.preventDefault();
        navigatePreviousColumn();
        break;

      // Navigation - Next column
      case 'l':
      case 'arrowright':
        event.preventDefault();
        navigateNextColumn();
        break;

      // Navigation - Previous card
      case 'k':
      case 'arrowup':
        event.preventDefault();
        navigatePreviousCard();
        break;

      // Navigation - Next card
      case 'j':
      case 'arrowdown':
        event.preventDefault();
        navigateNextCard();
        break;

      // Edit focused card
      case 'enter':
        event.preventDefault();
        handleEditCard();
        break;

      // New todo
      case 'n':
        event.preventDefault();
        handleNewTodo();
        break;

      // Delete focused card
      case 'delete':
      case 'backspace':
        event.preventDefault();
        handleDeleteCard();
        break;

      // Move to To Do column
      case '1':
        event.preventDefault();
        moveCardToColumn(1);
        break;

      // Move to In Progress column
      case '2':
        event.preventDefault();
        moveCardToColumn(2);
        break;

      // Move to Completed column
      case '3':
        event.preventDefault();
        moveCardToColumn(3);
        break;

      // Day view
      case 'd':
        event.preventDefault();
        handleViewChange('day');
        break;

      // Week view
      case 'w':
        event.preventDefault();
        handleViewChange('week');
        break;

      // Month view
      case 'm':
        event.preventDefault();
        handleViewChange('month');
        break;

      // Go to today
      case 't':
        event.preventDefault();
        handleGoToToday();
        break;

      // Toggle overdue filter
      case 'o':
        event.preventDefault();
        handleToggleOverdueFilter();
        break;

      // Clear filters
      case 'c':
        event.preventDefault();
        handleClearFilters();
        break;

      // Show shortcuts help
      case '?':
        event.preventDefault();
        handleShowHelp();
        break;

      // Close modal / Cancel
      case 'escape':
        event.preventDefault();
        handleEscape();
        break;

      default:
        // Unknown key, do nothing
        break;
    }
  }, [
    shouldIgnoreKeypress,
    navigatePreviousColumn,
    navigateNextColumn,
    navigatePreviousCard,
    navigateNextCard,
    handleEditCard,
    handleNewTodo,
    handleDeleteCard,
    moveCardToColumn,
    handleViewChange,
    handleGoToToday,
    handleToggleOverdueFilter,
    handleClearFilters,
    handleShowHelp,
    handleEscape,
  ]);

  /**
   * Set up global keyboard listener
   */
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  /**
   * Initialize focus on first card when component mounts
   */
  useEffect(() => {
    if (!isNavigationActiveRef.current) {
      const columnCards = getColumnCards();
      for (let i = 0; i < columnCards.length; i++) {
        if (columnCards[i].length > 0) {
          setFocusPosition({ columnIndex: i, cardIndex: 0 });
          setFocusedCardId(columnCards[i][0].id);
          isNavigationActiveRef.current = true;
          break;
        }
      }
    }
  }, [getColumnCards, setFocusPosition, setFocusedCardId]);

  return {
    focusedCardId,
    focusPosition,
    setFocusedCardId,
    setFocusPosition,
    navigatePreviousColumn,
    navigateNextColumn,
    navigatePreviousCard,
    navigateNextCard,
  };
}

export default useKanbanKeyboard;
```

---

## 2. KeyboardProvider.tsx - Context Provider

```typescript
// context/KeyboardProvider.tsx
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
  ReactNode,
} from 'react';

interface FocusPosition {
  columnIndex: number;
  cardIndex: number;
}

interface KeyboardContextValue {
  // Focus state
  focusedCardId: string | null;
  setFocusedCardId: (id: string | null) => void;
  focusPosition: FocusPosition;
  setFocusPosition: React.Dispatch<React.SetStateAction<FocusPosition>>;

  // Modal state
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;

  // Shortcuts help modal
  isShortcutsHelpOpen: boolean;
  setIsShortcutsHelpOpen: (open: boolean) => void;

  // Screen reader announcements
  announce: (message: string, priority?: 'polite' | 'assertive') => void;

  // Focus management
  isKeyboardNavigationActive: boolean;
  setIsKeyboardNavigationActive: (active: boolean) => void;
}

const KeyboardContext = createContext<KeyboardContextValue | undefined>(undefined);

interface KeyboardProviderProps {
  children: ReactNode;
}

export function KeyboardProvider({ children }: KeyboardProviderProps) {
  // Focus state
  const [focusedCardId, setFocusedCardId] = useState<string | null>(null);
  const [focusPosition, setFocusPosition] = useState<FocusPosition>({
    columnIndex: 0,
    cardIndex: 0,
  });

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isShortcutsHelpOpen, setIsShortcutsHelpOpen] = useState(false);

  // Keyboard navigation active state
  const [isKeyboardNavigationActive, setIsKeyboardNavigationActive] = useState(false);

  // Ref for the live region element
  const liveRegionRef = useRef<HTMLDivElement | null>(null);

  /**
   * Announce message to screen readers
   */
  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    if (liveRegionRef.current) {
      // Clear previous announcement
      liveRegionRef.current.textContent = '';

      // Set aria-live attribute based on priority
      liveRegionRef.current.setAttribute('aria-live', priority);

      // Small delay to ensure screen readers pick up the change
      requestAnimationFrame(() => {
        if (liveRegionRef.current) {
          liveRegionRef.current.textContent = message;
        }
      });
    }
  }, []);

  /**
   * Detect when user starts using keyboard navigation
   */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Detect navigation keys to activate keyboard navigation mode
      const navigationKeys = [
        'tab', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright',
        'h', 'j', 'k', 'l', 'enter', 'escape',
      ];

      if (navigationKeys.includes(event.key.toLowerCase())) {
        setIsKeyboardNavigationActive(true);
      }
    };

    const handleMouseDown = () => {
      // Deactivate keyboard navigation mode on mouse click
      setIsKeyboardNavigationActive(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  const value: KeyboardContextValue = {
    focusedCardId,
    setFocusedCardId,
    focusPosition,
    setFocusPosition,
    isModalOpen,
    setIsModalOpen,
    isShortcutsHelpOpen,
    setIsShortcutsHelpOpen,
    announce,
    isKeyboardNavigationActive,
    setIsKeyboardNavigationActive,
  };

  return (
    <KeyboardContext.Provider value={value}>
      {children}

      {/* Hidden live region for screen reader announcements */}
      <div
        ref={liveRegionRef}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
      />
    </KeyboardContext.Provider>
  );
}

/**
 * Hook to access keyboard context
 */
export function useKeyboardContext(): KeyboardContextValue {
  const context = useContext(KeyboardContext);

  if (context === undefined) {
    throw new Error('useKeyboardContext must be used within a KeyboardProvider');
  }

  return context;
}

export default KeyboardProvider;
```

---

## 3. ShortcutsHelpModal.tsx

```typescript
// components/ShortcutsHelpModal.tsx
import React, { useEffect, useRef, useCallback } from 'react';
import { useKeyboardContext } from '../context/KeyboardProvider';

interface ShortcutItem {
  key: string;
  description: string;
}

interface ShortcutGroup {
  title: string;
  shortcuts: ShortcutItem[];
}

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    title: 'Navigation',
    shortcuts: [
      { key: 'h / ←', description: 'Previous column' },
      { key: 'l / →', description: 'Next column' },
      { key: 'k / ↑', description: 'Previous card' },
      { key: 'j / ↓', description: 'Next card' },
    ],
  },
  {
    title: 'Card Actions',
    shortcuts: [
      { key: 'Enter', description: 'Edit focused card' },
      { key: 'n', description: 'New todo' },
      { key: 'Delete / Backspace', description: 'Delete focused card' },
    ],
  },
  {
    title: 'Move Card',
    shortcuts: [
      { key: '1', description: 'Move to To Do' },
      { key: '2', description: 'Move to In Progress' },
      { key: '3', description: 'Move to Completed' },
    ],
  },
  {
    title: 'Calendar Views',
    shortcuts: [
      { key: 'd', description: 'Day view' },
      { key: 'w', description: 'Week view' },
      { key: 'm', description: 'Month view' },
      { key: 't', description: 'Go to today' },
    ],
  },
  {
    title: 'Filters',
    shortcuts: [
      { key: 'o', description: 'Toggle overdue filter' },
      { key: 'c', description: 'Clear filters' },
    ],
  },
  {
    title: 'General',
    shortcuts: [
      { key: '?', description: 'Show this help' },
      { key: 'Escape', description: 'Close modal / Cancel' },
    ],
  },
];

interface ShortcutsHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShortcutsHelpModal({ isOpen, onClose }: ShortcutsHelpModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const { announce } = useKeyboardContext();

  // Store previously focused element to restore focus on close
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  /**
   * Get all focusable elements within the modal
   */
  const getFocusableElements = useCallback((): HTMLElement[] => {
    if (!modalRef.current) return [];

    const focusableSelectors = [
      'button',
      '[href]',
      'input',
      'select',
      'textarea',
      '[tabindex]:not([tabindex="-1"])',
    ].join(', ');

    return Array.from(
      modalRef.current.querySelectorAll<HTMLElement>(focusableSelectors)
    ).filter(el => !el.hasAttribute('disabled'));
  }, []);

  /**
   * Handle focus trap within the modal
   */
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key === 'Tab') {
      const focusableElements = getFocusableElements();

      if (focusableElements.length === 0) {
        event.preventDefault();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;

      // Shift+Tab on first element -> go to last
      if (event.shiftKey && activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
        return;
      }

      // Tab on last element -> go to first
      if (!event.shiftKey && activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
        return;
      }
    }
  }, [getFocusableElements, onClose]);

  /**
   * Set up focus management when modal opens/closes
   */
  useEffect(() => {
    if (isOpen) {
      // Store current focus
      previouslyFocusedRef.current = document.activeElement as HTMLElement;

      // Focus the close button
      requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });

      // Add keyboard listener for focus trap
      document.addEventListener('keydown', handleKeyDown);

      // Announce modal opened
      announce('Keyboard shortcuts help dialog opened. Press Escape to close.');
    } else {
      // Remove keyboard listener
      document.removeEventListener('keydown', handleKeyDown);

      // Restore previous focus
      if (previouslyFocusedRef.current) {
        previouslyFocusedRef.current.focus();
      }
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleKeyDown, announce]);

  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className="shortcuts-modal-backdrop"
        onClick={onClose}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          zIndex: 1000,
        }}
      />

      {/* Modal container */}
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-help-title"
        className="shortcuts-modal"
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          zIndex: 1001,
          maxWidth: '600px',
          width: '90%',
          maxHeight: '80vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div
          className="shortcuts-modal-header"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 24px',
            borderBottom: '1px solid #e5e7eb',
          }}
        >
          <h2
            id="shortcuts-help-title"
            style={{
              margin: 0,
              fontSize: '20px',
              fontWeight: 600,
              color: '#111827',
            }}
          >
            Keyboard Shortcuts
          </h2>

          <button
            ref={closeButtonRef}
            onClick={onClose}
            aria-label="Close shortcuts help"
            className="shortcuts-modal-close"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              cursor: 'pointer',
              color: '#6b7280',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f3f4f6';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 5L5 15M5 5l10 10" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div
          className="shortcuts-modal-content"
          style={{
            padding: '24px',
            overflowY: 'auto',
            flex: 1,
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '24px',
            }}
          >
            {SHORTCUT_GROUPS.map((group) => (
              <div key={group.title} className="shortcut-group">
                <h3
                  style={{
                    margin: '0 0 12px 0',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#6b7280',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  {group.title}
                </h3>

                <ul
                  style={{
                    listStyle: 'none',
                    margin: 0,
                    padding: 0,
                  }}
                >
                  {group.shortcuts.map((shortcut) => (
                    <li
                      key={shortcut.key}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 0',
                        borderBottom: '1px solid #f3f4f6',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '14px',
                          color: '#374151',
                        }}
                      >
                        {shortcut.description}
                      </span>

                      <kbd
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          minWidth: '28px',
                          height: '28px',
                          padding: '0 8px',
                          fontSize: '12px',
                          fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
                          fontWeight: 500,
                          color: '#374151',
                          backgroundColor: '#f9fafb',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
                        }}
                      >
                        {shortcut.key}
                      </kbd>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div
          className="shortcuts-modal-footer"
          style={{
            padding: '16px 24px',
            borderTop: '1px solid #e5e7eb',
            backgroundColor: '#f9fafb',
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: '13px',
              color: '#6b7280',
              textAlign: 'center',
            }}
          >
            Press <kbd style={{
              padding: '2px 6px',
              fontSize: '11px',
              fontFamily: 'ui-monospace, SFMono-Regular, monospace',
              backgroundColor: '#e5e7eb',
              borderRadius: '4px',
            }}>?</kbd> anytime to show this help
          </p>
        </div>
      </div>
    </>
  );
}

export default ShortcutsHelpModal;
```

---

## 4. Focus Indicator Styles

```css
/* styles/keyboard-focus.css */

/**
 * Keyboard Focus Indicator Styles
 * Yellow outline for visual focus indicators during keyboard navigation
 */

/* Base focus styles - hidden by default */
.kanban-card {
  outline: none;
  outline-offset: 2px;
  transition: outline-color 0.15s ease, box-shadow 0.15s ease;
}

/* Yellow focus indicator when keyboard navigation is active */
.keyboard-navigation-active .kanban-card:focus,
.keyboard-navigation-active .kanban-card.keyboard-focused {
  outline: 3px solid #fbbf24; /* Yellow-400 */
  outline-offset: 2px;
  box-shadow: 0 0 0 6px rgba(251, 191, 36, 0.25);
}

/* Focused card styles */
.kanban-card.keyboard-focused {
  outline: 3px solid #fbbf24;
  outline-offset: 2px;
  box-shadow: 0 0 0 6px rgba(251, 191, 36, 0.25);
  position: relative;
  z-index: 10;
}

/* Column focus indicator */
.keyboard-navigation-active .kanban-column:focus-within {
  background-color: rgba(251, 191, 36, 0.05);
}

/* Focus visible polyfill for browsers that support it */
.kanban-card:focus-visible {
  outline: 3px solid #fbbf24;
  outline-offset: 2px;
}

/* Hide focus ring on mouse interaction */
.kanban-card:focus:not(:focus-visible) {
  outline: none;
  box-shadow: none;
}

/* Modal focus styles */
.shortcuts-modal *:focus {
  outline: 2px solid #fbbf24;
  outline-offset: 2px;
}

.shortcuts-modal-close:focus {
  outline: 2px solid #fbbf24;
  outline-offset: 2px;
  border-radius: 8px;
}

/* Button focus styles within modal */
.shortcuts-modal button:focus-visible {
  outline: 2px solid #fbbf24;
  outline-offset: 2px;
}

/* Skip to main content link (accessibility) */
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  background: #fbbf24;
  color: #000;
  padding: 8px 16px;
  text-decoration: none;
  font-weight: 600;
  z-index: 9999;
  transition: top 0.2s ease;
}

.skip-link:focus {
  top: 0;
}

/* High contrast mode support */
@media (prefers-contrast: high) {
  .kanban-card.keyboard-focused {
    outline: 4px solid #000;
    outline-offset: 4px;
    box-shadow: 0 0 0 8px #fbbf24;
  }
}

/* Reduced motion support */
@media (prefers-reduced-motion: reduce) {
  .kanban-card {
    transition: none;
  }
}
```

---

## 5. Integration Example - KanbanBoard.tsx

```typescript
// components/KanbanBoard.tsx
import React, { useCallback, useState } from 'react';
import { KeyboardProvider, useKeyboardContext } from '../context/KeyboardProvider';
import { useKanbanKeyboard } from '../hooks/useKanbanKeyboard';
import { ShortcutsHelpModal } from './ShortcutsHelpModal';
import { KanbanColumn } from './KanbanColumn';
import { EditCardModal } from './EditCardModal';
import { NewTodoModal } from './NewTodoModal';
import { Todo, KanbanColumn as KanbanColumnType } from '../types';

interface KanbanBoardInnerProps {
  todos: Todo[];
  onUpdateTodo: (todo: Todo) => void;
  onDeleteTodo: (id: string) => void;
  onCreateTodo: (todo: Omit<Todo, 'id'>) => void;
  onMoveTodo: (id: string, column: KanbanColumnType) => void;
}

function KanbanBoardInner({
  todos,
  onUpdateTodo,
  onDeleteTodo,
  onCreateTodo,
  onMoveTodo,
}: KanbanBoardInnerProps) {
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  const [isNewTodoModalOpen, setIsNewTodoModalOpen] = useState(false);
  const [calendarView, setCalendarView] = useState<'day' | 'week' | 'month'>('week');
  const [showOverdueOnly, setShowOverdueOnly] = useState(false);

  const {
    focusedCardId,
    isShortcutsHelpOpen,
    setIsShortcutsHelpOpen,
    isKeyboardNavigationActive,
  } = useKeyboardContext();

  // Initialize keyboard navigation
  const { focusPosition } = useKanbanKeyboard({
    onEditCard: (todoId) => setEditingTodoId(todoId),
    onNewTodo: () => setIsNewTodoModalOpen(true),
    onDeleteCard: (todoId) => onDeleteTodo(todoId),
    onMoveCard: (todoId, column) => onMoveTodo(todoId, column),
    onShowHelp: () => setIsShortcutsHelpOpen(true),
    onCloseModal: () => {
      setEditingTodoId(null);
      setIsNewTodoModalOpen(false);
      setIsShortcutsHelpOpen(false);
    },
    onViewChange: (view) => setCalendarView(view),
    onGoToToday: () => {
      // Navigate calendar to today
      console.log('Navigate to today');
    },
    onToggleOverdueFilter: () => setShowOverdueOnly((prev) => !prev),
    onClearFilters: () => setShowOverdueOnly(false),
  });

  const editingTodo = editingTodoId
    ? todos.find((t) => t.id === editingTodoId)
    : null;

  return (
    <div
      className={`kanban-board ${isKeyboardNavigationActive ? 'keyboard-navigation-active' : ''}`}
      role="application"
      aria-label="Kanban board"
    >
      {/* Skip link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div id="main-content" className="kanban-columns">
        <KanbanColumn
          title="To Do"
          columnId="todo"
          todos={todos.filter((t) => t.status === 'todo')}
          focusedCardId={focusedCardId}
          isColumnFocused={focusPosition.columnIndex === 0}
        />
        <KanbanColumn
          title="In Progress"
          columnId="in-progress"
          todos={todos.filter((t) => t.status === 'in-progress')}
          focusedCardId={focusedCardId}
          isColumnFocused={focusPosition.columnIndex === 1}
        />
        <KanbanColumn
          title="Completed"
          columnId="completed"
          todos={todos.filter((t) => t.status === 'completed')}
          focusedCardId={focusedCardId}
          isColumnFocused={focusPosition.columnIndex === 2}
        />
      </div>

      {/* Edit Card Modal */}
      {editingTodo && (
        <EditCardModal
          todo={editingTodo}
          isOpen={!!editingTodoId}
          onClose={() => setEditingTodoId(null)}
          onSave={onUpdateTodo}
        />
      )}

      {/* New Todo Modal */}
      <NewTodoModal
        isOpen={isNewTodoModalOpen}
        onClose={() => setIsNewTodoModalOpen(false)}
        onCreate={onCreateTodo}
      />

      {/* Shortcuts Help Modal */}
      <ShortcutsHelpModal
        isOpen={isShortcutsHelpOpen}
        onClose={() => setIsShortcutsHelpOpen(false)}
      />

      {/* Keyboard navigation hint */}
      <div
        className="keyboard-hint"
        aria-hidden="true"
        style={{
          position: 'fixed',
          bottom: '16px',
          right: '16px',
          padding: '8px 12px',
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          color: '#fff',
          borderRadius: '8px',
          fontSize: '13px',
          opacity: isKeyboardNavigationActive ? 1 : 0,
          transition: 'opacity 0.2s ease',
          pointerEvents: 'none',
        }}
      >
        Press <kbd style={{ padding: '2px 6px', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '4px' }}>?</kbd> for keyboard shortcuts
      </div>
    </div>
  );
}

/**
 * Main KanbanBoard component wrapped with KeyboardProvider
 */
export function KanbanBoard(props: KanbanBoardInnerProps) {
  return (
    <KeyboardProvider>
      <KanbanBoardInner {...props} />
    </KeyboardProvider>
  );
}

export default KanbanBoard;
```

---

## 6. KanbanCard Component with Focus Support

```typescript
// components/KanbanCard.tsx
import React, { useRef, useEffect } from 'react';
import { useKeyboardContext } from '../context/KeyboardProvider';
import { Todo } from '../types';

interface KanbanCardProps {
  todo: Todo;
  isFocused: boolean;
  onEdit?: () => void;
  onClick?: () => void;
}

export function KanbanCard({ todo, isFocused, onEdit, onClick }: KanbanCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { isKeyboardNavigationActive } = useKeyboardContext();

  // Auto-scroll focused card into view
  useEffect(() => {
    if (isFocused && cardRef.current && isKeyboardNavigationActive) {
      cardRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });

      // Also set DOM focus for screen readers
      cardRef.current.focus();
    }
  }, [isFocused, isKeyboardNavigationActive]);

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={isFocused ? 0 : -1}
      aria-label={`${todo.title}. ${todo.description || 'No description'}. ${todo.dueDate ? `Due ${todo.dueDate}` : 'No due date'}`}
      aria-pressed={false}
      className={`kanban-card ${isFocused ? 'keyboard-focused' : ''}`}
      onClick={onClick}
      onDoubleClick={onEdit}
      style={{
        padding: '16px',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        marginBottom: '8px',
        cursor: 'pointer',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        outline: isFocused ? '3px solid #fbbf24' : 'none',
        outlineOffset: '2px',
        boxShadow: isFocused
          ? '0 0 0 6px rgba(251, 191, 36, 0.25), 0 4px 6px rgba(0, 0, 0, 0.1)'
          : '0 1px 3px rgba(0, 0, 0, 0.1)',
      }}
    >
      <h4
        style={{
          margin: '0 0 8px 0',
          fontSize: '15px',
          fontWeight: 600,
          color: '#111827',
        }}
      >
        {todo.title}
      </h4>

      {todo.description && (
        <p
          style={{
            margin: '0 0 8px 0',
            fontSize: '13px',
            color: '#6b7280',
            lineHeight: 1.4,
          }}
        >
          {todo.description}
        </p>
      )}

      {todo.dueDate && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            fontSize: '12px',
            color: '#9ca3af',
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            style={{ marginRight: '4px' }}
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          {todo.dueDate}
        </div>
      )}
    </div>
  );
}

export default KanbanCard;
```

---

## 7. useFocusTrap Hook

```typescript
// hooks/useFocusTrap.ts
import { useEffect, useRef, useCallback } from 'react';

interface UseFocusTrapOptions {
  isActive: boolean;
  onEscape?: () => void;
  initialFocusRef?: React.RefObject<HTMLElement>;
  returnFocusOnDeactivate?: boolean;
}

export function useFocusTrap({
  isActive,
  onEscape,
  initialFocusRef,
  returnFocusOnDeactivate = true,
}: UseFocusTrapOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  /**
   * Get all focusable elements within the container
   */
  const getFocusableElements = useCallback((): HTMLElement[] => {
    if (!containerRef.current) return [];

    const focusableSelectors = [
      'button:not([disabled])',
      'a[href]',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"]):not([disabled])',
    ].join(', ');

    return Array.from(
      containerRef.current.querySelectorAll<HTMLElement>(focusableSelectors)
    );
  }, []);

  /**
   * Handle Tab key for focus trapping
   */
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!isActive) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        onEscape?.();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusableElements = getFocusableElements();
      if (focusableElements.length === 0) {
        event.preventDefault();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;

      // Handle Shift+Tab on first element
      if (event.shiftKey && activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
        return;
      }

      // Handle Tab on last element
      if (!event.shiftKey && activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
        return;
      }

      // Check if focus is outside the trap
      if (!containerRef.current?.contains(activeElement)) {
        event.preventDefault();
        firstElement.focus();
      }
    },
    [isActive, getFocusableElements, onEscape]
  );

  /**
   * Activate focus trap
   */
  useEffect(() => {
    if (isActive) {
      // Store current focus
      previouslyFocusedRef.current = document.activeElement as HTMLElement;

      // Set initial focus
      requestAnimationFrame(() => {
        if (initialFocusRef?.current) {
          initialFocusRef.current.focus();
        } else {
          const focusableElements = getFocusableElements();
          if (focusableElements.length > 0) {
            focusableElements[0].focus();
          }
        }
      });

      // Add event listener
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);

      // Return focus on deactivate
      if (returnFocusOnDeactivate && previouslyFocusedRef.current) {
        previouslyFocusedRef.current.focus();
      }
    };
  }, [isActive, initialFocusRef, getFocusableElements, handleKeyDown, returnFocusOnDeactivate]);

  return {
    containerRef,
    getFocusableElements,
  };
}

export default useFocusTrap;
```

---

## 8. Screen Reader Utilities

```typescript
// utils/screenReader.ts

/**
 * Create a live region for screen reader announcements
 */
export function createLiveRegion(): HTMLDivElement {
  const existingRegion = document.getElementById('sr-live-region');
  if (existingRegion) {
    return existingRegion as HTMLDivElement;
  }

  const liveRegion = document.createElement('div');
  liveRegion.id = 'sr-live-region';
  liveRegion.setAttribute('role', 'status');
  liveRegion.setAttribute('aria-live', 'polite');
  liveRegion.setAttribute('aria-atomic', 'true');

  // Visually hidden but accessible to screen readers
  Object.assign(liveRegion.style, {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: '0',
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    border: '0',
  });

  document.body.appendChild(liveRegion);
  return liveRegion;
}

/**
 * Announce a message to screen readers
 */
export function announceToScreenReader(
  message: string,
  priority: 'polite' | 'assertive' = 'polite'
): void {
  const liveRegion = createLiveRegion();

  // Update aria-live attribute
  liveRegion.setAttribute('aria-live', priority);

  // Clear previous content
  liveRegion.textContent = '';

  // Use requestAnimationFrame to ensure the change is detected
  requestAnimationFrame(() => {
    liveRegion.textContent = message;
  });
}

/**
 * Generate description for a todo item
 */
export function generateTodoDescription(todo: {
  title: string;
  description?: string;
  dueDate?: string;
  status: string;
  priority?: string;
}): string {
  const parts: string[] = [todo.title];

  if (todo.description) {
    parts.push(todo.description);
  }

  if (todo.dueDate) {
    const dueDate = new Date(todo.dueDate);
    const today = new Date();
    const isOverdue = dueDate < today;

    parts.push(
      isOverdue
        ? `Overdue, was due ${todo.dueDate}`
        : `Due ${todo.dueDate}`
    );
  }

  if (todo.priority) {
    parts.push(`${todo.priority} priority`);
  }

  parts.push(`Status: ${formatStatus(todo.status)}`);

  return parts.join('. ');
}

/**
 * Format status for screen readers
 */
function formatStatus(status: string): string {
  const statusMap: Record<string, string> = {
    'todo': 'To Do',
    'in-progress': 'In Progress',
    'completed': 'Completed',
  };

  return statusMap[status] || status;
}

/**
 * Announce navigation change
 */
export function announceNavigationChange(
  columnName: string,
  cardTitle: string | null,
  cardIndex: number,
  totalCards: number
): void {
  if (cardTitle) {
    announceToScreenReader(
      `${columnName} column. ${cardTitle}. Card ${cardIndex + 1} of ${totalCards}.`
    );
  } else {
    announceToScreenReader(`${columnName} column. Empty.`);
  }
}

/**
 * Announce action result
 */
export function announceActionResult(action: string, success: boolean): void {
  const message = success
    ? `${action} successful`
    : `${action} failed`;

  announceToScreenReader(message, success ? 'polite' : 'assertive');
}
```

---

## 9. Type Definitions

```typescript
// types/keyboard.ts

export type KanbanColumn = 'todo' | 'in-progress' | 'completed';

export interface FocusPosition {
  columnIndex: number;
  cardIndex: number;
}

export interface KeyboardShortcut {
  key: string;
  description: string;
  action: () => void;
  category: ShortcutCategory;
}

export type ShortcutCategory =
  | 'navigation'
  | 'card-actions'
  | 'move-card'
  | 'calendar'
  | 'filters'
  | 'general';

export interface KeyboardNavigationState {
  focusedCardId: string | null;
  focusPosition: FocusPosition;
  isKeyboardNavigationActive: boolean;
  isModalOpen: boolean;
}

export interface KeyboardNavigationActions {
  setFocusedCardId: (id: string | null) => void;
  setFocusPosition: (position: FocusPosition) => void;
  navigateUp: () => void;
  navigateDown: () => void;
  navigateLeft: () => void;
  navigateRight: () => void;
  activateFocusedCard: () => void;
  deleteFocusedCard: () => void;
}
```

---

## 10. Key Mappings Reference

| Key | Action | Context | Announcement |
|-----|--------|---------|--------------|
| `h` / `ArrowLeft` | Previous column | Global | "Moved to [column name] column, [card title or empty]" |
| `l` / `ArrowRight` | Next column | Global | "Moved to [column name] column, [card title or empty]" |
| `k` / `ArrowUp` | Previous card | Global | "[card title], [n] of [total]" |
| `j` / `ArrowDown` | Next card | Global | "[card title], [n] of [total]" |
| `Enter` | Edit focused card | Card focused | "Editing card" |
| `n` | New todo | Global | "Creating new todo" |
| `Delete` / `Backspace` | Delete focused card | Card focused | "Card deleted" |
| `1` | Move to To Do | Card focused | "Moved card to To Do" |
| `2` | Move to In Progress | Card focused | "Moved card to In Progress" |
| `3` | Move to Completed | Card focused | "Moved card to Completed" |
| `d` | Day view | Global | "Switched to Day view" |
| `w` | Week view | Global | "Switched to Week view" |
| `m` | Month view | Global | "Switched to Month view" |
| `t` | Go to today | Global | "Navigated to today" |
| `o` | Toggle overdue filter | Global | "Toggled overdue filter" |
| `c` | Clear filters | Global | "Filters cleared" |
| `?` | Show shortcuts help | Global | "Keyboard shortcuts help opened" |
| `Escape` | Close modal / Cancel | Modal open | "Modal closed" |

---

## 11. Accessibility Compliance Notes

### WCAG 2.1 AA Requirements Met

1. **2.1.1 Keyboard (Level A)**: All functionality available via keyboard
2. **2.1.2 No Keyboard Trap (Level A)**: Focus trap only in modals, Escape always works
3. **2.4.3 Focus Order (Level A)**: Logical navigation through columns and cards
4. **2.4.7 Focus Visible (Level AA)**: Yellow outline (3px #fbbf24) clearly visible
5. **4.1.2 Name, Role, Value (Level A)**: Proper ARIA labels and roles throughout

### Focus Indicator Specifications

- **Color**: Yellow (#fbbf24)
- **Width**: 3px solid outline
- **Offset**: 2px from element edge
- **Shadow**: 6px spread with 25% opacity for enhanced visibility
- **High Contrast Mode**: 4px black outline with yellow shadow

### Input Element Detection

Keyboard shortcuts are automatically disabled when:
- Focus is in `<input>` elements
- Focus is in `<textarea>` elements
- Focus is in `<select>` elements
- Focus is in `contenteditable` elements

Exception: `Escape` key always works to close modals regardless of focus location.

'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useKeyboardContext } from '@/context/KeyboardProvider';
import { useTodos } from '@/components/providers/TodoProvider';
import { TodoStatus, Todo } from '@/types/todo';

interface UseKanbanKeyboardOptions {
  onEditCard?: (todoId: string) => void;
  onNewTodo?: () => void;
  onDeleteCard?: (todoId: string) => void;
  onMoveCard?: (todoId: string, status: TodoStatus) => void;
  onShowHelp?: () => void;
  onCloseModal?: () => void;
  onViewChange?: (view: 'day' | 'week' | 'month') => void;
  onGoToToday?: () => void;
  onToggleOverdueFilter?: () => void;
  onClearFilters?: () => void;
}

const COLUMNS: TodoStatus[] = ['todo', 'in-progress', 'completed'];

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

  const { todos } = useTodos();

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
   * Get todos organized by column
   */
  const getTodosByColumn = useCallback((column: TodoStatus): Todo[] => {
    return todos.filter(todo => todo.status === column);
  }, [todos]);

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

    const columnMap: Record<number, TodoStatus> = {
      1: 'todo',
      2: 'in-progress',
      3: 'completed',
    };

    const targetColumn = columnMap[columnNumber];
    const columnNames: Record<TodoStatus, string> = {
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
    if (!isNavigationActiveRef.current && todos.length > 0) {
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
  }, [todos.length, getColumnCards, setFocusPosition, setFocusedCardId]);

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

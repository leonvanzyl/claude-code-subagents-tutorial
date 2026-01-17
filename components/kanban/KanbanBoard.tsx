'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { Todo, TodoStatus } from '@/types/todo';
import { KeyboardProvider, useKeyboardContext } from '@/context/KeyboardProvider';
import { useKanbanKeyboard } from '@/hooks/useKanbanKeyboard';
import { ShortcutsHelpModal } from '@/components/ui/ShortcutsHelpModal';
import KanbanColumn from './KanbanColumn';
import ClearCompletedButton from './ClearCompletedButton';

interface KanbanBoardProps {
  todos: Todo[];
  onUpdateTodo: (id: string, updates: Partial<Todo>) => void;
  onDeleteTodo: (id: string) => void;
  onAddTodo: (todo: Omit<Todo, 'id' | 'createdAt' | 'userId' | 'updatedAt' | 'order'>) => void;
  onClearCompleted: () => void;
  isLoading?: boolean;
}

interface KeyboardContextValue {
  focusedCardId: string | null;
  focusedColumn: TodoStatus | null;
  setFocusedCard: (id: string | null, column: TodoStatus | null) => void;
  moveCardWithKeyboard: (cardId: string, direction: 'left' | 'right') => void;
  navigateCards: (direction: 'up' | 'down') => void;
}

interface ColumnConfig {
  status: TodoStatus;
  title: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

// Column configuration
const COLUMNS: ColumnConfig[] = [
  {
    status: 'todo',
    title: 'To Do',
    color: 'text-slate-700',
    bgColor: 'bg-slate-50',
    borderColor: 'border-slate-200'
  },
  {
    status: 'in-progress',
    title: 'In Progress',
    color: 'text-blue-700',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200'
  },
  {
    status: 'completed',
    title: 'Completed',
    color: 'text-green-700',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200'
  }
];

// Keyboard Context
const KeyboardContext = createContext<KeyboardContextValue | null>(null);

export const useKeyboardNavigation = () => {
  const context = useContext(KeyboardContext);
  if (!context) {
    throw new Error('useKeyboardNavigation must be used within KanbanBoard');
  }
  return context;
};

function KanbanBoardInner({
  todos,
  onUpdateTodo,
  onDeleteTodo,
  onAddTodo,
  onClearCompleted,
  isLoading = false
}: KanbanBoardProps) {
  const [focusedCardId, setFocusedCardId] = useState<string | null>(null);
  const [focusedColumn, setFocusedColumn] = useState<TodoStatus | null>(null);
  const [activeTab, setActiveTab] = useState<TodoStatus>('todo');
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  const [isNewTodoModalOpen, setIsNewTodoModalOpen] = useState(false);

  const {
    isShortcutsHelpOpen,
    setIsShortcutsHelpOpen,
    isKeyboardNavigationActive,
  } = useKeyboardContext();

  // Initialize keyboard navigation
  useKanbanKeyboard({
    onEditCard: (todoId) => setEditingTodoId(todoId),
    onNewTodo: () => setIsNewTodoModalOpen(true),
    onDeleteCard: (todoId) => onDeleteTodo(todoId),
    onMoveCard: (todoId, status) => onUpdateTodo(todoId, { status }),
    onShowHelp: () => setIsShortcutsHelpOpen(true),
    onCloseModal: () => {
      setEditingTodoId(null);
      setIsNewTodoModalOpen(false);
      setIsShortcutsHelpOpen(false);
    },
  });

  // Group todos by status
  const todosByStatus = useMemo(() => {
    return {
      'todo': todos.filter(t => t.status === 'todo'),
      'in-progress': todos.filter(t => t.status === 'in-progress'),
      'completed': todos.filter(t => t.status === 'completed')
    };
  }, [todos]);

  // Set focused card
  const setFocusedCard = useCallback((id: string | null, column: TodoStatus | null) => {
    setFocusedCardId(id);
    setFocusedColumn(column);
  }, []);

  // Move card between columns with keyboard
  const moveCardWithKeyboard = useCallback((cardId: string, direction: 'left' | 'right') => {
    const todo = todos.find(t => t.id === cardId);
    if (!todo) return;

    const columnOrder: TodoStatus[] = ['todo', 'in-progress', 'completed'];
    const currentIndex = columnOrder.indexOf(todo.status);

    let newIndex: number;
    if (direction === 'left') {
      newIndex = Math.max(0, currentIndex - 1);
    } else {
      newIndex = Math.min(columnOrder.length - 1, currentIndex + 1);
    }

    if (newIndex !== currentIndex) {
      onUpdateTodo(cardId, { status: columnOrder[newIndex] });
      setFocusedColumn(columnOrder[newIndex]);
    }
  }, [todos, onUpdateTodo]);

  // Navigate between cards within column
  const navigateCards = useCallback((direction: 'up' | 'down') => {
    if (!focusedColumn || !focusedCardId) return;

    const columnTodos = todosByStatus[focusedColumn];
    const currentIndex = columnTodos.findIndex(t => t.id === focusedCardId);

    let newIndex: number;
    if (direction === 'up') {
      newIndex = Math.max(0, currentIndex - 1);
    } else {
      newIndex = Math.min(columnTodos.length - 1, currentIndex + 1);
    }

    if (columnTodos[newIndex]) {
      setFocusedCardId(columnTodos[newIndex].id);
    }
  }, [focusedColumn, focusedCardId, todosByStatus]);

  // Keyboard context value
  const keyboardContextValue: KeyboardContextValue = {
    focusedCardId,
    focusedColumn,
    setFocusedCard,
    moveCardWithKeyboard,
    navigateCards
  };

  // Handle global keyboard events
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!focusedCardId) return;

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        moveCardWithKeyboard(focusedCardId, 'left');
        break;
      case 'ArrowRight':
        e.preventDefault();
        moveCardWithKeyboard(focusedCardId, 'right');
        break;
      case 'ArrowUp':
        e.preventDefault();
        navigateCards('up');
        break;
      case 'ArrowDown':
        e.preventDefault();
        navigateCards('down');
        break;
      case 'Escape':
        setFocusedCard(null, null);
        break;
    }
  }, [focusedCardId, moveCardWithKeyboard, navigateCards, setFocusedCard]);

  const completedCount = todosByStatus['completed'].length;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4" role="status" aria-live="polite">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent" aria-hidden="true" />
        <p className="text-gray-600 font-medium">Loading your tasks...</p>
      </div>
    );
  }

  return (
    <KeyboardContext.Provider value={keyboardContextValue}>
      <div
        className={`w-full ${isKeyboardNavigationActive ? 'keyboard-navigation-active' : ''}`}
        onKeyDown={handleKeyDown}
        role="application"
        aria-label="Kanban board"
      >
        {/* Skip link for accessibility */}
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <div id="main-content">
        {/* Mobile Tab Navigation */}
        <div className="md:hidden mb-4">
          <div className="flex rounded-lg bg-gray-100 p-1">
            {COLUMNS.map((column) => (
              <button
                key={column.status}
                onClick={() => setActiveTab(column.status)}
                className={`
                  flex-1 py-2 px-3 rounded-md text-sm font-medium
                  transition-all duration-200
                  ${activeTab === column.status
                    ? `${column.bgColor} ${column.color} shadow-sm`
                    : 'text-gray-600 hover:text-gray-900'
                  }
                `}
                aria-pressed={activeTab === column.status}
              >
                {column.title}
                <span className="ml-1.5 text-xs opacity-70">
                  ({todosByStatus[column.status].length})
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Single Column View */}
        <div className="md:hidden">
          {COLUMNS.map((column) => (
            <div
              key={column.status}
              className={activeTab === column.status ? 'block' : 'hidden'}
            >
              <KanbanColumn
                status={column.status}
                title={column.title}
                todos={todosByStatus[column.status]}
                onUpdateTodo={onUpdateTodo}
                onDeleteTodo={onDeleteTodo}
                onAddTodo={onAddTodo}
                color={column.color}
                bgColor={column.bgColor}
                borderColor={column.borderColor}
              />
            </div>
          ))}
        </div>

        {/* Desktop 3-Column Grid */}
        <div className="hidden md:grid md:grid-cols-3 gap-6">
          {COLUMNS.map((column) => (
            <KanbanColumn
              key={column.status}
              status={column.status}
              title={column.title}
              todos={todosByStatus[column.status]}
              onUpdateTodo={onUpdateTodo}
              onDeleteTodo={onDeleteTodo}
              onAddTodo={onAddTodo}
              color={column.color}
              bgColor={column.bgColor}
              borderColor={column.borderColor}
            />
          ))}
        </div>

        {/* Clear Completed Button */}
        {completedCount > 0 && (
          <div className="mt-6 flex justify-end">
            <ClearCompletedButton
              count={completedCount}
              onClear={onClearCompleted}
            />
          </div>
        )}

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
      </div>
    </KeyboardContext.Provider>
  );
}

/**
 * Main KanbanBoard component wrapped with KeyboardProvider
 */
export default function KanbanBoard(props: KanbanBoardProps) {
  return (
    <KeyboardProvider>
      <KanbanBoardInner {...props} />
    </KeyboardProvider>
  );
}

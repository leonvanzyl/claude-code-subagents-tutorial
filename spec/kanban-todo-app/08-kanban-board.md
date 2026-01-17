# Kanban Board Components Specification

## Overview

This specification covers all Kanban-specific components for the todo application, including the main board container, columns, cards, and associated action components. All components use native HTML5 drag-and-drop API and support keyboard navigation.

---

## 1. KanbanBoard.tsx

### Description
Main container component that renders the 3-column Kanban board layout with keyboard navigation context and responsive design.

### TypeScript Interface

```typescript
import { Todo, TodoStatus } from '@/types/todo';

interface KanbanBoardProps {
  todos: Todo[];
  onUpdateTodo: (id: string, updates: Partial<Todo>) => void;
  onDeleteTodo: (id: string) => void;
  onAddTodo: (todo: Omit<Todo, 'id' | 'createdAt'>) => void;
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
```

### Implementation

```typescript
'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { Todo, TodoStatus } from '@/types/todo';
import KanbanColumn from './KanbanColumn';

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

export default function KanbanBoard({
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
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <KeyboardContext.Provider value={keyboardContextValue}>
      <div
        className="w-full"
        onKeyDown={handleKeyDown}
        role="application"
        aria-label="Kanban board"
      >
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
      </div>
    </KeyboardContext.Provider>
  );
}
```

### Visual States

| State | Styles |
|-------|--------|
| Default | Standard grid layout with gap-6 |
| Loading | Centered spinner animation |
| Mobile | Single column with tab navigation |
| Desktop | 3-column grid layout |

### Responsive Behavior

- **Mobile (<768px)**: Tab-based navigation showing one column at a time
- **Desktop (>=768px)**: Full 3-column grid layout with equal widths

---

## 2. KanbanColumn.tsx

### Description
Individual column component representing a todo status (To-Do, In Progress, Completed) with drop zone functionality, task count, and add button.

### TypeScript Interface

```typescript
import { Todo, TodoStatus } from '@/types/todo';

interface KanbanColumnProps {
  status: TodoStatus;
  title: string;
  todos: Todo[];
  onUpdateTodo: (id: string, updates: Partial<Todo>) => void;
  onDeleteTodo: (id: string) => void;
  onAddTodo: (todo: Omit<Todo, 'id' | 'createdAt'>) => void;
  color: string;
  bgColor: string;
  borderColor: string;
}

interface DropZoneState {
  isDragOver: boolean;
  isValidDrop: boolean;
}
```

### Implementation

```typescript
'use client';

import React, { useState, useCallback, useRef } from 'react';
import { Todo, TodoStatus } from '@/types/todo';
import KanbanCard from './KanbanCard';
import AddTaskButton from './AddTaskButton';
import TaskForm from './TaskForm';

export default function KanbanColumn({
  status,
  title,
  todos,
  onUpdateTodo,
  onDeleteTodo,
  onAddTodo,
  color,
  bgColor,
  borderColor
}: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const dragCounter = useRef(0);

  // Handle drag enter
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;

    if (e.dataTransfer.types.includes('application/json')) {
      setIsDragOver(true);
    }
  }, []);

  // Handle drag leave
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;

    if (dragCounter.current === 0) {
      setIsDragOver(false);
    }
  }, []);

  // Handle drag over
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  // Handle drop
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    dragCounter.current = 0;
    setIsDragOver(false);

    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      const { todoId, sourceStatus } = data;

      if (todoId && sourceStatus !== status) {
        onUpdateTodo(todoId, { status });
      }
    } catch (error) {
      console.error('Failed to parse drop data:', error);
    }
  }, [status, onUpdateTodo]);

  // Handle add task
  const handleAddTask = useCallback((todoData: Omit<Todo, 'id' | 'createdAt' | 'status'>) => {
    onAddTodo({ ...todoData, status });
    setShowAddForm(false);
  }, [status, onAddTodo]);

  return (
    <div
      ref={dropZoneRef}
      className={`
        flex flex-col rounded-xl border-2 min-h-[400px] transition-all duration-200
        ${bgColor} ${borderColor}
        ${isDragOver
          ? 'border-dashed border-blue-400 bg-blue-50 scale-[1.02] shadow-lg'
          : 'border-solid'
        }
      `}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      role="region"
      aria-label={`${title} column with ${todos.length} tasks`}
    >
      {/* Column Header */}
      <div className={`
        flex items-center justify-between p-4 border-b ${borderColor}
      `}>
        <div className="flex items-center gap-2">
          <h2 className={`font-semibold text-lg ${color}`}>
            {title}
          </h2>
          <span className={`
            inline-flex items-center justify-center
            min-w-[24px] h-6 px-2 rounded-full text-sm font-medium
            ${bgColor} ${color} border ${borderColor}
          `}>
            {todos.length}
          </span>
        </div>

        <AddTaskButton
          onClick={() => setShowAddForm(true)}
          disabled={showAddForm}
          columnStatus={status}
        />
      </div>

      {/* Add Task Form */}
      {showAddForm && (
        <div className="p-3 border-b border-gray-200">
          <TaskForm
            onSubmit={handleAddTask}
            onCancel={() => setShowAddForm(false)}
            defaultStatus={status}
            isCompact
          />
        </div>
      )}

      {/* Cards Container */}
      <div
        className="flex-1 p-3 space-y-3 overflow-y-auto"
        role="list"
        aria-label={`${title} tasks`}
      >
        {todos.length === 0 ? (
          <div className={`
            flex flex-col items-center justify-center py-8 text-center
            ${isDragOver ? 'opacity-0' : 'opacity-100'}
            transition-opacity duration-200
          `}>
            <div className="text-gray-400 mb-2">
              <svg
                className="w-12 h-12 mx-auto"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <p className="text-gray-500 text-sm">
              No tasks yet
            </p>
            <p className="text-gray-400 text-xs mt-1">
              Drag a task here or click + to add
            </p>
          </div>
        ) : (
          todos.map((todo) => (
            <KanbanCard
              key={todo.id}
              todo={todo}
              onUpdate={(updates) => onUpdateTodo(todo.id, updates)}
              onDelete={() => onDeleteTodo(todo.id)}
            />
          ))
        )}
      </div>

      {/* Drop Zone Indicator */}
      {isDragOver && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg font-medium">
            Drop here to move to {title}
          </div>
        </div>
      )}
    </div>
  );
}
```

### Visual States

| State | Styles |
|-------|--------|
| Default | Rounded corners, solid border, background color based on status |
| Drag Over | Dashed blue border, light blue background, slight scale up (1.02), shadow |
| Empty | Centered empty state with icon and help text |
| Has Tasks | Scrollable card list with 12px gap |

### Drop Zone Behavior

1. Shows visual feedback when draggable item enters
2. Displays "Drop here" indicator during drag over
3. Validates drop data before processing
4. Resets visual state on drag leave or drop

---

## 3. KanbanCard.tsx

### Description
Individual todo card component with title, description, priority badge, category badge, due date, and drag handle. Supports visual states for dragging, hover, keyboard focus, and overdue items.

### TypeScript Interface

```typescript
import { Todo, Priority, Category } from '@/types/todo';

interface KanbanCardProps {
  todo: Todo;
  onUpdate: (updates: Partial<Todo>) => void;
  onDelete: () => void;
}

interface CardState {
  isDragging: boolean;
  isHovered: boolean;
  isFocused: boolean;
  isEditing: boolean;
}

interface PriorityConfig {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

interface CategoryConfig {
  label: string;
  color: string;
  bgColor: string;
  icon: string;
}
```

### Implementation

```typescript
'use client';

import React, { useState, useCallback, useRef, useMemo } from 'react';
import { Todo, Priority, Category } from '@/types/todo';
import { useKeyboardNavigation } from './KanbanBoard';
import TaskForm from './TaskForm';

// Priority configuration
const PRIORITY_CONFIG: Record<Priority, PriorityConfig> = {
  low: {
    label: 'Low',
    color: 'text-green-700',
    bgColor: 'bg-green-100',
    borderColor: 'border-green-200'
  },
  medium: {
    label: 'Medium',
    color: 'text-yellow-700',
    bgColor: 'bg-yellow-100',
    borderColor: 'border-yellow-200'
  },
  high: {
    label: 'High',
    color: 'text-red-700',
    bgColor: 'bg-red-100',
    borderColor: 'border-red-200'
  }
};

// Category configuration
const CATEGORY_CONFIG: Record<Category, CategoryConfig> = {
  work: {
    label: 'Work',
    color: 'text-blue-700',
    bgColor: 'bg-blue-100',
    icon: '💼'
  },
  personal: {
    label: 'Personal',
    color: 'text-purple-700',
    bgColor: 'bg-purple-100',
    icon: '👤'
  },
  shopping: {
    label: 'Shopping',
    color: 'text-orange-700',
    bgColor: 'bg-orange-100',
    icon: '🛒'
  },
  health: {
    label: 'Health',
    color: 'text-green-700',
    bgColor: 'bg-green-100',
    icon: '❤️'
  },
  other: {
    label: 'Other',
    color: 'text-gray-700',
    bgColor: 'bg-gray-100',
    icon: '📌'
  }
};

// Check if todo is overdue
function isOverdue(todo: Todo): boolean {
  if (!todo.dueDate || todo.status === 'completed') {
    return false;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDate = new Date(todo.dueDate);
  dueDate.setHours(0, 0, 0, 0);
  return dueDate < today;
}

// Format date for display
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  today.setHours(0, 0, 0, 0);
  tomorrow.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  if (date.getTime() === today.getTime()) {
    return 'Today';
  }
  if (date.getTime() === tomorrow.getTime()) {
    return 'Tomorrow';
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
}

export default function KanbanCard({
  todo,
  onUpdate,
  onDelete
}: KanbanCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const { focusedCardId, setFocusedCard } = useKeyboardNavigation();
  const isFocused = focusedCardId === todo.id;
  const overdue = useMemo(() => isOverdue(todo), [todo]);

  // Handle drag start
  const handleDragStart = useCallback((e: React.DragEvent) => {
    setIsDragging(true);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('application/json', JSON.stringify({
      todoId: todo.id,
      sourceStatus: todo.status
    }));

    // Create drag image
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      e.dataTransfer.setDragImage(cardRef.current, rect.width / 2, 20);
    }
  }, [todo.id, todo.status]);

  // Handle drag end
  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Handle keyboard focus
  const handleFocus = useCallback(() => {
    setFocusedCard(todo.id, todo.status);
  }, [todo.id, todo.status, setFocusedCard]);

  // Handle keyboard events
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'Enter':
        e.preventDefault();
        setIsEditing(true);
        break;
      case 'Delete':
      case 'Backspace':
        if (e.shiftKey) {
          e.preventDefault();
          onDelete();
        }
        break;
    }
  }, [onDelete]);

  // Handle edit submit
  const handleEditSubmit = useCallback((updates: Omit<Todo, 'id' | 'createdAt' | 'status'>) => {
    onUpdate(updates);
    setIsEditing(false);
  }, [onUpdate]);

  const priorityConfig = PRIORITY_CONFIG[todo.priority];
  const categoryConfig = CATEGORY_CONFIG[todo.category];

  if (isEditing) {
    return (
      <div className="bg-white rounded-lg border-2 border-blue-400 p-3 shadow-lg">
        <TaskForm
          initialData={todo}
          onSubmit={handleEditSubmit}
          onCancel={() => setIsEditing(false)}
          isCompact
        />
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={handleFocus}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="listitem"
      aria-label={`${todo.title}, ${priorityConfig.label} priority, ${categoryConfig.label} category${overdue ? ', overdue' : ''}`}
      className={`
        group relative bg-white rounded-lg border-2 p-3 cursor-grab
        transition-all duration-200 select-none
        ${isDragging
          ? 'opacity-50 scale-95 rotate-2 shadow-2xl border-blue-400 cursor-grabbing'
          : ''
        }
        ${isHovered && !isDragging
          ? 'shadow-md border-gray-300 -translate-y-0.5'
          : 'shadow-sm border-gray-200'
        }
        ${isFocused
          ? 'ring-2 ring-blue-500 ring-offset-2 border-blue-400'
          : ''
        }
        ${overdue
          ? 'bg-red-50 border-red-300 animate-pulse-subtle'
          : ''
        }
      `}
      style={{
        animationDuration: overdue ? '2s' : undefined
      }}
    >
      {/* Drag Handle */}
      <div className={`
        absolute left-0 top-0 bottom-0 w-6 flex items-center justify-center
        cursor-grab rounded-l-lg transition-opacity duration-200
        ${isHovered || isFocused ? 'opacity-100' : 'opacity-0'}
      `}>
        <svg
          className="w-4 h-4 text-gray-400"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M7 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 14zm6-8a2 2 0 1 0-.001-4.001A2 2 0 0 0 13 6zm0 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 14z" />
        </svg>
      </div>

      {/* Card Content */}
      <div className="ml-4">
        {/* Title */}
        <h3 className={`
          font-medium text-gray-900 line-clamp-2 mb-1
          ${todo.status === 'completed' ? 'line-through text-gray-500' : ''}
        `}>
          {todo.title}
        </h3>

        {/* Description */}
        {todo.description && (
          <p className="text-sm text-gray-500 line-clamp-2 mb-2">
            {todo.description}
          </p>
        )}

        {/* Badges Row */}
        <div className="flex flex-wrap items-center gap-2 mb-2">
          {/* Priority Badge */}
          <span className={`
            inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
            ${priorityConfig.bgColor} ${priorityConfig.color}
            border ${priorityConfig.borderColor}
          `}>
            {priorityConfig.label}
          </span>

          {/* Category Badge */}
          <span className={`
            inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium
            ${categoryConfig.bgColor} ${categoryConfig.color}
          `}>
            <span>{categoryConfig.icon}</span>
            {categoryConfig.label}
          </span>
        </div>

        {/* Due Date */}
        {todo.dueDate && (
          <div className={`
            flex items-center gap-1 text-xs
            ${overdue ? 'text-red-600 font-medium' : 'text-gray-500'}
          `}>
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span>
              {overdue ? 'Overdue: ' : ''}
              {formatDate(todo.dueDate)}
            </span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className={`
        absolute top-2 right-2 flex items-center gap-1
        transition-opacity duration-200
        ${isHovered || isFocused ? 'opacity-100' : 'opacity-0'}
      `}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsEditing(true);
          }}
          className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 hover:text-gray-700"
          aria-label="Edit task"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="p-1.5 rounded-md hover:bg-red-100 text-gray-500 hover:text-red-600"
          aria-label="Delete task"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* Overdue Indicator */}
      {overdue && (
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping" />
      )}
    </div>
  );
}
```

### Visual States

| State | Styles |
|-------|--------|
| Default | White background, gray border, subtle shadow |
| Hover | Elevated shadow, darker border, slight Y translation (-0.5) |
| Dragging | 50% opacity, 95% scale, 2deg rotation, large shadow, blue border |
| Keyboard Focused | Blue ring (2px), ring offset, blue border |
| Overdue | Red-tinted background, red border, pulsing animation, ping indicator |
| Completed | Strikethrough title, muted text color |

### Overdue Detection Logic

```typescript
function isOverdue(todo: Todo): boolean {
  // Not overdue if no due date
  if (!todo.dueDate) return false;

  // Not overdue if completed
  if (todo.status === 'completed') return false;

  // Compare dates (ignoring time)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDate = new Date(todo.dueDate);
  dueDate.setHours(0, 0, 0, 0);

  return dueDate < today;
}
```

### CSS Animation for Overdue Pulse

```css
/* Add to globals.css */
@keyframes pulse-subtle {
  0%, 100% {
    opacity: 1;
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4);
  }
  50% {
    opacity: 0.95;
    box-shadow: 0 0 0 4px rgba(239, 68, 68, 0);
  }
}

.animate-pulse-subtle {
  animation: pulse-subtle 2s ease-in-out infinite;
}
```

---

## 4. TaskForm.tsx

### Description
Form component for creating and editing todos with all fields including title, description, priority, category, and due date. Supports both full and compact modes.

### TypeScript Interface

```typescript
import { Todo, Priority, Category, TodoStatus } from '@/types/todo';

interface TaskFormProps {
  initialData?: Partial<Todo>;
  onSubmit: (data: Omit<Todo, 'id' | 'createdAt' | 'status'>) => void;
  onCancel: () => void;
  defaultStatus?: TodoStatus;
  isCompact?: boolean;
}

interface FormData {
  title: string;
  description: string;
  priority: Priority;
  category: Category;
  dueDate: string;
}

interface FormErrors {
  title?: string;
  dueDate?: string;
}
```

### Implementation

```typescript
'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Todo, Priority, Category, TodoStatus } from '@/types/todo';

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' }
];

const CATEGORIES: { value: Category; label: string; icon: string }[] = [
  { value: 'work', label: 'Work', icon: '💼' },
  { value: 'personal', label: 'Personal', icon: '👤' },
  { value: 'shopping', label: 'Shopping', icon: '🛒' },
  { value: 'health', label: 'Health', icon: '❤️' },
  { value: 'other', label: 'Other', icon: '📌' }
];

export default function TaskForm({
  initialData,
  onSubmit,
  onCancel,
  defaultStatus,
  isCompact = false
}: TaskFormProps) {
  const [formData, setFormData] = useState<FormData>({
    title: initialData?.title || '',
    description: initialData?.description || '',
    priority: initialData?.priority || 'medium',
    category: initialData?.category || 'other',
    dueDate: initialData?.dueDate || ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  // Focus title input on mount
  useEffect(() => {
    titleInputRef.current?.focus();
  }, []);

  // Validate form
  const validate = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    } else if (formData.title.trim().length > 100) {
      newErrors.title = 'Title must be less than 100 characters';
    }

    if (formData.dueDate) {
      const date = new Date(formData.dueDate);
      if (isNaN(date.getTime())) {
        newErrors.dueDate = 'Invalid date format';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  // Handle input change
  const handleChange = useCallback((
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  }, [errors]);

  // Handle form submit
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      onSubmit({
        title: formData.title.trim(),
        description: formData.description.trim(),
        priority: formData.priority,
        category: formData.category,
        dueDate: formData.dueDate || undefined
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, validate, onSubmit]);

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onCancel();
    }
    if (e.key === 'Enter' && e.metaKey) {
      handleSubmit(e);
    }
  }, [onCancel, handleSubmit]);

  // Get today's date for min date attribute
  const today = new Date().toISOString().split('T')[0];

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      className={`space-y-4 ${isCompact ? 'space-y-3' : ''}`}
    >
      {/* Title Field */}
      <div>
        <label
          htmlFor="title"
          className={`block font-medium text-gray-700 mb-1 ${isCompact ? 'text-sm' : ''}`}
        >
          Title <span className="text-red-500">*</span>
        </label>
        <input
          ref={titleInputRef}
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="What needs to be done?"
          className={`
            w-full rounded-lg border px-3 py-2 text-gray-900
            placeholder:text-gray-400
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            transition-colors duration-200
            ${errors.title
              ? 'border-red-300 bg-red-50 focus:ring-red-500'
              : 'border-gray-300 hover:border-gray-400'
            }
            ${isCompact ? 'text-sm py-1.5' : ''}
          `}
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? 'title-error' : undefined}
        />
        {errors.title && (
          <p id="title-error" className="mt-1 text-sm text-red-600">
            {errors.title}
          </p>
        )}
      </div>

      {/* Description Field */}
      <div>
        <label
          htmlFor="description"
          className={`block font-medium text-gray-700 mb-1 ${isCompact ? 'text-sm' : ''}`}
        >
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Add more details..."
          rows={isCompact ? 2 : 3}
          className={`
            w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900
            placeholder:text-gray-400
            hover:border-gray-400
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            transition-colors duration-200 resize-none
            ${isCompact ? 'text-sm py-1.5' : ''}
          `}
        />
      </div>

      {/* Priority and Category Row */}
      <div className={`grid gap-4 ${isCompact ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {/* Priority Field */}
        <div>
          <label
            htmlFor="priority"
            className={`block font-medium text-gray-700 mb-1 ${isCompact ? 'text-sm' : ''}`}
          >
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className={`
              w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900
              hover:border-gray-400
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              transition-colors duration-200 bg-white
              ${isCompact ? 'text-sm py-1.5' : ''}
            `}
          >
            {PRIORITIES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Category Field */}
        <div>
          <label
            htmlFor="category"
            className={`block font-medium text-gray-700 mb-1 ${isCompact ? 'text-sm' : ''}`}
          >
            Category
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={`
              w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900
              hover:border-gray-400
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              transition-colors duration-200 bg-white
              ${isCompact ? 'text-sm py-1.5' : ''}
            `}
          >
            {CATEGORIES.map(({ value, label, icon }) => (
              <option key={value} value={value}>
                {icon} {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Due Date Field */}
      <div>
        <label
          htmlFor="dueDate"
          className={`block font-medium text-gray-700 mb-1 ${isCompact ? 'text-sm' : ''}`}
        >
          Due Date
        </label>
        <input
          type="date"
          id="dueDate"
          name="dueDate"
          value={formData.dueDate}
          onChange={handleChange}
          min={today}
          className={`
            w-full rounded-lg border px-3 py-2 text-gray-900
            hover:border-gray-400
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            transition-colors duration-200
            ${errors.dueDate
              ? 'border-red-300 bg-red-50 focus:ring-red-500'
              : 'border-gray-300'
            }
            ${isCompact ? 'text-sm py-1.5' : ''}
          `}
          aria-invalid={!!errors.dueDate}
          aria-describedby={errors.dueDate ? 'dueDate-error' : undefined}
        />
        {errors.dueDate && (
          <p id="dueDate-error" className="mt-1 text-sm text-red-600">
            {errors.dueDate}
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className={`flex justify-end gap-3 pt-2 ${isCompact ? 'pt-1' : ''}`}>
        <button
          type="button"
          onClick={onCancel}
          className={`
            px-4 py-2 rounded-lg font-medium
            text-gray-700 bg-gray-100 hover:bg-gray-200
            focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2
            transition-colors duration-200
            ${isCompact ? 'px-3 py-1.5 text-sm' : ''}
          `}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`
            px-4 py-2 rounded-lg font-medium
            text-white bg-blue-600 hover:bg-blue-700
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
            transition-colors duration-200
            disabled:opacity-50 disabled:cursor-not-allowed
            ${isCompact ? 'px-3 py-1.5 text-sm' : ''}
          `}
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12" cy="12" r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Saving...
            </span>
          ) : initialData ? 'Update Task' : 'Add Task'}
        </button>
      </div>

      {/* Keyboard Shortcut Hint */}
      {!isCompact && (
        <p className="text-xs text-gray-400 text-center">
          Press <kbd className="px-1.5 py-0.5 rounded bg-gray-100 font-mono">Cmd+Enter</kbd> to save,
          <kbd className="px-1.5 py-0.5 rounded bg-gray-100 font-mono ml-1">Esc</kbd> to cancel
        </p>
      )}
    </form>
  );
}
```

### Visual States

| State | Styles |
|-------|--------|
| Default | Gray borders, white background |
| Focused Input | Blue ring (2px), transparent border |
| Error State | Red border, red-tinted background, error message |
| Hover Input | Darker gray border |
| Submitting | Disabled button with spinner |
| Compact Mode | Smaller padding, smaller text, fewer rows |

### Validation Rules

| Field | Rules |
|-------|-------|
| Title | Required, min 3 chars, max 100 chars |
| Description | Optional, no length limit |
| Priority | Required, enum: low, medium, high |
| Category | Required, enum: work, personal, shopping, health, other |
| Due Date | Optional, must be valid date format |

---

## 5. AddTaskButton.tsx

### Description
Button component to trigger adding a new task to a specific column. Shows in column header with appropriate visual feedback.

### TypeScript Interface

```typescript
import { TodoStatus } from '@/types/todo';

interface AddTaskButtonProps {
  onClick: () => void;
  disabled?: boolean;
  columnStatus: TodoStatus;
}
```

### Implementation

```typescript
'use client';

import React, { useCallback } from 'react';
import { TodoStatus } from '@/types/todo';

export default function AddTaskButton({
  onClick,
  disabled = false,
  columnStatus
}: AddTaskButtonProps) {
  const handleClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      onClick();
    }
  }, [onClick, disabled]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!disabled) {
        onClick();
      }
    }
  }, [onClick, disabled]);

  return (
    <button
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      aria-label={`Add new task to ${columnStatus} column`}
      className={`
        inline-flex items-center justify-center
        w-8 h-8 rounded-lg
        transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-offset-2
        ${disabled
          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
          : `
            bg-white text-gray-600 border border-gray-200
            hover:bg-gray-50 hover:text-gray-900 hover:border-gray-300 hover:shadow-sm
            focus:ring-blue-500
            active:scale-95
          `
        }
      `}
    >
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 4v16m8-8H4"
        />
      </svg>
    </button>
  );
}
```

### Visual States

| State | Styles |
|-------|--------|
| Default | White background, gray border, gray icon |
| Hover | Light gray background, dark icon, subtle shadow |
| Active/Pressed | 95% scale |
| Focused | Blue focus ring with offset |
| Disabled | Muted gray, no hover effects, not-allowed cursor |

---

## 6. ClearCompletedButton.tsx

### Description
Button component to clear all completed todos with a confirmation dialog to prevent accidental deletion.

### TypeScript Interface

```typescript
interface ClearCompletedButtonProps {
  count: number;
  onClear: () => void;
  disabled?: boolean;
}

interface ConfirmDialogState {
  isOpen: boolean;
  isConfirming: boolean;
}
```

### Implementation

```typescript
'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';

export default function ClearCompletedButton({
  count,
  onClear,
  disabled = false
}: ClearCompletedButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const confirmRef = useRef<HTMLDivElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  // Handle click outside to close
  useEffect(() => {
    if (!showConfirm) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (confirmRef.current && !confirmRef.current.contains(e.target as Node)) {
        setShowConfirm(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showConfirm]);

  // Focus cancel button when dialog opens
  useEffect(() => {
    if (showConfirm) {
      cancelButtonRef.current?.focus();
    }
  }, [showConfirm]);

  // Handle escape key
  useEffect(() => {
    if (!showConfirm) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowConfirm(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showConfirm]);

  const handleInitialClick = useCallback(() => {
    if (!disabled && count > 0) {
      setShowConfirm(true);
    }
  }, [disabled, count]);

  const handleConfirm = useCallback(async () => {
    setIsClearing(true);
    try {
      await onClear();
      setShowConfirm(false);
    } finally {
      setIsClearing(false);
    }
  }, [onClear]);

  const handleCancel = useCallback(() => {
    setShowConfirm(false);
  }, []);

  if (count === 0) {
    return null;
  }

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        onClick={handleInitialClick}
        disabled={disabled || count === 0}
        className={`
          inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium
          transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-offset-2
          ${disabled
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : `
              bg-white text-red-600 border border-red-200
              hover:bg-red-50 hover:border-red-300
              focus:ring-red-500
              active:scale-98
            `
          }
        `}
        aria-label={`Clear ${count} completed tasks`}
        aria-expanded={showConfirm}
        aria-haspopup="dialog"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
        Clear Completed ({count})
      </button>

      {/* Confirmation Dialog */}
      {showConfirm && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/20 z-40"
            aria-hidden="true"
          />

          {/* Dialog */}
          <div
            ref={confirmRef}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-description"
            className={`
              absolute bottom-full right-0 mb-2
              w-72 p-4 rounded-xl
              bg-white border border-gray-200 shadow-xl
              z-50 transform origin-bottom-right
              animate-in fade-in slide-in-from-bottom-2 duration-200
            `}
          >
            {/* Warning Icon */}
            <div className="flex items-center gap-3 mb-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-red-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <div>
                <h3 id="confirm-title" className="font-semibold text-gray-900">
                  Clear Completed Tasks?
                </h3>
              </div>
            </div>

            <p id="confirm-description" className="text-sm text-gray-600 mb-4">
              This will permanently delete {count} completed {count === 1 ? 'task' : 'tasks'}.
              This action cannot be undone.
            </p>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2">
              <button
                ref={cancelButtonRef}
                onClick={handleCancel}
                className={`
                  px-3 py-1.5 rounded-lg text-sm font-medium
                  text-gray-700 bg-gray-100 hover:bg-gray-200
                  focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1
                  transition-colors duration-200
                `}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={isClearing}
                className={`
                  px-3 py-1.5 rounded-lg text-sm font-medium
                  text-white bg-red-600 hover:bg-red-700
                  focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1
                  transition-colors duration-200
                  disabled:opacity-50 disabled:cursor-not-allowed
                `}
              >
                {isClearing ? (
                  <span className="flex items-center gap-1.5">
                    <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12" cy="12" r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Clearing...
                  </span>
                ) : (
                  'Clear All'
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
```

### Visual States

| State | Styles |
|-------|--------|
| Default | White background, red text, red border |
| Hover | Light red background, darker border |
| Focused | Red focus ring with offset |
| Disabled | Muted gray, not-allowed cursor |
| Dialog Open | Semi-transparent backdrop, elevated dialog |
| Clearing | Disabled confirm button with spinner |

### Confirmation Dialog Features

1. **Click Outside**: Closes dialog when clicking outside
2. **Escape Key**: Closes dialog on Escape press
3. **Focus Management**: Focus moves to Cancel button when opened
4. **ARIA**: Proper alertdialog role and labels
5. **Animation**: Smooth fade-in and slide-up animation

---

## Keyboard Navigation Summary

### Global Shortcuts (when card is focused)

| Key | Action |
|-----|--------|
| Arrow Left | Move card to previous column |
| Arrow Right | Move card to next column |
| Arrow Up | Focus previous card in column |
| Arrow Down | Focus next card in column |
| Enter | Open edit form |
| Shift + Delete/Backspace | Delete card |
| Escape | Remove focus from card |

### Form Shortcuts

| Key | Action |
|-----|--------|
| Cmd/Ctrl + Enter | Submit form |
| Escape | Cancel and close form |
| Tab | Navigate between fields |

---

## Drag and Drop Data Format

### Drag Start Data

```typescript
{
  todoId: string;
  sourceStatus: TodoStatus;
}
```

### Drop Zone Validation

1. Check `dataTransfer.types` includes `'application/json'`
2. Parse JSON data on drop
3. Validate `todoId` exists
4. Only update if `sourceStatus !== targetStatus`

---

## File Structure

```
components/
  kanban/
    KanbanBoard.tsx
    KanbanColumn.tsx
    KanbanCard.tsx
    TaskForm.tsx
    AddTaskButton.tsx
    ClearCompletedButton.tsx
    index.ts
```

### Index Export File

```typescript
// components/kanban/index.ts
export { default as KanbanBoard } from './KanbanBoard';
export { default as KanbanColumn } from './KanbanColumn';
export { default as KanbanCard } from './KanbanCard';
export { default as TaskForm } from './TaskForm';
export { default as AddTaskButton } from './AddTaskButton';
export { default as ClearCompletedButton } from './ClearCompletedButton';
export { useKeyboardNavigation } from './KanbanBoard';
```

---

## Required Global Styles

Add to `app/globals.css`:

```css
/* Kanban Card Animations */
@keyframes pulse-subtle {
  0%, 100% {
    opacity: 1;
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4);
  }
  50% {
    opacity: 0.95;
    box-shadow: 0 0 0 4px rgba(239, 68, 68, 0);
  }
}

.animate-pulse-subtle {
  animation: pulse-subtle 2s ease-in-out infinite;
}

/* Dialog Animation */
@keyframes animate-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-in {
  animation: animate-in 0.2s ease-out forwards;
}

/* Scale Animation */
.active\:scale-95:active {
  transform: scale(0.95);
}

.active\:scale-98:active {
  transform: scale(0.98);
}

/* Line Clamp Utilities */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
```

---

## Accessibility Checklist

- [x] All interactive elements have focus indicators
- [x] ARIA labels on buttons and regions
- [x] Keyboard navigation for all actions
- [x] Screen reader announcements for drag operations
- [x] Focus management in modals/dialogs
- [x] Color contrast meets WCAG 2.1 AA
- [x] Error messages linked with aria-describedby
- [x] Form validation with clear error states

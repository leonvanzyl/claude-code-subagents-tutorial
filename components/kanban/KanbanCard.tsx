'use client';

import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { Todo } from '@/types/todo';
import { PRIORITY_CONFIG, CATEGORY_CONFIG } from '@/lib/constants';
import { useKeyboardNavigation } from './KanbanBoard';
import { useKeyboardContext } from '@/context/KeyboardProvider';
import TaskForm from './TaskForm';

interface KanbanCardProps {
  todo: Todo;
  onUpdate: (updates: Partial<Todo>) => void;
  onDelete: () => void;
}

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

// Format date for display - handles both Date objects and ISO strings
function formatDate(dateInput: Date | string): string {
  // Handle both Date objects and ISO strings from localStorage
  const date = typeof dateInput === 'string' ? new Date(dateInput) : new Date(dateInput);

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
  const { focusedCardId: keyboardFocusedId, isKeyboardNavigationActive } = useKeyboardContext();
  const isFocused = focusedCardId === todo.id || keyboardFocusedId === todo.id;
  const overdue = useMemo(() => isOverdue(todo), [todo]);

  // Auto-scroll focused card into view
  useEffect(() => {
    if (keyboardFocusedId === todo.id && cardRef.current && isKeyboardNavigationActive) {
      cardRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });

      // Also set DOM focus for screen readers
      cardRef.current.focus();
    }
  }, [keyboardFocusedId, todo.id, isKeyboardNavigationActive]);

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
  const handleEditSubmit = useCallback((updates: Omit<Todo, 'id' | 'createdAt' | 'status' | 'userId' | 'updatedAt' | 'order'>) => {
    onUpdate(updates);
    setIsEditing(false);
  }, [onUpdate]);

  const priorityConfig = PRIORITY_CONFIG[todo.priority];
  const categoryConfig = todo.category ? CATEGORY_CONFIG[todo.category] : null;

  // Icon mapping for categories (centralized config uses icon names, we need emojis for display)
  const categoryIcons: Record<string, string> = {
    briefcase: '💼',
    user: '👤',
    heart: '❤️',
    dollar: '💰',
    tag: '📌'
  };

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
      tabIndex={keyboardFocusedId === todo.id ? 0 : -1}
      role="listitem"
      aria-selected={keyboardFocusedId === todo.id}
      aria-label={`Task: ${todo.title}. ${todo.description || 'No description'}. Priority: ${priorityConfig.label}${categoryConfig ? `. Category: ${categoryConfig.label}` : ''}${todo.dueDate ? `. Due date: ${formatDate(todo.dueDate)}` : ''}${overdue ? '. This task is overdue' : ''}. Status: ${todo.status.replace('-', ' ')}. Press Enter to edit, Shift+Delete to delete, arrow keys to move.`}
      className={`
        kanban-card group relative bg-white rounded-lg border-2 p-3 cursor-grab
        transition-all duration-200 select-none
        ${isDragging
          ? 'opacity-50 scale-95 rotate-2 shadow-2xl border-blue-400 cursor-grabbing'
          : ''
        }
        ${isHovered && !isDragging
          ? 'shadow-md border-gray-300 -translate-y-0.5'
          : 'shadow-sm border-gray-200'
        }
        ${keyboardFocusedId === todo.id
          ? 'keyboard-focused'
          : ''
        }
        ${isFocused && keyboardFocusedId !== todo.id
          ? 'ring-2 ring-blue-500 ring-offset-2 border-blue-400'
          : ''
        }
        ${overdue
          ? 'bg-red-50 border-red-300 animate-pulse-overdue'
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
          aria-hidden="true"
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
          `}>
            {priorityConfig.label}
          </span>

          {/* Category Badge */}
          {categoryConfig && (
            <span className={`
              inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium
              ${categoryConfig.bgColor} ${categoryConfig.color}
            `}>
              <span>{categoryIcons[categoryConfig.icon] || categoryConfig.icon}</span>
              {categoryConfig.label}
            </span>
          )}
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

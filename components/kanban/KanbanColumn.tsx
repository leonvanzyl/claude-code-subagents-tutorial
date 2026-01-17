'use client';

import React, { useState, useCallback, useRef } from 'react';
import { Todo, TodoStatus } from '@/types/todo';
import KanbanCard from './KanbanCard';
import AddTaskButton from './AddTaskButton';
import TaskForm from './TaskForm';

interface KanbanColumnProps {
  status: TodoStatus;
  title: string;
  todos: Todo[];
  onUpdateTodo: (id: string, updates: Partial<Todo>) => void;
  onDeleteTodo: (id: string) => void;
  onAddTodo: (todo: Omit<Todo, 'id' | 'createdAt' | 'userId' | 'updatedAt' | 'order'>) => void;
  color: string;
  bgColor: string;
  borderColor: string;
}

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
  const handleAddTask = useCallback((todoData: Omit<Todo, 'id' | 'createdAt' | 'status' | 'userId' | 'updatedAt' | 'order'>) => {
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

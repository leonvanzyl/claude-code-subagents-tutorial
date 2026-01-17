'use client';

import React, { useCallback } from 'react';
import { TodoStatus } from '@/types/todo';

interface AddTaskButtonProps {
  onClick: () => void;
  disabled?: boolean;
  columnStatus: TodoStatus;
}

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

'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';

interface ClearCompletedButtonProps {
  count: number;
  onClear: () => void;
  disabled?: boolean;
}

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

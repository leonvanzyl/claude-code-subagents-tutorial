'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { useKeyboardContext } from '@/context/KeyboardProvider';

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
        className="fixed inset-0 bg-black/50 z-[100] animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal container */}
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-help-title"
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-neo-brutal z-[101] w-[90%] max-w-2xl max-h-[80vh] flex flex-col border-4 border-black animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b-4 border-black bg-accent-yellow">
          <h2
            id="shortcuts-help-title"
            className="text-2xl font-black text-foreground uppercase tracking-tight"
          >
            Keyboard Shortcuts
          </h2>

          <button
            ref={closeButtonRef}
            onClick={onClose}
            aria-label="Close shortcuts help"
            className="flex items-center justify-center w-10 h-10 rounded-lg bg-white border-3 border-black hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none shadow-neo-sm transition-all duration-100 active:scale-95"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-foreground"
            >
              <path d="M15 5L5 15M5 5l10 10" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SHORTCUT_GROUPS.map((group) => (
              <div key={group.title} className="space-y-3">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">
                  {group.title}
                </h3>

                <ul className="space-y-2">
                  {group.shortcuts.map((shortcut) => (
                    <li
                      key={shortcut.key}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border-2 border-black shadow-neo-sm"
                    >
                      <span className="text-sm font-medium text-foreground">
                        {shortcut.description}
                      </span>

                      <kbd className="inline-flex items-center justify-center min-w-[32px] h-8 px-2 text-xs font-mono font-bold text-foreground bg-white border-2 border-black rounded shadow-neo-xs">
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
        <div className="p-4 border-t-4 border-black bg-gray-50">
          <p className="text-sm text-gray-600 text-center">
            Press{' '}
            <kbd className="inline-flex items-center justify-center px-2 py-1 text-xs font-mono font-bold text-foreground bg-white border-2 border-black rounded shadow-neo-xs">
              ?
            </kbd>{' '}
            anytime to show this help
          </p>
        </div>
      </div>
    </>
  );
}

export default ShortcutsHelpModal;

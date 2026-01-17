// components/filters/PriorityFilter.tsx

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, X, Flag } from 'lucide-react';
import type { Priority } from '@/types/filters';
import { formatPriorityLabel, getPriorityColor } from '@/lib/filter-utils';

interface PriorityFilterProps {
  selectedPriorities: Priority[];
  onTogglePriority: (priority: Priority) => void;
  onClear: () => void;
  disabled?: boolean;
}

const ALL_PRIORITIES: Priority[] = ['high', 'medium', 'low'];

export function PriorityFilter({
  selectedPriorities,
  onTogglePriority,
  onClear,
  disabled = false,
}: PriorityFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown on Escape
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const hasSelection = selectedPriorities.length > 0;

  function getButtonLabel(): string {
    if (selectedPriorities.length === 0) {
      return 'Priority';
    }
    if (selectedPriorities.length === 1) {
      const shortLabels: Record<Priority, string> = {
        high: 'High',
        medium: 'Medium',
        low: 'Low',
      };
      return shortLabels[selectedPriorities[0]];
    }
    return `${selectedPriorities.length} priorities`;
  }

  function handleToggle(priority: Priority, event: React.MouseEvent) {
    event.stopPropagation();
    onTogglePriority(priority);
  }

  function handleClear(event: React.MouseEvent) {
    event.stopPropagation();
    onClear();
  }

  return (
    <div
      ref={containerRef}
      className={`relative inline-block ${isOpen ? 'z-50' : ''}`}
    >
      <button
        ref={buttonRef}
        type="button"
        className={`inline-flex items-center gap-2 px-3 py-2 bg-white border-2 border-black rounded-none font-medium text-sm transition-all ${
          hasSelection
            ? 'bg-amber-50 border-amber-600 text-amber-900 shadow-[4px_4px_0px_0px_rgba(217,119,6,1)]'
            : 'hover:bg-gray-50 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} min-w-[110px]`}
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <Flag size={14} className="flex-shrink-0" />
        <span className="flex-1 text-left whitespace-nowrap overflow-hidden text-ellipsis">
          {getButtonLabel()}
        </span>

        {hasSelection && (
          <button
            type="button"
            className="flex items-center justify-center p-0.5 rounded-sm hover:bg-gray-200"
            onClick={handleClear}
            aria-label="Clear priority filter"
          >
            <X size={14} />
          </button>
        )}

        <ChevronDown
          size={16}
          className={`transition-transform flex-shrink-0 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-[calc(100%+4px)] left-0 min-w-[200px] bg-white border-2 border-black rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 border-b-2 border-black bg-gray-50">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
              Select priorities
            </span>
            {hasSelection && (
              <button
                type="button"
                className="text-xs font-medium text-amber-600 hover:text-amber-800 hover:underline"
                onClick={handleClear}
              >
                Clear
              </button>
            )}
          </div>

          <div className="p-1.5" role="listbox">
            {ALL_PRIORITIES.map(priority => {
              const isSelected = selectedPriorities.includes(priority);
              const color = getPriorityColor(priority);

              return (
                <button
                  key={priority}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`flex items-center gap-2.5 w-full px-2.5 py-2 border-2 rounded-none text-sm transition-all mb-1 ${
                    isSelected
                      ? 'bg-amber-50 border-amber-600 shadow-[2px_2px_0px_0px_rgba(217,119,6,1)]'
                      : 'bg-white border-transparent hover:border-gray-300 hover:bg-gray-50'
                  }`}
                  onClick={(e) => handleToggle(priority, e)}
                >
                  <Flag
                    size={14}
                    className="flex-shrink-0"
                    style={{ color }}
                    fill={color}
                  />
                  <span className="flex-1 text-left font-medium">
                    {formatPriorityLabel(priority)}
                  </span>
                  {isSelected && (
                    <Check size={16} className="text-amber-600 flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="px-3 py-2 border-t-2 border-black bg-gray-50">
            <span className="text-xs text-gray-600">
              Select multiple to show any matching
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

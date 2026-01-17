// components/filters/CategoryFilter.tsx

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';
import type { Category } from '@/types/filters';
import { formatCategoryLabel, getCategoryColor } from '@/lib/filter-utils';

interface CategoryFilterProps {
  selectedCategories: Category[];
  onToggleCategory: (category: Category) => void;
  onClear: () => void;
  disabled?: boolean;
}

const ALL_CATEGORIES: Category[] = ['work', 'personal', 'health', 'finance', 'other'];

export function CategoryFilter({
  selectedCategories,
  onToggleCategory,
  onClear,
  disabled = false,
}: CategoryFilterProps) {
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

  const hasSelection = selectedCategories.length > 0;

  function getButtonLabel(): string {
    if (selectedCategories.length === 0) {
      return 'Category';
    }
    if (selectedCategories.length === 1) {
      return formatCategoryLabel(selectedCategories[0]);
    }
    return `${selectedCategories.length} categories`;
  }

  function handleToggle(category: Category, event: React.MouseEvent) {
    event.stopPropagation();
    onToggleCategory(category);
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
            ? 'bg-blue-50 border-blue-600 text-blue-900 shadow-[4px_4px_0px_0px_rgba(37,99,235,1)]'
            : 'hover:bg-gray-50 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} min-w-[120px]`}
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className="flex-1 text-left whitespace-nowrap overflow-hidden text-ellipsis">
          {getButtonLabel()}
        </span>

        {hasSelection && (
          <button
            type="button"
            className="flex items-center justify-center p-0.5 rounded-sm hover:bg-gray-200"
            onClick={handleClear}
            aria-label="Clear category filter"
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
              Select categories
            </span>
            {hasSelection && (
              <button
                type="button"
                className="text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
                onClick={handleClear}
              >
                Clear
              </button>
            )}
          </div>

          <div className="p-1.5" role="listbox">
            {ALL_CATEGORIES.map(category => {
              const isSelected = selectedCategories.includes(category);
              const color = getCategoryColor(category);

              return (
                <button
                  key={category}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`flex items-center gap-2.5 w-full px-2.5 py-2 border-2 rounded-none text-sm transition-all mb-1 ${
                    isSelected
                      ? 'bg-blue-50 border-blue-600 shadow-[2px_2px_0px_0px_rgba(37,99,235,1)]'
                      : 'bg-white border-transparent hover:border-gray-300 hover:bg-gray-50'
                  }`}
                  onClick={(e) => handleToggle(category, e)}
                >
                  <span
                    className="w-3 h-3 border-2 border-black flex-shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="flex-1 text-left font-medium">
                    {formatCategoryLabel(category)}
                  </span>
                  {isSelected && (
                    <Check size={16} className="text-blue-600 flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

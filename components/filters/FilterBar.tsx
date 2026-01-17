// components/filters/FilterBar.tsx

'use client';

import React, { useEffect, useState } from 'react';
import { CategoryFilter } from './CategoryFilter';
import { PriorityFilter } from './PriorityFilter';
import { FilterChips } from './FilterChips';
import { useFilters } from '@/hooks/useFilters';
import { Filter, X, AlertCircle } from 'lucide-react';

interface FilterBarProps {
  className?: string;
  showChips?: boolean;
  compact?: boolean;
}

export function FilterBar({
  className = '',
  showChips = true,
  compact = false
}: FilterBarProps) {
  const {
    filters,
    toggleCategory,
    togglePriority,
    toggleOverdue,
    clearFilters,
    clearCategories,
    clearPriorities,
    hasActiveFilters,
    activeFilterCount,
  } = useFilters();

  const [isMounted, setIsMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    // Set mounted flag on client-side only
    const timeoutId = setTimeout(() => setIsMounted(true), 0);
    return () => clearTimeout(timeoutId);
  }, []);

  if (!isMounted) {
    return (
      <div className={`p-4 bg-white border-2 border-black rounded-none ${className}`}>
        <div className="h-10 bg-gray-100 border-2 border-gray-300 rounded-none animate-pulse" />
      </div>
    );
  }

  return (
    <div className={`bg-white border-2 border-black rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${compact ? 'p-3' : 'p-4'} ${className}`}>
      <div className="flex items-center gap-3 flex-wrap">
        {/* Filter Icon & Label */}
        <div className="flex items-center gap-2">
          <Filter className="text-gray-700" size={18} />
          {!compact && (
            <span className="font-bold text-gray-900 flex items-center gap-2">
              Filters
              {hasActiveFilters && (
                <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-2 bg-black text-white text-xs font-bold border-2 border-black rounded-none">
                  {activeFilterCount}
                </span>
              )}
            </span>
          )}
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center gap-2 flex-wrap">
          <CategoryFilter
            selectedCategories={filters.categories}
            onToggleCategory={toggleCategory}
            onClear={clearCategories}
          />

          <PriorityFilter
            selectedPriorities={filters.priorities}
            onTogglePriority={togglePriority}
            onClear={clearPriorities}
          />

          {/* Overdue Toggle Button */}
          <button
            type="button"
            className={`inline-flex items-center gap-2 px-3 py-2 border-2 border-black rounded-none font-medium text-sm transition-all ${
              filters.overdue
                ? 'bg-red-50 border-red-600 text-red-900 shadow-[4px_4px_0px_0px_rgba(220,38,38,1)]'
                : 'bg-white hover:bg-gray-50 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
            }`}
            onClick={toggleOverdue}
            aria-pressed={filters.overdue}
            title="Toggle overdue filter (O)"
          >
            <AlertCircle size={16} />
            <span>Overdue</span>
          </button>
        </div>

        {/* Clear All Button */}
        {hasActiveFilters && (
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-gray-100 border-2 border-black rounded-none font-medium text-sm hover:bg-gray-200 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px]"
            onClick={clearFilters}
            title="Clear all filters (C)"
          >
            <X size={14} />
            <span>Clear all</span>
          </button>
        )}
      </div>

      {/* Active Filter Chips */}
      {showChips && hasActiveFilters && (
        <FilterChips
          filters={filters}
          onRemoveCategory={toggleCategory}
          onRemovePriority={togglePriority}
          onRemoveOverdue={toggleOverdue}
          className="mt-3 pt-3 border-t-2 border-gray-200"
        />
      )}

      {/* Keyboard Shortcut Hints */}
      {!compact && (
        <div className="flex gap-4 mt-3 pt-3 border-t-2 border-gray-200 text-xs text-gray-600">
          <div className="flex items-center gap-1.5">
            <kbd className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 bg-gray-100 border-2 border-black rounded-none font-mono font-bold text-xs">
              C
            </kbd>
            <span>Clear filters</span>
          </div>
          <div className="flex items-center gap-1.5">
            <kbd className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 bg-gray-100 border-2 border-black rounded-none font-mono font-bold text-xs">
              O
            </kbd>
            <span>Toggle overdue</span>
          </div>
        </div>
      )}
    </div>
  );
}

// context/FilterContext.tsx

'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useFilters, type UseFiltersOptions, type FilterContextValue } from '@/hooks/useFilters';

const FilterContext = createContext<FilterContextValue | null>(null);

interface FilterProviderProps {
  children: ReactNode;
  options?: UseFiltersOptions;
}

/**
 * FilterProvider wraps components that need access to filter state
 * Provides URL-synced filter state and actions to all children
 */
export function FilterProvider({ children, options }: FilterProviderProps) {
  const filterState = useFilters(options);

  return (
    <FilterContext.Provider value={filterState}>
      {children}
    </FilterContext.Provider>
  );
}

/**
 * Hook to access filter context
 * Must be used within a FilterProvider
 */
export function useFilterContext(): FilterContextValue {
  const context = useContext(FilterContext);

  if (!context) {
    throw new Error('useFilterContext must be used within a FilterProvider');
  }

  return context;
}

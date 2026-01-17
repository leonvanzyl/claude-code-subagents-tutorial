// =============================================================================
// CALENDAR PAGE
// =============================================================================

import { Suspense } from 'react';
import { CalendarView } from '../components/calendar/CalendarView';
import { CalendarViewMode } from '@/types/calendar';

interface CalendarPageProps {
  searchParams: {
    view?: string;
    date?: string;
  };
}

/**
 * Validate and parse view mode from URL
 */
function parseViewMode(view: string | undefined): CalendarViewMode {
  if (view === 'day' || view === 'week' || view === 'month') {
    return view;
  }
  return 'month'; // Default to month view
}

/**
 * Validate and parse date from URL
 */
function parseDate(date: string | undefined): string {
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    // Validate it's a real date
    const parsed = new Date(date);
    if (!isNaN(parsed.getTime())) {
      return date;
    }
  }
  // Default to today
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

/**
 * Calendar page component
 * Route: /calendar?view=month&date=2026-01-13
 */
export default function CalendarPage({ searchParams }: CalendarPageProps) {
  const initialView = parseViewMode(searchParams.view);
  const initialDate = parseDate(searchParams.date);

  return (
    <div className="h-full flex flex-col">
      <Suspense fallback={<CalendarSkeleton />}>
        <CalendarView
          initialView={initialView}
          initialDate={initialDate}
        />
      </Suspense>
    </div>
  );
}

/**
 * Loading skeleton for calendar
 */
function CalendarSkeleton() {
  return (
    <div className="h-full flex flex-col animate-pulse">
      {/* Header skeleton */}
      <div className="h-16 border-b border-gray-200 flex items-center justify-between px-4">
        <div className="h-8 w-48 bg-gray-200 rounded" />
        <div className="flex gap-2">
          <div className="h-8 w-24 bg-gray-200 rounded" />
          <div className="h-8 w-32 bg-gray-200 rounded" />
        </div>
      </div>
      {/* Grid skeleton */}
      <div className="flex-1 grid grid-cols-7 gap-px bg-gray-200 p-4">
        {Array.from({ length: 35 }).map((_, i) => (
          <div
            key={i}
            className="bg-white min-h-[100px]"
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Metadata for the calendar page
 */
export const metadata = {
  title: 'Calendar | Kanban Todo',
  description: 'View and manage your todos in a calendar view',
};

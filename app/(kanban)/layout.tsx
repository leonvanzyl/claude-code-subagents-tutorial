import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { TodoProvider } from '@/components/providers/TodoProvider';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { requireAuth } from '@/lib/auth-helpers';

export default async function KanbanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Protect all kanban routes - require authentication
  // This includes /board and /calendar routes
  try {
    await requireAuth();
  } catch {
    // User is not authenticated - redirect to sign-in page
    redirect('/sign-in');
  }

  return (
    <ErrorBoundary>
      <TodoProvider>
        <div className="min-h-screen bg-[--background]">
          <header role="banner" className="border-b-3 border-[--border-color] bg-[--background] shadow-brutal">
            <nav aria-label="Main navigation" className="container mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <h1 className="text-2xl font-black uppercase tracking-tight">
                    <span className="bg-primary px-2 py-1 text-white">Kanban</span> Todo
                  </h1>
                  <div className="flex gap-4">
                    <Link
                      href="/board"
                      className="font-bold text-foreground hover:text-primary transition-colors duration-200"
                      aria-label="Board view"
                    >
                      Board
                    </Link>
                    <Link
                      href="/calendar"
                      className="font-bold text-foreground hover:text-primary transition-colors duration-200"
                      aria-label="Calendar view"
                    >
                      Calendar
                    </Link>
                  </div>
                </div>
              </div>
            </nav>
          </header>
          <main role="main" className="w-full">
            {children}
          </main>
        </div>
      </TodoProvider>
    </ErrorBoundary>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KanbanBoard } from '@/components/kanban';
import { useTodos } from '@/components/providers/TodoProvider';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { useSession } from '@/lib/auth-client';

export default function BoardPage() {
  const { data: session, isPending: isAuthLoading } = useSession();
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);

  const {
    todos,
    isLoading,
    addTodo,
    updateTodo,
    deleteTodo,
    clearCompleted
  } = useTodos();

  // Authentication check
  useEffect(() => {
    if (!isAuthLoading) {
      if (!session) {
        // Redirect to sign-in if not authenticated
        router.push('/sign-in?redirect=/board');
      } else {
        setAuthChecked(true);
      }
    }
  }, [session, isAuthLoading, router]);

  // Show loading state while checking authentication
  if (isAuthLoading || !authChecked) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-primary mb-4" />
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  // Render board with error boundary
  return (
    <ErrorBoundary>
      <div className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Kanban Board
          </h1>
          <p className="text-gray-600">
            Organize your tasks by dragging them between columns
          </p>
        </div>

        <KanbanBoard
          todos={todos}
          onUpdateTodo={updateTodo}
          onDeleteTodo={deleteTodo}
          onAddTodo={addTodo}
          onClearCompleted={clearCompleted}
          isLoading={isLoading}
        />
      </div>
    </ErrorBoundary>
  );
}

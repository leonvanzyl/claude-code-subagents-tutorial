'use client';

import React, { createContext, useContext, useReducer, useCallback, useEffect, useState } from 'react';
import { Todo, CreateTodoInput, UpdateTodoInput } from '@/types/todo';
import { LocalTodoStorage } from '@/lib/storage/local-storage';

interface TodoState {
  todos: Todo[];
  isLoading: boolean;
  error: string | null;
}

type TodoAction =
  | { type: 'SET_TODOS'; payload: Todo[] }
  | { type: 'ADD_TODO'; payload: Todo }
  | { type: 'UPDATE_TODO'; payload: { id: string; updates: Partial<Todo> } }
  | { type: 'DELETE_TODO'; payload: string }
  | { type: 'MOVE_TODO'; payload: { id: string; updates: Partial<Todo> } }
  | { type: 'CLEAR_COMPLETED' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

interface TodoContextValue extends TodoState {
  addTodo: (input: Omit<Todo, 'id' | 'createdAt' | 'userId' | 'updatedAt' | 'order'>) => Promise<void>;
  updateTodo: (id: string, updates: Partial<Todo>) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  clearCompleted: () => Promise<void>;
  refreshTodos: () => Promise<void>;
}

const TodoContext = createContext<TodoContextValue | null>(null);

export const useTodos = () => {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error('useTodos must be used within TodoProvider');
  }
  return context;
};

function todoReducer(state: TodoState, action: TodoAction): TodoState {
  switch (action.type) {
    case 'SET_TODOS':
      return {
        ...state,
        todos: action.payload,
        isLoading: false,
        error: null
      };

    case 'ADD_TODO':
      return {
        ...state,
        todos: [...state.todos, action.payload],
        error: null
      };

    case 'UPDATE_TODO': {
      const { id, updates } = action.payload;
      return {
        ...state,
        todos: state.todos.map(todo =>
          todo.id === id ? { ...todo, ...updates, updatedAt: new Date() } : todo
        ),
        error: null
      };
    }

    case 'DELETE_TODO':
      return {
        ...state,
        todos: state.todos.filter(todo => todo.id !== action.payload),
        error: null
      };

    case 'MOVE_TODO': {
      const { id, updates } = action.payload;
      return {
        ...state,
        todos: state.todos.map(todo =>
          todo.id === id ? { ...todo, ...updates, updatedAt: new Date() } : todo
        ),
        error: null
      };
    }

    case 'CLEAR_COMPLETED':
      return {
        ...state,
        todos: state.todos.filter(todo => todo.status !== 'completed'),
        error: null
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false
      };

    default:
      return state;
  }
}

interface TodoProviderProps {
  children: React.ReactNode;
  initialTodos?: Todo[];
}

export function TodoProvider({ children, initialTodos = [] }: TodoProviderProps) {
  const [state, dispatch] = useReducer(todoReducer, {
    todos: initialTodos,
    isLoading: false,
    error: null
  });

  const [storage] = useState(() => new LocalTodoStorage());

  // Load todos on mount
  useEffect(() => {
    const loadTodos = async () => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        const todos = await storage.getAll();
        dispatch({ type: 'SET_TODOS', payload: todos });
      } catch (error) {
        console.error('Failed to load todos:', error);
        dispatch({ type: 'SET_ERROR', payload: 'Failed to load todos' });
      }
    };

    if (initialTodos.length === 0) {
      loadTodos();
    }
  }, [storage, initialTodos.length]);

  // Add todo
  const addTodo = useCallback(async (input: Omit<Todo, 'id' | 'createdAt' | 'userId' | 'updatedAt' | 'order'>) => {
    try {
      const createInput: CreateTodoInput = {
        title: input.title,
        description: input.description || undefined,
        status: input.status,
        priority: input.priority,
        category: input.category || undefined,
        dueDate: input.dueDate || undefined
      };
      const newTodo = await storage.create(createInput);
      dispatch({ type: 'ADD_TODO', payload: newTodo });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to add todo';
      console.error('Failed to add todo:', error);
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      // Don't re-throw - error state has been set
    }
  }, [storage]);

  // Update todo
  const updateTodo = useCallback(async (id: string, updates: Partial<Todo>) => {
    // Optimistically update UI
    dispatch({ type: 'UPDATE_TODO', payload: { id, updates } });

    try {
      const updateInput: UpdateTodoInput = {
        title: updates.title,
        description: updates.description,
        status: updates.status,
        priority: updates.priority,
        category: updates.category,
        dueDate: updates.dueDate,
        order: updates.order
      };
      await storage.update(id, updateInput);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update todo';
      console.error('Failed to update todo:', error);

      // Rollback the optimistic update by refreshing from storage
      try {
        const todos = await storage.getAll();
        dispatch({ type: 'SET_TODOS', payload: todos });
      } catch (refreshError) {
        console.error('Failed to refresh after update error:', refreshError);
      }

      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      // Don't re-throw - error state has been set
    }
  }, [storage]);

  // Delete todo
  const deleteTodo = useCallback(async (id: string) => {
    // Store the todo for potential rollback
    const todoToDelete = state.todos.find(t => t.id === id);

    // Optimistically remove from UI
    dispatch({ type: 'DELETE_TODO', payload: id });

    try {
      await storage.delete(id);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete todo';
      console.error('Failed to delete todo:', error);

      // Rollback by re-adding the todo if we have it
      if (todoToDelete) {
        dispatch({ type: 'ADD_TODO', payload: todoToDelete });
      }

      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      // Don't re-throw - error state has been set
    }
  }, [storage, state.todos]);

  // Clear completed todos
  const clearCompleted = useCallback(async () => {
    // Store completed todos for potential rollback
    const completedTodos = state.todos.filter(t => t.status === 'completed');

    // Optimistically clear from UI
    dispatch({ type: 'CLEAR_COMPLETED' });

    try {
      await storage.deleteCompleted();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to clear completed todos';
      console.error('Failed to clear completed todos:', error);

      // Rollback by re-adding completed todos
      completedTodos.forEach(todo => {
        dispatch({ type: 'ADD_TODO', payload: todo });
      });

      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      // Don't re-throw - error state has been set
    }
  }, [storage, state.todos]);

  // Refresh todos
  const refreshTodos = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const todos = await storage.getAll();
      dispatch({ type: 'SET_TODOS', payload: todos });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to refresh todos';
      console.error('Failed to refresh todos:', error);
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      // Don't re-throw - error state has been set
    }
  }, [storage]);

  const value: TodoContextValue = {
    ...state,
    addTodo,
    updateTodo,
    deleteTodo,
    clearCompleted,
    refreshTodos
  };

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

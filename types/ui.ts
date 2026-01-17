// types/ui.ts

import type { TodoStatus } from './todo';

/**
 * Modal state
 */
export interface ModalState {
  isOpen: boolean;
  mode: 'create' | 'edit';
  todoId?: string;
  defaultStatus?: TodoStatus;
}

/**
 * Drag and drop state
 */
export interface DragState {
  isDragging: boolean;
  draggedTodoId: string | null;
  sourceColumn: TodoStatus | null;
  targetColumn: TodoStatus | null;
}

/**
 * Toast notification
 */
export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
  duration?: number;
}

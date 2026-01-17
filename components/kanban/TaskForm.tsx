'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Todo, TodoPriority, TodoCategory, TodoStatus } from '@/types/todo';

interface TaskFormProps {
  initialData?: Partial<Todo>;
  onSubmit: (data: Omit<Todo, 'id' | 'createdAt' | 'status' | 'userId' | 'updatedAt' | 'order'>) => void;
  onCancel: () => void;
  defaultStatus?: TodoStatus;
  isCompact?: boolean;
}

interface FormData {
  title: string;
  description: string;
  priority: TodoPriority;
  category: TodoCategory | null;
  dueDate: string;
}

interface FormErrors {
  title?: string;
  dueDate?: string;
}

const PRIORITIES: { value: TodoPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' }
];

const CATEGORIES: { value: TodoCategory; label: string; icon: string }[] = [
  { value: 'work', label: 'Work', icon: '💼' },
  { value: 'personal', label: 'Personal', icon: '👤' },
  { value: 'health', label: 'Health', icon: '❤️' },
  { value: 'finance', label: 'Finance', icon: '💰' },
  { value: 'other', label: 'Other', icon: '📌' }
];

export default function TaskForm({
  initialData,
  onSubmit,
  onCancel,
  isCompact = false
}: TaskFormProps) {
  const [formData, setFormData] = useState<FormData>({
    title: initialData?.title || '',
    description: initialData?.description || '',
    priority: initialData?.priority || 'medium',
    category: initialData?.category || null,
    dueDate: initialData?.dueDate ? new Date(initialData.dueDate).toISOString().split('T')[0] : ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  // Focus title input on mount
  useEffect(() => {
    titleInputRef.current?.focus();
  }, []);

  // Validate form
  const validate = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    } else if (formData.title.trim().length > 100) {
      newErrors.title = 'Title must be less than 100 characters';
    }

    if (formData.dueDate) {
      const date = new Date(formData.dueDate);
      if (isNaN(date.getTime())) {
        newErrors.dueDate = 'Invalid date format';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  // Handle input change
  const handleChange = useCallback((
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value === '' ? null : value }));

    // Clear error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  }, [errors]);

  // Handle form submit
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      onSubmit({
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        priority: formData.priority,
        category: formData.category,
        dueDate: formData.dueDate ? new Date(formData.dueDate) : null
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, validate, onSubmit]);

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onCancel();
    }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit(e);
    }
  }, [onCancel, handleSubmit]);

  // Get today's date for min date attribute
  const today = new Date().toISOString().split('T')[0];

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      className={`space-y-4 ${isCompact ? 'space-y-3' : ''}`}
    >
      {/* Title Field */}
      <div>
        <label
          htmlFor="title"
          className={`block font-medium text-gray-700 mb-1 ${isCompact ? 'text-sm' : ''}`}
        >
          Title <span className="text-red-500">*</span>
        </label>
        <input
          ref={titleInputRef}
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="What needs to be done?"
          className={`
            w-full rounded-lg px-3 py-2 text-gray-900
            placeholder:text-gray-400
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            transition-colors duration-200
            ${errors.title
              ? 'border-2 border-red-600 bg-red-50 focus:ring-red-500'
              : 'border border-gray-300 hover:border-gray-400'
            }
            ${isCompact ? 'text-sm py-1.5' : ''}
          `}
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? 'title-error' : undefined}
        />
        {errors.title && (
          <div id="title-error" className="mt-1 flex items-center gap-1 text-sm text-red-600" role="alert">
            <svg
              className="w-4 h-4 flex-shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span>{errors.title}</span>
          </div>
        )}
      </div>

      {/* Description Field */}
      <div>
        <label
          htmlFor="description"
          className={`block font-medium text-gray-700 mb-1 ${isCompact ? 'text-sm' : ''}`}
        >
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Add more details..."
          rows={isCompact ? 2 : 3}
          className={`
            w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900
            placeholder:text-gray-400
            hover:border-gray-400
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            transition-colors duration-200 resize-none
            ${isCompact ? 'text-sm py-1.5' : ''}
          `}
        />
      </div>

      {/* Priority and Category Row */}
      <div className={`grid gap-4 ${isCompact ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {/* Priority Field */}
        <div>
          <label
            htmlFor="priority"
            className={`block font-medium text-gray-700 mb-1 ${isCompact ? 'text-sm' : ''}`}
          >
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className={`
              w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900
              hover:border-gray-400
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              transition-colors duration-200 bg-white
              ${isCompact ? 'text-sm py-1.5' : ''}
            `}
          >
            {PRIORITIES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Category Field */}
        <div>
          <label
            htmlFor="category"
            className={`block font-medium text-gray-700 mb-1 ${isCompact ? 'text-sm' : ''}`}
          >
            Category
          </label>
          <select
            id="category"
            name="category"
            value={formData.category || ''}
            onChange={handleChange}
            className={`
              w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900
              hover:border-gray-400
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              transition-colors duration-200 bg-white
              ${isCompact ? 'text-sm py-1.5' : ''}
            `}
          >
            <option value="">No category</option>
            {CATEGORIES.map(({ value, label, icon }) => (
              <option key={value} value={value}>
                {icon} {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Due Date Field */}
      <div>
        <label
          htmlFor="dueDate"
          className={`block font-medium text-gray-700 mb-1 ${isCompact ? 'text-sm' : ''}`}
        >
          Due Date
        </label>
        <input
          type="date"
          id="dueDate"
          name="dueDate"
          value={formData.dueDate}
          onChange={handleChange}
          min={today}
          className={`
            w-full rounded-lg px-3 py-2 text-gray-900
            hover:border-gray-400
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            transition-colors duration-200
            ${errors.dueDate
              ? 'border-2 border-red-600 bg-red-50 focus:ring-red-500'
              : 'border border-gray-300'
            }
            ${isCompact ? 'text-sm py-1.5' : ''}
          `}
          aria-invalid={!!errors.dueDate}
          aria-describedby={errors.dueDate ? 'dueDate-error' : undefined}
        />
        {errors.dueDate && (
          <div id="dueDate-error" className="mt-1 flex items-center gap-1 text-sm text-red-600" role="alert">
            <svg
              className="w-4 h-4 flex-shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span>{errors.dueDate}</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className={`flex justify-end gap-3 pt-2 ${isCompact ? 'pt-1' : ''}`}>
        <button
          type="button"
          onClick={onCancel}
          className={`
            px-4 py-2 rounded-lg font-medium
            text-gray-700 bg-gray-100 hover:bg-gray-200
            focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2
            transition-colors duration-200
            ${isCompact ? 'px-3 py-1.5 text-sm' : ''}
          `}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`
            px-4 py-2 rounded-lg font-medium
            text-white bg-blue-600 hover:bg-blue-700
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
            transition-colors duration-200
            disabled:opacity-50 disabled:cursor-not-allowed
            ${isCompact ? 'px-3 py-1.5 text-sm' : ''}
          `}
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12" cy="12" r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Saving...
            </span>
          ) : initialData ? 'Update Task' : 'Add Task'}
        </button>
      </div>

      {/* Keyboard Shortcut Hint */}
      {!isCompact && (
        <p className="text-xs text-gray-400 text-center">
          Press <kbd className="px-1.5 py-0.5 rounded bg-gray-100 font-mono">Cmd+Enter</kbd> to save,
          <kbd className="px-1.5 py-0.5 rounded bg-gray-100 font-mono ml-1">Esc</kbd> to cancel
        </p>
      )}
    </form>
  );
}

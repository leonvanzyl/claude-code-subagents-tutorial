# UI Components Specification

## Overview

This document specifies all reusable UI components for the Kanban To-Do application. Each component follows Neo-Brutalism design principles with consistent styling, full TypeScript support, and accessibility compliance.

### Design System Variables

```css
:root {
  /* Borders */
  --border-width: 3px;
  --border-color: #1a1a1a;
  --border-radius: 0;

  /* Shadows */
  --shadow-offset: 4px;
  --shadow-color: #1a1a1a;

  /* Colors */
  --primary: #ff6b6b;
  --primary-hover: #ff5252;
  --secondary: #4ecdc4;
  --secondary-hover: #3dbdb5;
  --accent-yellow: #ffe66d;
  --accent-purple: #95e1d3;
  --accent-blue: #a8d8ea;
  --danger: #ff4757;
  --danger-hover: #ff3344;

  /* Backgrounds */
  --bg-white: #ffffff;
  --bg-light: #f8f9fa;
  --bg-dark: #1a1a1a;

  /* Text */
  --text-primary: #1a1a1a;
  --text-secondary: #6c757d;
  --text-white: #ffffff;

  /* Transitions */
  --transition-fast: 150ms ease;
  --transition-normal: 200ms ease;
}
```

---

## 1. Button Component

### File: `src/components/ui/Button.tsx`

### TypeScript Interface

```typescript
import { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style variant */
  variant?: ButtonVariant;
  /** Button size */
  size?: ButtonSize;
  /** Full width button */
  fullWidth?: boolean;
  /** Loading state - shows spinner and disables button */
  isLoading?: boolean;
  /** Loading text to display (defaults to "Loading...") */
  loadingText?: string;
  /** Icon to display before text */
  leftIcon?: ReactNode;
  /** Icon to display after text */
  rightIcon?: ReactNode;
  /** Button content */
  children: ReactNode;
}
```

### Implementation

```typescript
import React, { forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  // Base styles
  [
    'inline-flex items-center justify-center',
    'font-bold uppercase tracking-wide',
    'border-[3px] border-[--border-color]',
    'shadow-[4px_4px_0_0_var(--shadow-color)]',
    'transition-all duration-150 ease-in-out',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-[4px_4px_0_0_var(--shadow-color)]',
    'hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--shadow-color)]',
    'active:translate-x-[4px] active:translate-y-[4px] active:shadow-none',
  ],
  {
    variants: {
      variant: {
        primary: [
          'bg-[--primary] text-white',
          'hover:bg-[--primary-hover]',
          'focus-visible:ring-[--primary]',
        ],
        secondary: [
          'bg-[--secondary] text-[--text-primary]',
          'hover:bg-[--secondary-hover]',
          'focus-visible:ring-[--secondary]',
        ],
        outline: [
          'bg-white text-[--text-primary]',
          'hover:bg-[--bg-light]',
          'focus-visible:ring-[--border-color]',
        ],
        danger: [
          'bg-[--danger] text-white',
          'hover:bg-[--danger-hover]',
          'focus-visible:ring-[--danger]',
        ],
      },
      size: {
        sm: 'px-3 py-1.5 text-xs gap-1.5',
        md: 'px-4 py-2 text-sm gap-2',
        lg: 'px-6 py-3 text-base gap-2.5',
      },
      fullWidth: {
        true: 'w-full',
        false: 'w-auto',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      fullWidth: false,
    },
  }
);

const LoadingSpinner: React.FC<{ size: ButtonSize }> = ({ size }) => {
  const sizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <svg
      className={cn('animate-spin', sizeClasses[size])}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      isLoading = false,
      loadingText = 'Loading...',
      leftIcon,
      rightIcon,
      children,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, fullWidth }), className)}
        disabled={isDisabled}
        aria-busy={isLoading}
        aria-disabled={isDisabled}
        {...props}
      >
        {isLoading ? (
          <>
            <LoadingSpinner size={size} />
            <span>{loadingText}</span>
          </>
        ) : (
          <>
            {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
            <span>{children}</span>
            {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { buttonVariants };
```

### CSS Module (Optional Enhancement)

```css
/* src/components/ui/Button.module.css */
.button {
  --shadow-offset-x: 4px;
  --shadow-offset-y: 4px;
}

.button:hover:not(:disabled) {
  --shadow-offset-x: 2px;
  --shadow-offset-y: 2px;
  transform: translate(2px, 2px);
}

.button:active:not(:disabled) {
  --shadow-offset-x: 0px;
  --shadow-offset-y: 0px;
  transform: translate(4px, 4px);
}

@media (prefers-reduced-motion: reduce) {
  .button {
    transition: none;
  }

  .button:hover:not(:disabled),
  .button:active:not(:disabled) {
    transform: none;
  }
}
```

### Usage Examples

```tsx
import { Button } from '@/components/ui/Button';
import { PlusIcon, TrashIcon, CheckIcon } from '@heroicons/react/24/solid';

// Basic variants
<Button variant="primary">Add Task</Button>
<Button variant="secondary">Save Draft</Button>
<Button variant="outline">Cancel</Button>
<Button variant="danger">Delete</Button>

// Sizes
<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>

// With icons
<Button leftIcon={<PlusIcon className="w-4 h-4" />}>
  New Task
</Button>

<Button rightIcon={<CheckIcon className="w-4 h-4" />}>
  Complete
</Button>

// Loading state
<Button isLoading loadingText="Saving...">
  Save Task
</Button>

// Full width
<Button fullWidth variant="primary">
  Create Board
</Button>

// Disabled
<Button disabled>Unavailable</Button>

// Custom className
<Button className="mt-4" variant="secondary">
  Custom Styled
</Button>

// With onClick handler
<Button
  variant="danger"
  onClick={() => handleDelete(taskId)}
  leftIcon={<TrashIcon className="w-4 h-4" />}
>
  Delete Task
</Button>
```

### Accessibility Considerations

| Feature | Implementation |
|---------|----------------|
| Keyboard Navigation | Native `<button>` element provides Enter/Space activation |
| Focus Indicator | Visible focus ring with `focus-visible:ring-2` |
| Disabled State | Uses both `disabled` attribute and `aria-disabled` |
| Loading State | `aria-busy="true"` announces loading to screen readers |
| Color Contrast | All variants meet WCAG 2.1 AA contrast requirements |
| Reduced Motion | Respects `prefers-reduced-motion` media query |
| Screen Reader | Loading spinner hidden with `aria-hidden="true"` |

---

## 2. Modal Component

### File: `src/components/ui/Modal.tsx`

### TypeScript Interface

```typescript
import { ReactNode } from 'react';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface ModalProps {
  /** Controls modal visibility */
  isOpen: boolean;
  /** Callback when modal requests to close */
  onClose: () => void;
  /** Modal title displayed in header */
  title?: string;
  /** Modal description for accessibility */
  description?: string;
  /** Modal content */
  children: ReactNode;
  /** Modal width size */
  size?: ModalSize;
  /** Show close button in header */
  showCloseButton?: boolean;
  /** Close modal on backdrop click */
  closeOnBackdropClick?: boolean;
  /** Close modal on Escape key */
  closeOnEscape?: boolean;
  /** Footer content (typically action buttons) */
  footer?: ReactNode;
  /** Initial element to focus when modal opens */
  initialFocusRef?: React.RefObject<HTMLElement>;
  /** Element to focus when modal closes */
  finalFocusRef?: React.RefObject<HTMLElement>;
  /** Additional className for modal content */
  className?: string;
  /** Prevent body scroll when modal is open */
  preventScroll?: boolean;
}

export interface ModalHeaderProps {
  children: ReactNode;
  onClose?: () => void;
  showCloseButton?: boolean;
}

export interface ModalBodyProps {
  children: ReactNode;
  className?: string;
}

export interface ModalFooterProps {
  children: ReactNode;
  className?: string;
}
```

### Implementation

```typescript
import React, {
  useEffect,
  useRef,
  useCallback,
  createContext,
  useContext,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { XMarkIcon } from '@heroicons/react/24/solid';

// Context for modal state
interface ModalContextValue {
  onClose: () => void;
  titleId: string;
  descriptionId: string;
}

const ModalContext = createContext<ModalContextValue | null>(null);

const useModalContext = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('Modal compound components must be used within Modal');
  }
  return context;
};

// Focus trap hook
const useFocusTrap = (
  isOpen: boolean,
  modalRef: React.RefObject<HTMLDivElement>,
  initialFocusRef?: React.RefObject<HTMLElement>
) => {
  useEffect(() => {
    if (!isOpen || !modalRef.current) return;

    const modal = modalRef.current;
    const focusableElements = modal.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    // Focus initial element or first focusable
    const elementToFocus = initialFocusRef?.current || firstElement;
    elementToFocus?.focus();

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    modal.addEventListener('keydown', handleTabKey);
    return () => modal.removeEventListener('keydown', handleTabKey);
  }, [isOpen, modalRef, initialFocusRef]);
};

// Lock body scroll hook
const useBodyScrollLock = (isOpen: boolean, preventScroll: boolean) => {
  useEffect(() => {
    if (!preventScroll) return;

    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      const originalPaddingRight = document.body.style.paddingRight;
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = `${scrollbarWidth}px`;

      return () => {
        document.body.style.overflow = originalOverflow;
        document.body.style.paddingRight = originalPaddingRight;
      };
    }
  }, [isOpen, preventScroll]);
};

// Size variants
const sizeClasses: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-[calc(100vw-2rem)] max-h-[calc(100vh-2rem)]',
};

// Compound Components
export const ModalHeader: React.FC<ModalHeaderProps> = ({
  children,
  onClose,
  showCloseButton = true,
}) => {
  const { onClose: contextOnClose, titleId } = useModalContext();
  const handleClose = onClose || contextOnClose;

  return (
    <div className="flex items-center justify-between p-4 border-b-[3px] border-[--border-color] bg-[--accent-yellow]">
      <h2
        id={titleId}
        className="text-lg font-bold uppercase tracking-wide text-[--text-primary]"
      >
        {children}
      </h2>
      {showCloseButton && (
        <button
          type="button"
          onClick={handleClose}
          className={cn(
            'p-1 border-[3px] border-[--border-color] bg-white',
            'shadow-[2px_2px_0_0_var(--shadow-color)]',
            'hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0_0_var(--shadow-color)]',
            'active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
            'transition-all duration-150',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-[--primary]'
          )}
          aria-label="Close modal"
        >
          <XMarkIcon className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

export const ModalBody: React.FC<ModalBodyProps> = ({ children, className }) => {
  const { descriptionId } = useModalContext();

  return (
    <div
      id={descriptionId}
      className={cn('p-4 overflow-y-auto', className)}
    >
      {children}
    </div>
  );
};

export const ModalFooter: React.FC<ModalFooterProps> = ({ children, className }) => {
  return (
    <div
      className={cn(
        'flex items-center justify-end gap-3 p-4',
        'border-t-[3px] border-[--border-color] bg-[--bg-light]',
        className
      )}
    >
      {children}
    </div>
  );
};

// Main Modal Component
export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'md',
  showCloseButton = true,
  closeOnBackdropClick = true,
  closeOnEscape = true,
  footer,
  initialFocusRef,
  finalFocusRef,
  className,
  preventScroll = true,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);
  const titleId = useRef(`modal-title-${Math.random().toString(36).substr(2, 9)}`);
  const descriptionId = useRef(`modal-desc-${Math.random().toString(36).substr(2, 9)}`);

  // Store previously focused element
  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement;
    }
  }, [isOpen]);

  // Return focus on close
  useEffect(() => {
    if (!isOpen && previousActiveElement.current) {
      const elementToFocus = finalFocusRef?.current || previousActiveElement.current;
      elementToFocus?.focus();
    }
  }, [isOpen, finalFocusRef]);

  // Focus trap
  useFocusTrap(isOpen, modalRef, initialFocusRef);

  // Body scroll lock
  useBodyScrollLock(isOpen, preventScroll);

  // Escape key handler
  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (closeOnEscape && e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    },
    [closeOnEscape, onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, handleEscape]);

  // Backdrop click handler
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (closeOnBackdropClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <ModalContext.Provider
      value={{
        onClose,
        titleId: titleId.current,
        descriptionId: descriptionId.current,
      }}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={handleBackdropClick}
        aria-hidden="true"
      >
        {/* Modal Container */}
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId.current : undefined}
          aria-describedby={description ? descriptionId.current : undefined}
          className={cn(
            'relative w-full bg-white',
            'border-[3px] border-[--border-color]',
            'shadow-[8px_8px_0_0_var(--shadow-color)]',
            'animate-in zoom-in-95 slide-in-from-bottom-4 duration-200',
            sizeClasses[size],
            className
          )}
        >
          {/* Default header if title provided */}
          {title && (
            <ModalHeader showCloseButton={showCloseButton}>
              {title}
            </ModalHeader>
          )}

          {/* Children (can include custom ModalHeader, ModalBody, ModalFooter) */}
          {children}

          {/* Default footer if provided */}
          {footer && <ModalFooter>{footer}</ModalFooter>}
        </div>
      </div>
    </ModalContext.Provider>
  );

  return createPortal(modalContent, document.body);
};

// Attach compound components
Modal.displayName = 'Modal';
```

### Usage Examples

```tsx
import { useState, useRef } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

// Basic usage with title prop
function BasicModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Modal</Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Create New Task"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary">Create Task</Button>
          </>
        }
      >
        <ModalBody>
          <p>Enter the details for your new task.</p>
          {/* Form fields here */}
        </ModalBody>
      </Modal>
    </>
  );
}

// Compound components usage
function CompoundModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} size="lg">
      <ModalHeader>Edit Task Details</ModalHeader>
      <ModalBody className="space-y-4">
        <div>
          <label className="block font-bold uppercase text-sm mb-1">
            Task Title
          </label>
          <input
            type="text"
            className="w-full p-2 border-[3px] border-[--border-color]"
          />
        </div>
        <div>
          <label className="block font-bold uppercase text-sm mb-1">
            Description
          </label>
          <textarea
            rows={4}
            className="w-full p-2 border-[3px] border-[--border-color]"
          />
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" onClick={() => setIsOpen(false)}>
          Cancel
        </Button>
        <Button variant="primary">Save Changes</Button>
      </ModalFooter>
    </Modal>
  );
}

// With initial focus
function FocusedModal() {
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      title="Quick Add Task"
      initialFocusRef={inputRef}
    >
      <ModalBody>
        <input
          ref={inputRef}
          type="text"
          placeholder="What needs to be done?"
          className="w-full p-2 border-[3px] border-[--border-color]"
        />
      </ModalBody>
    </Modal>
  );
}

// Confirmation dialog
function ConfirmationModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    await deleteTask();
    setIsDeleting(false);
    setIsOpen(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      title="Delete Task"
      size="sm"
      closeOnBackdropClick={!isDeleting}
      closeOnEscape={!isDeleting}
    >
      <ModalBody>
        <p>Are you sure you want to delete this task? This action cannot be undone.</p>
      </ModalBody>
      <ModalFooter>
        <Button
          variant="outline"
          onClick={() => setIsOpen(false)}
          disabled={isDeleting}
        >
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={handleDelete}
          isLoading={isDeleting}
          loadingText="Deleting..."
        >
          Delete
        </Button>
      </ModalFooter>
    </Modal>
  );
}
```

### Accessibility Considerations

| Feature | Implementation |
|---------|----------------|
| Focus Trap | Tab navigation cycles within modal boundaries |
| Focus Restore | Returns focus to trigger element on close |
| Escape Key | Closes modal (configurable via `closeOnEscape`) |
| ARIA Attributes | `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby` |
| Portal Rendering | Renders at document root for proper stacking |
| Backdrop | Click to dismiss (configurable) with visual separation |
| Scroll Lock | Prevents background scroll when modal is open |
| Keyboard Navigation | Full keyboard support for all interactive elements |
| Screen Reader | Proper heading structure and descriptions |

---

## 3. Badge Component

### File: `src/components/ui/Badge.tsx`

### TypeScript Interface

```typescript
import { HTMLAttributes, ReactNode } from 'react';

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

export type BadgeSize = 'sm' | 'md' | 'lg';

export type PriorityLevel = 'low' | 'medium' | 'high' | 'urgent';

export type CategoryType =
  | 'work'
  | 'personal'
  | 'health'
  | 'finance'
  | 'education'
  | 'social'
  | 'other';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Visual style variant */
  variant?: BadgeVariant;
  /** Badge size */
  size?: BadgeSize;
  /** Show dot indicator */
  showDot?: boolean;
  /** Dot color (defaults to variant color) */
  dotColor?: string;
  /** Make badge removable */
  removable?: boolean;
  /** Callback when remove button is clicked */
  onRemove?: () => void;
  /** Badge content */
  children: ReactNode;
}

export interface PriorityBadgeProps extends Omit<BadgeProps, 'variant' | 'children'> {
  /** Priority level */
  priority: PriorityLevel;
  /** Show priority icon */
  showIcon?: boolean;
}

export interface CategoryBadgeProps extends Omit<BadgeProps, 'variant' | 'children'> {
  /** Category type */
  category: CategoryType;
  /** Custom category label */
  label?: string;
  /** Show category icon */
  showIcon?: boolean;
}
```

### Implementation

```typescript
import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { XMarkIcon } from '@heroicons/react/24/solid';
import {
  FlagIcon,
  ExclamationTriangleIcon,
  BriefcaseIcon,
  UserIcon,
  HeartIcon,
  BanknotesIcon,
  AcademicCapIcon,
  UsersIcon,
  TagIcon,
} from '@heroicons/react/24/outline';

const badgeVariants = cva(
  [
    'inline-flex items-center gap-1.5',
    'font-bold uppercase tracking-wide',
    'border-[2px] border-[--border-color]',
    'shadow-[2px_2px_0_0_var(--shadow-color)]',
  ],
  {
    variants: {
      variant: {
        default: 'bg-[--bg-light] text-[--text-primary]',
        primary: 'bg-[--primary] text-white',
        secondary: 'bg-[--secondary] text-[--text-primary]',
        success: 'bg-green-400 text-[--text-primary]',
        warning: 'bg-[--accent-yellow] text-[--text-primary]',
        danger: 'bg-[--danger] text-white',
        info: 'bg-[--accent-blue] text-[--text-primary]',
      },
      size: {
        sm: 'px-1.5 py-0.5 text-[10px]',
        md: 'px-2 py-1 text-xs',
        lg: 'px-3 py-1.5 text-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

// Priority color mapping
const priorityConfig: Record<
  PriorityLevel,
  { variant: BadgeVariant; label: string; icon: typeof FlagIcon }
> = {
  low: { variant: 'info', label: 'Low', icon: FlagIcon },
  medium: { variant: 'warning', label: 'Medium', icon: FlagIcon },
  high: { variant: 'primary', label: 'High', icon: FlagIcon },
  urgent: { variant: 'danger', label: 'Urgent', icon: ExclamationTriangleIcon },
};

// Category color mapping
const categoryConfig: Record<
  CategoryType,
  { variant: BadgeVariant; label: string; icon: typeof TagIcon }
> = {
  work: { variant: 'primary', label: 'Work', icon: BriefcaseIcon },
  personal: { variant: 'secondary', label: 'Personal', icon: UserIcon },
  health: { variant: 'success', label: 'Health', icon: HeartIcon },
  finance: { variant: 'warning', label: 'Finance', icon: BanknotesIcon },
  education: { variant: 'info', label: 'Education', icon: AcademicCapIcon },
  social: { variant: 'default', label: 'Social', icon: UsersIcon },
  other: { variant: 'default', label: 'Other', icon: TagIcon },
};

// Base Badge Component
export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'md',
  showDot = false,
  dotColor,
  removable = false,
  onRemove,
  children,
  className,
  ...props
}) => {
  const dotSizes = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  };

  const iconSizes = {
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-3.5 h-3.5',
  };

  return (
    <span
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    >
      {showDot && (
        <span
          className={cn(
            'rounded-full flex-shrink-0',
            dotSizes[size],
            dotColor ? '' : 'bg-current'
          )}
          style={dotColor ? { backgroundColor: dotColor } : undefined}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
      {removable && onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className={cn(
            'flex-shrink-0 hover:opacity-70 transition-opacity',
            'focus:outline-none focus-visible:ring-1 focus-visible:ring-current rounded-sm'
          )}
          aria-label={`Remove ${children}`}
        >
          <XMarkIcon className={iconSizes[size]} />
        </button>
      )}
    </span>
  );
};

// Priority Badge Component
export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  showIcon = true,
  size = 'md',
  className,
  ...props
}) => {
  const config = priorityConfig[priority];
  const Icon = config.icon;

  const iconSizes = {
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-3.5 h-3.5',
  };

  return (
    <Badge
      variant={config.variant}
      size={size}
      className={className}
      aria-label={`Priority: ${config.label}`}
      {...props}
    >
      {showIcon && <Icon className={cn(iconSizes[size], 'flex-shrink-0')} />}
      {config.label}
    </Badge>
  );
};

// Category Badge Component
export const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  category,
  label,
  showIcon = true,
  size = 'md',
  className,
  ...props
}) => {
  const config = categoryConfig[category];
  const Icon = config.icon;
  const displayLabel = label || config.label;

  const iconSizes = {
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-3.5 h-3.5',
  };

  return (
    <Badge
      variant={config.variant}
      size={size}
      className={className}
      aria-label={`Category: ${displayLabel}`}
      {...props}
    >
      {showIcon && <Icon className={cn(iconSizes[size], 'flex-shrink-0')} />}
      {displayLabel}
    </Badge>
  );
};

Badge.displayName = 'Badge';
PriorityBadge.displayName = 'PriorityBadge';
CategoryBadge.displayName = 'CategoryBadge';

export { badgeVariants };
```

### Usage Examples

```tsx
import { Badge, PriorityBadge, CategoryBadge } from '@/components/ui/Badge';

// Basic badges
<Badge>Default</Badge>
<Badge variant="primary">Primary</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="success">Complete</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="danger">Overdue</Badge>
<Badge variant="info">Info</Badge>

// Sizes
<Badge size="sm">Small</Badge>
<Badge size="md">Medium</Badge>
<Badge size="lg">Large</Badge>

// With dot indicator
<Badge showDot variant="success">Active</Badge>
<Badge showDot dotColor="#ff6b6b">Custom Dot</Badge>

// Removable badge
<Badge
  removable
  onRemove={() => handleRemove(tagId)}
  variant="secondary"
>
  Feature
</Badge>

// Priority badges
<PriorityBadge priority="low" />
<PriorityBadge priority="medium" />
<PriorityBadge priority="high" />
<PriorityBadge priority="urgent" />
<PriorityBadge priority="high" showIcon={false} />

// Category badges
<CategoryBadge category="work" />
<CategoryBadge category="personal" />
<CategoryBadge category="health" />
<CategoryBadge category="finance" />
<CategoryBadge category="education" />
<CategoryBadge category="social" />
<CategoryBadge category="other" label="Custom Label" />

// In a task card context
function TaskCard({ task }) {
  return (
    <div className="p-4 border-[3px] border-[--border-color]">
      <h3>{task.title}</h3>
      <div className="flex gap-2 mt-2">
        <PriorityBadge priority={task.priority} size="sm" />
        <CategoryBadge category={task.category} size="sm" />
      </div>
    </div>
  );
}
```

### Accessibility Considerations

| Feature | Implementation |
|---------|----------------|
| Semantic HTML | Uses `<span>` for non-interactive, `<button>` for removable |
| ARIA Labels | `aria-label` on priority and category badges for context |
| Color Independence | Icons and text provide meaning beyond color alone |
| Focus Indicator | Remove button has visible focus ring |
| Screen Reader | Dot indicator hidden with `aria-hidden="true"` |
| Keyboard | Remove button accessible via Tab navigation |

---

## 4. Toggle Component

### File: `src/components/ui/Toggle.tsx`

### TypeScript Interface

```typescript
import { ReactNode } from 'react';

export interface ToggleOption<T extends string> {
  /** Unique value for the option */
  value: T;
  /** Display label */
  label: string;
  /** Optional icon */
  icon?: ReactNode;
  /** Disabled state for individual option */
  disabled?: boolean;
  /** Aria label for accessibility */
  ariaLabel?: string;
}

export interface ToggleProps<T extends string> {
  /** Array of toggle options */
  options: ToggleOption<T>[];
  /** Currently selected value */
  value: T;
  /** Callback when selection changes */
  onChange: (value: T) => void;
  /** Toggle size */
  size?: 'sm' | 'md' | 'lg';
  /** Full width toggle */
  fullWidth?: boolean;
  /** Disabled state for entire toggle */
  disabled?: boolean;
  /** Name for form association */
  name?: string;
  /** Additional className */
  className?: string;
  /** Aria label for the toggle group */
  ariaLabel?: string;
}

// View toggle specific types
export type ViewType = 'day' | 'week' | 'month';

export interface ViewToggleProps {
  /** Currently selected view */
  value: ViewType;
  /** Callback when view changes */
  onChange: (value: ViewType) => void;
  /** Toggle size */
  size?: 'sm' | 'md' | 'lg';
  /** Additional className */
  className?: string;
}
```

### Implementation

```typescript
import React, { useId, useCallback, KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';
import {
  CalendarIcon,
  CalendarDaysIcon,
  TableCellsIcon,
} from '@heroicons/react/24/outline';

const sizeClasses = {
  sm: {
    container: 'p-0.5',
    button: 'px-2 py-1 text-xs gap-1',
    icon: 'w-3 h-3',
  },
  md: {
    container: 'p-1',
    button: 'px-3 py-1.5 text-sm gap-1.5',
    icon: 'w-4 h-4',
  },
  lg: {
    container: 'p-1.5',
    button: 'px-4 py-2 text-base gap-2',
    icon: 'w-5 h-5',
  },
};

export function Toggle<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  fullWidth = false,
  disabled = false,
  name,
  className,
  ariaLabel,
}: ToggleProps<T>) {
  const groupId = useId();
  const sizes = sizeClasses[size];

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      const enabledOptions = options.filter((opt) => !opt.disabled);
      const currentIndex = enabledOptions.findIndex((opt) => opt.value === value);

      let newIndex: number | null = null;

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          newIndex = (currentIndex + 1) % enabledOptions.length;
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          newIndex = currentIndex - 1 < 0 ? enabledOptions.length - 1 : currentIndex - 1;
          break;
        case 'Home':
          e.preventDefault();
          newIndex = 0;
          break;
        case 'End':
          e.preventDefault();
          newIndex = enabledOptions.length - 1;
          break;
      }

      if (newIndex !== null) {
        onChange(enabledOptions[newIndex].value);
      }
    },
    [options, value, onChange]
  );

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel || 'Toggle selection'}
      className={cn(
        'inline-flex',
        'border-[3px] border-[--border-color] bg-[--bg-light]',
        'shadow-[4px_4px_0_0_var(--shadow-color)]',
        fullWidth && 'w-full',
        disabled && 'opacity-50 cursor-not-allowed',
        sizes.container,
        className
      )}
      onKeyDown={handleKeyDown}
    >
      {options.map((option) => {
        const isSelected = value === option.value;
        const isDisabled = disabled || option.disabled;
        const optionId = `${groupId}-${option.value}`;

        return (
          <button
            key={option.value}
            id={optionId}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={option.ariaLabel || option.label}
            tabIndex={isSelected ? 0 : -1}
            disabled={isDisabled}
            onClick={() => !isDisabled && onChange(option.value)}
            className={cn(
              'inline-flex items-center justify-center',
              'font-bold uppercase tracking-wide',
              'transition-all duration-150',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-[--primary] focus-visible:ring-offset-1',
              sizes.button,
              fullWidth && 'flex-1',
              isSelected
                ? [
                    'bg-[--primary] text-white',
                    'border-[2px] border-[--border-color]',
                    'shadow-[2px_2px_0_0_var(--shadow-color)]',
                  ]
                : [
                    'bg-transparent text-[--text-primary]',
                    'border-[2px] border-transparent',
                    'hover:bg-white hover:border-[--border-color]',
                  ],
              isDisabled && 'cursor-not-allowed opacity-50'
            )}
          >
            {option.icon && (
              <span className={cn('flex-shrink-0', sizes.icon)}>
                {option.icon}
              </span>
            )}
            <span>{option.label}</span>
          </button>
        );
      })}

      {/* Hidden input for form association */}
      {name && (
        <input type="hidden" name={name} value={value} />
      )}
    </div>
  );
}

// Pre-configured View Toggle
export const ViewToggle: React.FC<ViewToggleProps> = ({
  value,
  onChange,
  size = 'md',
  className,
}) => {
  const sizes = sizeClasses[size];

  const viewOptions: ToggleOption<ViewType>[] = [
    {
      value: 'day',
      label: 'Day',
      icon: <CalendarIcon className={sizes.icon} />,
      ariaLabel: 'View by day',
    },
    {
      value: 'week',
      label: 'Week',
      icon: <CalendarDaysIcon className={sizes.icon} />,
      ariaLabel: 'View by week',
    },
    {
      value: 'month',
      label: 'Month',
      icon: <TableCellsIcon className={sizes.icon} />,
      ariaLabel: 'View by month',
    },
  ];

  return (
    <Toggle
      options={viewOptions}
      value={value}
      onChange={onChange}
      size={size}
      className={className}
      ariaLabel="Select time view"
    />
  );
};

Toggle.displayName = 'Toggle';
ViewToggle.displayName = 'ViewToggle';
```

### Usage Examples

```tsx
import { useState } from 'react';
import { Toggle, ViewToggle, ViewType } from '@/components/ui/Toggle';
import { ListBulletIcon, Squares2X2Icon } from '@heroicons/react/24/outline';

// Basic toggle
function BasicToggle() {
  const [selected, setSelected] = useState<'list' | 'grid'>('list');

  return (
    <Toggle
      options={[
        { value: 'list', label: 'List' },
        { value: 'grid', label: 'Grid' },
      ]}
      value={selected}
      onChange={setSelected}
    />
  );
}

// Toggle with icons
function IconToggle() {
  const [layout, setLayout] = useState<'list' | 'grid'>('list');

  return (
    <Toggle
      options={[
        {
          value: 'list',
          label: 'List',
          icon: <ListBulletIcon className="w-4 h-4" />,
        },
        {
          value: 'grid',
          label: 'Grid',
          icon: <Squares2X2Icon className="w-4 h-4" />,
        },
      ]}
      value={layout}
      onChange={setLayout}
      ariaLabel="Select layout view"
    />
  );
}

// Pre-configured view toggle
function CalendarViewToggle() {
  const [view, setView] = useState<ViewType>('week');

  return (
    <ViewToggle
      value={view}
      onChange={setView}
      size="md"
    />
  );
}

// Full width toggle
function FullWidthToggle() {
  const [status, setStatus] = useState<'all' | 'active' | 'completed'>('all');

  return (
    <Toggle
      options={[
        { value: 'all', label: 'All' },
        { value: 'active', label: 'Active' },
        { value: 'completed', label: 'Completed' },
      ]}
      value={status}
      onChange={setStatus}
      fullWidth
    />
  );
}

// Sizes
<Toggle options={options} value={value} onChange={onChange} size="sm" />
<Toggle options={options} value={value} onChange={onChange} size="md" />
<Toggle options={options} value={value} onChange={onChange} size="lg" />

// With disabled options
<Toggle
  options={[
    { value: 'free', label: 'Free' },
    { value: 'pro', label: 'Pro' },
    { value: 'enterprise', label: 'Enterprise', disabled: true },
  ]}
  value={plan}
  onChange={setPlan}
/>

// Disabled toggle
<Toggle
  options={options}
  value={value}
  onChange={onChange}
  disabled
/>
```

### Accessibility Considerations

| Feature | Implementation |
|---------|----------------|
| Role | Uses `role="radiogroup"` and `role="radio"` |
| ARIA States | `aria-checked` indicates selected option |
| Keyboard Navigation | Arrow keys, Home, End for navigation |
| Tab Management | Roving tabindex - only selected option in tab order |
| Focus Indicator | Visible focus ring with offset |
| ARIA Label | Group label via `aria-label` prop |
| Disabled State | Disabled options skip keyboard navigation |

---

## 5. Select Component

### File: `src/components/ui/Select.tsx`

### TypeScript Interface

```typescript
import { ReactNode } from 'react';

export interface SelectOption<T extends string | number = string> {
  /** Option value */
  value: T;
  /** Display label */
  label: string;
  /** Optional icon */
  icon?: ReactNode;
  /** Disabled state */
  disabled?: boolean;
  /** Group this option belongs to */
  group?: string;
}

export interface SelectProps<T extends string | number = string> {
  /** Array of select options */
  options: SelectOption<T>[];
  /** Currently selected value */
  value: T | null;
  /** Callback when selection changes */
  onChange: (value: T) => void;
  /** Placeholder text when no selection */
  placeholder?: string;
  /** Select size */
  size?: 'sm' | 'md' | 'lg';
  /** Full width select */
  fullWidth?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Error state */
  error?: boolean;
  /** Error message */
  errorMessage?: string;
  /** Label for the select */
  label?: string;
  /** Helper text */
  helperText?: string;
  /** Required field indicator */
  required?: boolean;
  /** Name for form association */
  name?: string;
  /** Additional className for container */
  className?: string;
  /** Aria label */
  ariaLabel?: string;
}
```

### Implementation

```typescript
import React, {
  useState,
  useRef,
  useEffect,
  useId,
  useCallback,
  KeyboardEvent,
} from 'react';
import { cn } from '@/lib/utils';
import { ChevronDownIcon, CheckIcon } from '@heroicons/react/24/solid';

const sizeClasses = {
  sm: {
    trigger: 'px-2 py-1.5 text-xs',
    option: 'px-2 py-1.5 text-xs',
    icon: 'w-3 h-3',
  },
  md: {
    trigger: 'px-3 py-2 text-sm',
    option: 'px-3 py-2 text-sm',
    icon: 'w-4 h-4',
  },
  lg: {
    trigger: 'px-4 py-3 text-base',
    option: 'px-4 py-3 text-base',
    icon: 'w-5 h-5',
  },
};

export function Select<T extends string | number = string>({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  size = 'md',
  fullWidth = false,
  disabled = false,
  error = false,
  errorMessage,
  label,
  helperText,
  required = false,
  name,
  className,
  ariaLabel,
}: SelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);

  const selectId = useId();
  const labelId = `${selectId}-label`;
  const listboxId = `${selectId}-listbox`;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  const sizes = sizeClasses[size];

  const selectedOption = options.find((opt) => opt.value === value);
  const enabledOptions = options.filter((opt) => !opt.disabled);

  // Group options if any have group property
  const groupedOptions = options.reduce((acc, option) => {
    const group = option.group || '';
    if (!acc[group]) acc[group] = [];
    acc[group].push(option);
    return acc;
  }, {} as Record<string, SelectOption<T>[]>);

  const hasGroups = Object.keys(groupedOptions).some((g) => g !== '');

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Scroll highlighted option into view
  useEffect(() => {
    if (isOpen && highlightedIndex >= 0 && listboxRef.current) {
      const highlightedEl = listboxRef.current.querySelector(
        `[data-index="${highlightedIndex}"]`
      );
      highlightedEl?.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex, isOpen]);

  const handleOpen = () => {
    if (disabled) return;
    setIsOpen(true);
    // Set initial highlighted index to selected option
    const selectedIndex = options.findIndex((opt) => opt.value === value);
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
  };

  const handleClose = () => {
    setIsOpen(false);
    setHighlightedIndex(-1);
    triggerRef.current?.focus();
  };

  const handleSelect = useCallback(
    (option: SelectOption<T>) => {
      if (option.disabled) return;
      onChange(option.value);
      handleClose();
    },
    [onChange]
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (isOpen && highlightedIndex >= 0) {
          handleSelect(options[highlightedIndex]);
        } else {
          handleOpen();
        }
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) {
          handleOpen();
        } else {
          setHighlightedIndex((prev) => {
            let next = prev + 1;
            while (next < options.length && options[next].disabled) next++;
            return next < options.length ? next : prev;
          });
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!isOpen) {
          handleOpen();
        } else {
          setHighlightedIndex((prev) => {
            let next = prev - 1;
            while (next >= 0 && options[next].disabled) next--;
            return next >= 0 ? next : prev;
          });
        }
        break;
      case 'Home':
        e.preventDefault();
        if (isOpen) {
          const firstEnabled = options.findIndex((opt) => !opt.disabled);
          setHighlightedIndex(firstEnabled);
        }
        break;
      case 'End':
        e.preventDefault();
        if (isOpen) {
          for (let i = options.length - 1; i >= 0; i--) {
            if (!options[i].disabled) {
              setHighlightedIndex(i);
              break;
            }
          }
        }
        break;
      case 'Escape':
        e.preventDefault();
        handleClose();
        break;
      case 'Tab':
        if (isOpen) {
          handleClose();
        }
        break;
    }
  };

  const renderOption = (option: SelectOption<T>, index: number) => {
    const isSelected = option.value === value;
    const isHighlighted = index === highlightedIndex;

    return (
      <li
        key={`${option.value}`}
        role="option"
        aria-selected={isSelected}
        aria-disabled={option.disabled}
        data-index={index}
        className={cn(
          'flex items-center gap-2 cursor-pointer',
          'transition-colors duration-100',
          sizes.option,
          isHighlighted && 'bg-[--accent-yellow]',
          isSelected && !isHighlighted && 'bg-[--bg-light]',
          option.disabled && 'opacity-50 cursor-not-allowed'
        )}
        onClick={() => handleSelect(option)}
        onMouseEnter={() => !option.disabled && setHighlightedIndex(index)}
      >
        {option.icon && (
          <span className={cn('flex-shrink-0', sizes.icon)}>{option.icon}</span>
        )}
        <span className="flex-1 font-medium">{option.label}</span>
        {isSelected && (
          <CheckIcon className={cn('flex-shrink-0 text-[--primary]', sizes.icon)} />
        )}
      </li>
    );
  };

  return (
    <div
      ref={containerRef}
      className={cn('relative', fullWidth && 'w-full', className)}
    >
      {/* Label */}
      {label && (
        <label
          id={labelId}
          htmlFor={selectId}
          className="block mb-1.5 font-bold uppercase text-xs tracking-wide text-[--text-primary]"
        >
          {label}
          {required && <span className="text-[--danger] ml-0.5">*</span>}
        </label>
      )}

      {/* Trigger Button */}
      <button
        ref={triggerRef}
        id={selectId}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-labelledby={label ? labelId : undefined}
        aria-label={!label ? ariaLabel : undefined}
        aria-describedby={cn(
          error && errorMessage ? errorId : '',
          helperText ? helperId : ''
        ) || undefined}
        aria-invalid={error}
        aria-required={required}
        disabled={disabled}
        onClick={() => (isOpen ? handleClose() : handleOpen())}
        onKeyDown={handleKeyDown}
        className={cn(
          'flex items-center justify-between w-full',
          'font-medium text-left',
          'border-[3px] border-[--border-color] bg-white',
          'shadow-[4px_4px_0_0_var(--shadow-color)]',
          'transition-all duration-150',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-[--primary] focus-visible:ring-offset-1',
          'hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0_0_var(--shadow-color)]',
          sizes.trigger,
          error && 'border-[--danger]',
          disabled && 'opacity-50 cursor-not-allowed bg-[--bg-light]'
        )}
      >
        <span className={cn('truncate', !selectedOption && 'text-[--text-secondary]')}>
          {selectedOption ? (
            <span className="flex items-center gap-2">
              {selectedOption.icon && (
                <span className={cn('flex-shrink-0', sizes.icon)}>
                  {selectedOption.icon}
                </span>
              )}
              {selectedOption.label}
            </span>
          ) : (
            placeholder
          )}
        </span>
        <ChevronDownIcon
          className={cn(
            'flex-shrink-0 transition-transform duration-200',
            sizes.icon,
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <ul
          ref={listboxRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={label ? labelId : undefined}
          aria-label={!label ? ariaLabel : undefined}
          className={cn(
            'absolute z-50 w-full mt-1',
            'bg-white border-[3px] border-[--border-color]',
            'shadow-[4px_4px_0_0_var(--shadow-color)]',
            'max-h-60 overflow-auto',
            'animate-in fade-in slide-in-from-top-2 duration-150'
          )}
        >
          {hasGroups ? (
            Object.entries(groupedOptions).map(([group, groupOptions]) => (
              <li key={group || 'ungrouped'} role="presentation">
                {group && (
                  <div
                    className="px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-[--text-secondary] bg-[--bg-light] border-b-[2px] border-[--border-color]"
                    role="presentation"
                  >
                    {group}
                  </div>
                )}
                <ul role="group" aria-label={group || undefined}>
                  {groupOptions.map((option) =>
                    renderOption(option, options.indexOf(option))
                  )}
                </ul>
              </li>
            ))
          ) : (
            options.map((option, index) => renderOption(option, index))
          )}
        </ul>
      )}

      {/* Helper Text */}
      {helperText && !error && (
        <p id={helperId} className="mt-1 text-xs text-[--text-secondary]">
          {helperText}
        </p>
      )}

      {/* Error Message */}
      {error && errorMessage && (
        <p id={errorId} className="mt-1 text-xs text-[--danger] font-medium">
          {errorMessage}
        </p>
      )}

      {/* Hidden input for form association */}
      {name && (
        <input
          type="hidden"
          name={name}
          value={value !== null ? String(value) : ''}
        />
      )}
    </div>
  );
}

Select.displayName = 'Select';
```

### Usage Examples

```tsx
import { useState } from 'react';
import { Select } from '@/components/ui/Select';
import { FlagIcon, TagIcon } from '@heroicons/react/24/outline';

// Basic select
function BasicSelect() {
  const [value, setValue] = useState<string | null>(null);

  return (
    <Select
      options={[
        { value: 'low', label: 'Low Priority' },
        { value: 'medium', label: 'Medium Priority' },
        { value: 'high', label: 'High Priority' },
        { value: 'urgent', label: 'Urgent' },
      ]}
      value={value}
      onChange={setValue}
      placeholder="Select priority"
    />
  );
}

// With label and helper text
function LabeledSelect() {
  const [category, setCategory] = useState<string | null>(null);

  return (
    <Select
      label="Category"
      options={[
        { value: 'work', label: 'Work' },
        { value: 'personal', label: 'Personal' },
        { value: 'health', label: 'Health' },
      ]}
      value={category}
      onChange={setCategory}
      placeholder="Choose a category"
      helperText="Categorize your task for better organization"
      required
    />
  );
}

// With icons
function IconSelect() {
  const [priority, setPriority] = useState<string>('medium');

  return (
    <Select
      options={[
        { value: 'low', label: 'Low', icon: <FlagIcon className="w-4 h-4 text-blue-500" /> },
        { value: 'medium', label: 'Medium', icon: <FlagIcon className="w-4 h-4 text-yellow-500" /> },
        { value: 'high', label: 'High', icon: <FlagIcon className="w-4 h-4 text-orange-500" /> },
        { value: 'urgent', label: 'Urgent', icon: <FlagIcon className="w-4 h-4 text-red-500" /> },
      ]}
      value={priority}
      onChange={setPriority}
    />
  );
}

// With grouped options
function GroupedSelect() {
  const [assignee, setAssignee] = useState<string | null>(null);

  return (
    <Select
      label="Assign To"
      options={[
        { value: 'john', label: 'John Doe', group: 'Design Team' },
        { value: 'jane', label: 'Jane Smith', group: 'Design Team' },
        { value: 'bob', label: 'Bob Wilson', group: 'Engineering' },
        { value: 'alice', label: 'Alice Brown', group: 'Engineering' },
        { value: 'me', label: 'Myself', group: 'Personal' },
      ]}
      value={assignee}
      onChange={setAssignee}
      placeholder="Select assignee"
    />
  );
}

// With error state
function ErrorSelect() {
  const [value, setValue] = useState<string | null>(null);

  return (
    <Select
      label="Priority"
      options={priorityOptions}
      value={value}
      onChange={setValue}
      error={!value}
      errorMessage="Please select a priority level"
      required
    />
  );
}

// Sizes
<Select options={options} value={value} onChange={onChange} size="sm" />
<Select options={options} value={value} onChange={onChange} size="md" />
<Select options={options} value={value} onChange={onChange} size="lg" />

// Full width
<Select
  options={options}
  value={value}
  onChange={onChange}
  fullWidth
/>

// With disabled options
<Select
  options={[
    { value: 'free', label: 'Free Plan' },
    { value: 'pro', label: 'Pro Plan' },
    { value: 'enterprise', label: 'Enterprise (Contact Sales)', disabled: true },
  ]}
  value={plan}
  onChange={setPlan}
/>
```

### Accessibility Considerations

| Feature | Implementation |
|---------|----------------|
| ARIA Pattern | Implements combobox pattern with listbox popup |
| Role Attributes | `role="combobox"`, `role="listbox"`, `role="option"` |
| ARIA States | `aria-expanded`, `aria-selected`, `aria-disabled`, `aria-invalid` |
| Keyboard Navigation | Arrow keys, Enter, Space, Escape, Home, End |
| Focus Management | Focus stays on trigger, roving highlight in listbox |
| Screen Reader | Label association, error messages linked via `aria-describedby` |
| Visual Focus | Clear highlight on hovered/focused options |
| Error Announcement | Error messages associated via `aria-describedby` |

---

## 6. IconButton Component

### File: `src/components/ui/IconButton.tsx`

### TypeScript Interface

```typescript
import { ButtonHTMLAttributes, ReactNode } from 'react';

export type IconButtonVariant = 'default' | 'primary' | 'secondary' | 'danger' | 'ghost';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Icon to display */
  icon: ReactNode;
  /** Accessible label for the button (required for accessibility) */
  label: string;
  /** Visual style variant */
  variant?: IconButtonVariant;
  /** Button size */
  size?: IconButtonSize;
  /** Loading state */
  isLoading?: boolean;
  /** Rounded style */
  rounded?: boolean;
  /** Show tooltip on hover */
  showTooltip?: boolean;
  /** Tooltip position */
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right';
}
```

### Implementation

```typescript
import React, { forwardRef, useState } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const iconButtonVariants = cva(
  [
    'inline-flex items-center justify-center',
    'border-[3px] border-[--border-color]',
    'shadow-[3px_3px_0_0_var(--shadow-color)]',
    'transition-all duration-150',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none',
    'hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0_0_var(--shadow-color)]',
    'active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
  ],
  {
    variants: {
      variant: {
        default: [
          'bg-white text-[--text-primary]',
          'hover:bg-[--bg-light]',
          'focus-visible:ring-[--border-color]',
        ],
        primary: [
          'bg-[--primary] text-white',
          'hover:bg-[--primary-hover]',
          'focus-visible:ring-[--primary]',
        ],
        secondary: [
          'bg-[--secondary] text-[--text-primary]',
          'hover:bg-[--secondary-hover]',
          'focus-visible:ring-[--secondary]',
        ],
        danger: [
          'bg-[--danger] text-white',
          'hover:bg-[--danger-hover]',
          'focus-visible:ring-[--danger]',
        ],
        ghost: [
          'bg-transparent text-[--text-primary]',
          'border-transparent shadow-none',
          'hover:bg-[--bg-light] hover:border-[--border-color] hover:shadow-[2px_2px_0_0_var(--shadow-color)]',
          'hover:translate-x-0 hover:translate-y-0',
          'active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
          'focus-visible:ring-[--border-color]',
        ],
      },
      size: {
        sm: 'w-7 h-7',
        md: 'w-9 h-9',
        lg: 'w-11 h-11',
      },
      rounded: {
        true: 'rounded-full',
        false: 'rounded-none',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
      rounded: false,
    },
  }
);

const iconSizes = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

const tooltipPositions = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
};

const LoadingSpinner: React.FC<{ size: IconButtonSize }> = ({ size }) => (
  <svg
    className={cn('animate-spin', iconSizes[size])}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

const Tooltip: React.FC<{
  label: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  visible: boolean;
}> = ({ label, position, visible }) => {
  if (!visible) return null;

  return (
    <div
      role="tooltip"
      className={cn(
        'absolute z-50 px-2 py-1',
        'text-xs font-bold uppercase tracking-wide',
        'bg-[--bg-dark] text-white',
        'border-[2px] border-[--border-color]',
        'shadow-[2px_2px_0_0_var(--shadow-color)]',
        'whitespace-nowrap',
        'animate-in fade-in zoom-in-95 duration-150',
        tooltipPositions[position]
      )}
    >
      {label}
      {/* Tooltip arrow could be added here */}
    </div>
  );
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      label,
      variant = 'default',
      size = 'md',
      isLoading = false,
      rounded = false,
      showTooltip = true,
      tooltipPosition = 'top',
      className,
      disabled,
      onMouseEnter,
      onMouseLeave,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    const [isTooltipVisible, setIsTooltipVisible] = useState(false);
    const isDisabled = disabled || isLoading;

    const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (showTooltip && !isDisabled) setIsTooltipVisible(true);
      onMouseEnter?.(e);
    };

    const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
      setIsTooltipVisible(false);
      onMouseLeave?.(e);
    };

    const handleFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
      if (showTooltip && !isDisabled) setIsTooltipVisible(true);
      onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLButtonElement>) => {
      setIsTooltipVisible(false);
      onBlur?.(e);
    };

    return (
      <div className="relative inline-flex">
        <button
          ref={ref}
          type="button"
          className={cn(iconButtonVariants({ variant, size, rounded }), className)}
          disabled={isDisabled}
          aria-label={label}
          aria-busy={isLoading}
          aria-disabled={isDisabled}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        >
          {isLoading ? (
            <LoadingSpinner size={size} />
          ) : (
            <span className={iconSizes[size]}>{icon}</span>
          )}
        </button>

        {showTooltip && (
          <Tooltip
            label={label}
            position={tooltipPosition}
            visible={isTooltipVisible}
          />
        )}
      </div>
    );
  }
);

IconButton.displayName = 'IconButton';

export { iconButtonVariants };
```

### Pre-built Action Buttons

```typescript
// src/components/ui/ActionButtons.tsx

import React from 'react';
import { IconButton, IconButtonProps } from './IconButton';
import {
  PencilIcon,
  TrashIcon,
  EllipsisVerticalIcon,
  CheckIcon,
  XMarkIcon,
  PlusIcon,
  ArrowsPointingOutIcon,
  DocumentDuplicateIcon,
} from '@heroicons/react/24/outline';

type ActionButtonProps = Omit<IconButtonProps, 'icon' | 'label'>;

export const EditButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton
    icon={<PencilIcon />}
    label="Edit"
    variant="ghost"
    {...props}
  />
);

export const DeleteButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton
    icon={<TrashIcon />}
    label="Delete"
    variant="ghost"
    {...props}
  />
);

export const MoreButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton
    icon={<EllipsisVerticalIcon />}
    label="More options"
    variant="ghost"
    {...props}
  />
);

export const ConfirmButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton
    icon={<CheckIcon />}
    label="Confirm"
    variant="primary"
    {...props}
  />
);

export const CancelButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton
    icon={<XMarkIcon />}
    label="Cancel"
    variant="ghost"
    {...props}
  />
);

export const AddButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton
    icon={<PlusIcon />}
    label="Add"
    variant="primary"
    {...props}
  />
);

export const ExpandButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton
    icon={<ArrowsPointingOutIcon />}
    label="Expand"
    variant="ghost"
    {...props}
  />
);

export const DuplicateButton: React.FC<ActionButtonProps> = (props) => (
  <IconButton
    icon={<DocumentDuplicateIcon />}
    label="Duplicate"
    variant="ghost"
    {...props}
  />
);
```

### Usage Examples

```tsx
import { IconButton } from '@/components/ui/IconButton';
import {
  EditButton,
  DeleteButton,
  MoreButton,
  AddButton,
} from '@/components/ui/ActionButtons';
import {
  PencilIcon,
  TrashIcon,
  HeartIcon,
  ShareIcon,
} from '@heroicons/react/24/outline';

// Basic icon button
<IconButton
  icon={<PencilIcon />}
  label="Edit task"
  onClick={() => handleEdit()}
/>

// Variants
<IconButton icon={<HeartIcon />} label="Like" variant="default" />
<IconButton icon={<HeartIcon />} label="Like" variant="primary" />
<IconButton icon={<HeartIcon />} label="Like" variant="secondary" />
<IconButton icon={<TrashIcon />} label="Delete" variant="danger" />
<IconButton icon={<ShareIcon />} label="Share" variant="ghost" />

// Sizes
<IconButton icon={<PencilIcon />} label="Edit" size="sm" />
<IconButton icon={<PencilIcon />} label="Edit" size="md" />
<IconButton icon={<PencilIcon />} label="Edit" size="lg" />

// Rounded
<IconButton icon={<HeartIcon />} label="Like" rounded />

// Loading state
<IconButton
  icon={<TrashIcon />}
  label="Deleting..."
  isLoading
  variant="danger"
/>

// Tooltip positions
<IconButton icon={<PencilIcon />} label="Edit" tooltipPosition="top" />
<IconButton icon={<PencilIcon />} label="Edit" tooltipPosition="bottom" />
<IconButton icon={<PencilIcon />} label="Edit" tooltipPosition="left" />
<IconButton icon={<PencilIcon />} label="Edit" tooltipPosition="right" />

// Without tooltip
<IconButton icon={<PencilIcon />} label="Edit" showTooltip={false} />

// Pre-built action buttons
<EditButton onClick={() => handleEdit(taskId)} />
<DeleteButton onClick={() => handleDelete(taskId)} />
<MoreButton onClick={() => handleMore()} />
<AddButton onClick={() => handleAdd()} size="lg" />

// In a card actions context
function TaskCardActions({ taskId }) {
  return (
    <div className="flex items-center gap-1">
      <EditButton size="sm" onClick={() => openEditModal(taskId)} />
      <DuplicateButton size="sm" onClick={() => duplicateTask(taskId)} />
      <DeleteButton size="sm" onClick={() => confirmDelete(taskId)} />
    </div>
  );
}

// Disabled state
<IconButton icon={<TrashIcon />} label="Delete" disabled />

// Custom styling
<IconButton
  icon={<HeartIcon />}
  label="Favorite"
  className="hover:text-[--primary]"
/>
```

### Accessibility Considerations

| Feature | Implementation |
|---------|----------------|
| ARIA Label | Required `label` prop provides accessible name |
| Keyboard | Native button element provides Enter/Space activation |
| Focus Indicator | Visible focus ring with `focus-visible:ring-2` |
| Tooltip | Shows on hover and focus for visual label |
| Disabled State | Uses both `disabled` attribute and `aria-disabled` |
| Loading State | `aria-busy="true"` announces loading state |
| Screen Reader | Icon hidden, label announced |
| Color Independence | Tooltip provides text label for all variants |

---

## Component Index

```typescript
// src/components/ui/index.ts

// Core Components
export { Button, buttonVariants } from './Button';
export type { ButtonProps, ButtonVariant, ButtonSize } from './Button';

export { Modal, ModalHeader, ModalBody, ModalFooter } from './Modal';
export type { ModalProps, ModalSize } from './Modal';

export { Badge, PriorityBadge, CategoryBadge, badgeVariants } from './Badge';
export type {
  BadgeProps,
  BadgeVariant,
  BadgeSize,
  PriorityBadgeProps,
  PriorityLevel,
  CategoryBadgeProps,
  CategoryType,
} from './Badge';

export { Toggle, ViewToggle } from './Toggle';
export type { ToggleProps, ToggleOption, ViewToggleProps, ViewType } from './Toggle';

export { Select } from './Select';
export type { SelectProps, SelectOption } from './Select';

export { IconButton, iconButtonVariants } from './IconButton';
export type { IconButtonProps, IconButtonVariant, IconButtonSize } from './IconButton';

// Pre-built Action Buttons
export {
  EditButton,
  DeleteButton,
  MoreButton,
  ConfirmButton,
  CancelButton,
  AddButton,
  ExpandButton,
  DuplicateButton,
} from './ActionButtons';
```

---

## Utility Functions

### cn (className merger)

```typescript
// src/lib/utils.ts

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges class names with Tailwind CSS conflict resolution
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

### Required Dependencies

```json
{
  "dependencies": {
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0",
    "@heroicons/react": "^2.0.0"
  }
}
```

---

## Testing Guidelines

### Component Testing Checklist

For each component, test the following:

1. **Rendering**
   - Default props render correctly
   - All variants render as expected
   - All sizes render correctly

2. **Interactions**
   - Click handlers fire correctly
   - Keyboard navigation works
   - Focus management is correct

3. **States**
   - Disabled state prevents interaction
   - Loading state shows spinner
   - Error state displays correctly

4. **Accessibility**
   - ARIA attributes are present
   - Screen reader announcements work
   - Keyboard-only navigation is possible

### Example Test Structure

```typescript
// src/components/ui/__tests__/Button.test.tsx

import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../Button';

describe('Button', () => {
  it('renders with default props', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
  });

  it('handles click events', async () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    await userEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('shows loading spinner when isLoading is true', () => {
    render(<Button isLoading>Loading</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('supports keyboard activation', async () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Press me</Button>);

    const button = screen.getByRole('button');
    button.focus();
    await userEvent.keyboard('{Enter}');

    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

---

## Storybook Documentation

Each component should have a corresponding Storybook story for documentation and visual testing.

```typescript
// src/components/ui/Button.stories.tsx

import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/solid';

const meta: Meta<typeof Button> = {
  title: 'UI/Button',
  component: Button,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'danger'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: {
    variant: 'primary',
    children: 'Primary Button',
  },
};

export const WithIcon: Story = {
  args: {
    variant: 'primary',
    children: 'Add Task',
    leftIcon: <PlusIcon className="w-4 h-4" />,
  },
};

export const Loading: Story = {
  args: {
    variant: 'primary',
    children: 'Save',
    isLoading: true,
    loadingText: 'Saving...',
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex gap-4">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="danger">Danger</Button>
    </div>
  ),
};
```

// components/ui/Modal.tsx

'use client';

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
import type { ReactNode } from 'react';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  size?: ModalSize;
  showCloseButton?: boolean;
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
  footer?: ReactNode;
  initialFocusRef?: React.RefObject<HTMLElement>;
  finalFocusRef?: React.RefObject<HTMLElement>;
  className?: string;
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

const useFocusTrap = (
  isOpen: boolean,
  modalRef: React.RefObject<HTMLDivElement | null>,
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

const sizeClasses: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-[calc(100vw-2rem)] max-h-[calc(100vh-2rem)]',
};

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
    <div id={descriptionId} className={cn('p-4 overflow-y-auto', className)}>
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

// Generate unique IDs outside component
let modalIdCounter = 0;
const generateModalId = () => {
  modalIdCounter += 1;
  return modalIdCounter;
};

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
  const [modalId] = React.useState(() => generateModalId());
  const titleId = `modal-title-${modalId}`;
  const descriptionId = `modal-desc-${modalId}`;
  const [mounted, setMounted] = React.useState(false);

  useEffect(() => {
    // Set mounted flag on client-side only
    const timeoutId = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen && previousActiveElement.current) {
      const elementToFocus = finalFocusRef?.current || previousActiveElement.current;
      elementToFocus?.focus();
    }
  }, [isOpen, finalFocusRef]);

  useFocusTrap(isOpen, modalRef, initialFocusRef);
  useBodyScrollLock(isOpen, preventScroll);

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

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (closeOnBackdropClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!mounted || !isOpen) return null;

  const modalContent = (
    <ModalContext.Provider
      value={{
        onClose,
        titleId,
        descriptionId,
      }}
    >
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={handleBackdropClick}
        aria-hidden="true"
      >
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-describedby={description ? descriptionId : undefined}
          className={cn(
            'relative w-full bg-white',
            'border-[3px] border-[--border-color]',
            'shadow-[8px_8px_0_0_var(--shadow-color)]',
            'animate-in zoom-in-95 slide-in-from-bottom-4 duration-200',
            sizeClasses[size],
            className
          )}
        >
          {title && (
            <ModalHeader showCloseButton={showCloseButton}>{title}</ModalHeader>
          )}

          {children}

          {footer && <ModalFooter>{footer}</ModalFooter>}
        </div>
      </div>
    </ModalContext.Provider>
  );

  return createPortal(modalContent, document.body);
};

Modal.displayName = 'Modal';

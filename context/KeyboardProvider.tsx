'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
  ReactNode,
} from 'react';

interface FocusPosition {
  columnIndex: number;
  cardIndex: number;
}

interface KeyboardContextValue {
  // Focus state
  focusedCardId: string | null;
  setFocusedCardId: (id: string | null) => void;
  focusPosition: FocusPosition;
  setFocusPosition: React.Dispatch<React.SetStateAction<FocusPosition>>;

  // Modal state
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;

  // Shortcuts help modal
  isShortcutsHelpOpen: boolean;
  setIsShortcutsHelpOpen: (open: boolean) => void;

  // Screen reader announcements
  announce: (message: string, priority?: 'polite' | 'assertive') => void;

  // Focus management
  isKeyboardNavigationActive: boolean;
  setIsKeyboardNavigationActive: (active: boolean) => void;
}

const KeyboardContext = createContext<KeyboardContextValue | undefined>(undefined);

interface KeyboardProviderProps {
  children: ReactNode;
}

export function KeyboardProvider({ children }: KeyboardProviderProps) {
  // Focus state
  const [focusedCardId, setFocusedCardId] = useState<string | null>(null);
  const [focusPosition, setFocusPosition] = useState<FocusPosition>({
    columnIndex: 0,
    cardIndex: 0,
  });

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isShortcutsHelpOpen, setIsShortcutsHelpOpen] = useState(false);

  // Keyboard navigation active state
  const [isKeyboardNavigationActive, setIsKeyboardNavigationActive] = useState(false);

  // Ref for the live region element
  const liveRegionRef = useRef<HTMLDivElement | null>(null);

  /**
   * Announce message to screen readers
   */
  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    if (liveRegionRef.current) {
      // Clear previous announcement
      liveRegionRef.current.textContent = '';

      // Set aria-live attribute based on priority
      liveRegionRef.current.setAttribute('aria-live', priority);

      // Small delay to ensure screen readers pick up the change
      requestAnimationFrame(() => {
        if (liveRegionRef.current) {
          liveRegionRef.current.textContent = message;
        }
      });
    }
  }, []);

  /**
   * Detect when user starts using keyboard navigation
   */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Detect navigation keys to activate keyboard navigation mode
      const navigationKeys = [
        'tab', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright',
        'h', 'j', 'k', 'l', 'enter', 'escape',
      ];

      if (navigationKeys.includes(event.key.toLowerCase())) {
        setIsKeyboardNavigationActive(true);
      }
    };

    const handleMouseDown = () => {
      // Deactivate keyboard navigation mode on mouse click
      setIsKeyboardNavigationActive(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  const value: KeyboardContextValue = {
    focusedCardId,
    setFocusedCardId,
    focusPosition,
    setFocusPosition,
    isModalOpen,
    setIsModalOpen,
    isShortcutsHelpOpen,
    setIsShortcutsHelpOpen,
    announce,
    isKeyboardNavigationActive,
    setIsKeyboardNavigationActive,
  };

  return (
    <KeyboardContext.Provider value={value}>
      {children}

      {/* Hidden live region for screen reader announcements */}
      <div
        ref={liveRegionRef}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
      />
    </KeyboardContext.Provider>
  );
}

/**
 * Hook to access keyboard context
 */
export function useKeyboardContext(): KeyboardContextValue {
  const context = useContext(KeyboardContext);

  if (context === undefined) {
    throw new Error('useKeyboardContext must be used within a KeyboardProvider');
  }

  return context;
}

export default KeyboardProvider;

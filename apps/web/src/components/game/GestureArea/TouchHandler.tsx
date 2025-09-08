/**
 * TouchHandler Component - Accessibility fallback controls for gesture interactions
 * Provides keyboard, mouse click, and screen reader support with WCAG AA compliance
 * @packageDocumentation
 */

'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { TouchHandlerConfig, ControlPreferences, SwipeGesture } from '@environmental-blackjack/shared';

/**
 * Props for TouchHandler component
 */
export interface TouchHandlerProps {
  /** Configuration for accessibility controls */
  config: TouchHandlerConfig;
  /** Callback when draw action is triggered */
  onDraw?: () => void;
  /** Callback when discard action is triggered */
  onDiscard?: () => void;
  /** Whether controls are enabled */
  enabled?: boolean;
  /** Show visual button controls */
  showButtons?: boolean;
  /** Custom CSS classes */
  className?: string;
  /** Component identifier for ARIA */
  id?: string;
}

/**
 * Button action types for accessibility controls
 */
type ActionType = 'draw' | 'discard';

/**
 * TouchHandler component providing accessible alternatives to gesture controls
 * Ensures full keyboard navigation and screen reader compatibility
 * 
 * @example
 * ```tsx
 * <TouchHandler
 *   config={{
 *     enableKeyboard: true,
 *     enableMouse: true,
 *     ariaLabels: { draw: 'Draw card', discard: 'Discard card' },
 *     preferences: { primaryInput: 'keyboard' }
 *   }}
 *   onDraw={() => drawCard()}
 *   onDiscard={() => discardCard()}
 *   showButtons={true}
 * />
 * ```
 */
export const TouchHandler: React.FC<TouchHandlerProps> = ({
  config,
  onDraw,
  onDiscard,
  enabled = true,
  showButtons = true,
  className = '',
  id = 'touch-handler'
}) => {
  const [focusedAction, setFocusedAction] = useState<ActionType | null>(null);
  const [pressedAction, setPressedAction] = useState<ActionType | null>(null);
  const drawButtonRef = useRef<HTMLButtonElement>(null);
  const discardButtonRef = useRef<HTMLButtonElement>(null);

  /**
   * Execute action with feedback and accessibility announcements
   */
  const executeAction = useCallback((action: ActionType) => {
    if (!enabled) return;

    setPressedAction(action);
    
    // Visual feedback duration
    setTimeout(() => setPressedAction(null), 150);

    switch (action) {
      case 'draw':
        if (onDraw) {
          onDraw();
          // Announce to screen readers
          announceToScreenReader(config.ariaLabels['draw-success'] || 'Card drawn');
        }
        break;
      case 'discard':
        if (onDiscard) {
          onDiscard();
          // Announce to screen readers
          announceToScreenReader(config.ariaLabels['discard-success'] || 'Card discarded');
        }
        break;
    }
  }, [enabled, onDraw, onDiscard, config.ariaLabels]);

  /**
   * Handle keyboard navigation and actions
   */
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (!enabled || !config.enableKeyboard) return;

    switch (event.key) {
      case 'ArrowDown':
      case 'Enter':
        event.preventDefault();
        executeAction('draw');
        break;
      case 'ArrowUp':
      case ' ':
        event.preventDefault();
        executeAction('discard');
        break;
      case 'Tab':
        // Allow default tab behavior for focus management
        break;
      case 'Escape':
        event.preventDefault();
        setFocusedAction(null);
        // Remove focus from buttons
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        break;
    }
  }, [enabled, config.enableKeyboard, executeAction]);

  /**
   * Handle button click actions
   */
  const handleButtonClick = useCallback((action: ActionType) => {
    if (!enabled || !config.enableMouse) return;
    executeAction(action);
  }, [enabled, config.enableMouse, executeAction]);

  /**
   * Handle button focus for visual feedback
   */
  const handleButtonFocus = useCallback((action: ActionType) => {
    setFocusedAction(action);
  }, []);

  /**
   * Handle button blur
   */
  const handleButtonBlur = useCallback(() => {
    setFocusedAction(null);
  }, []);

  /**
   * Announce messages to screen readers
   */
  const announceToScreenReader = useCallback((message: string) => {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    // Remove after announcement
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }, []);

  /**
   * Set up keyboard event listeners on mount
   */
  useEffect(() => {
    if (!enabled || !config.enableKeyboard) return;

    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      // Only handle if no input is focused
      if (document.activeElement?.tagName === 'INPUT' || 
          document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }

      const syntheticEvent = {
        key: event.key,
        preventDefault: () => event.preventDefault()
      } as React.KeyboardEvent;

      handleKeyDown(syntheticEvent);
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [enabled, config.enableKeyboard, handleKeyDown]);

  // Get action labels from config with fallbacks
  const drawLabel = config.ariaLabels['draw'] || 'Draw card';
  const discardLabel = config.ariaLabels['discard'] || 'Discard card';
  const instructionsLabel = config.ariaLabels['instructions'] || 
    'Use arrow keys or buttons to interact with cards. Down arrow or Draw button to draw card. Up arrow or Discard button to discard card.';

  const containerClasses = [
    'flex flex-col items-center justify-center gap-4 p-4',
    enabled ? 'opacity-100' : 'opacity-50 pointer-events-none',
    className
  ].filter(Boolean).join(' ');

  if (!showButtons && !config.enableKeyboard) {
    return null;
  }

  return (
    <div
      className={containerClasses}
      onKeyDown={handleKeyDown}
      role="group"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-instructions`}
    >
      {/* Component title for screen readers */}
      <div id={`${id}-title`} className="sr-only">
        Card Interaction Controls
      </div>

      {/* Instructions for screen readers */}
      <div id={`${id}-instructions`} className="sr-only">
        {instructionsLabel}
      </div>

      {/* Button controls */}
      <AnimatePresence>
        {showButtons && (
          <motion.div
            className="flex flex-col gap-3 items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Draw button */}
            <motion.button
              ref={drawButtonRef}
              className={`
                px-6 py-3 rounded-lg font-medium text-white transition-all duration-150
                ${pressedAction === 'draw' 
                  ? 'bg-green-600 scale-95 shadow-inner' 
                  : 'bg-green-500 hover:bg-green-600 shadow-lg hover:shadow-xl'
                }
                ${focusedAction === 'draw' 
                  ? 'ring-4 ring-green-300 ring-opacity-50' 
                  : ''
                }
                disabled:opacity-50 disabled:cursor-not-allowed
                focus:outline-none focus:ring-4 focus:ring-green-300 focus:ring-opacity-50
              `}
              onClick={() => handleButtonClick('draw')}
              onFocus={() => handleButtonFocus('draw')}
              onBlur={handleButtonBlur}
              disabled={!enabled || !onDraw}
              aria-label={drawLabel}
              aria-describedby={`${id}-draw-hint`}
              type="button"
            >
              <span className="flex items-center gap-2">
                <motion.span
                  animate={{ rotate: pressedAction === 'draw' ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  ↓
                </motion.span>
                Draw Card
              </span>
            </motion.button>

            {/* Draw button hint */}
            <div id={`${id}-draw-hint`} className="sr-only">
              Press Enter, Down arrow, or click to draw a card
            </div>

            {/* Discard button */}
            <motion.button
              ref={discardButtonRef}
              className={`
                px-6 py-3 rounded-lg font-medium text-white transition-all duration-150
                ${pressedAction === 'discard' 
                  ? 'bg-red-600 scale-95 shadow-inner' 
                  : 'bg-red-500 hover:bg-red-600 shadow-lg hover:shadow-xl'
                }
                ${focusedAction === 'discard' 
                  ? 'ring-4 ring-red-300 ring-opacity-50' 
                  : ''
                }
                disabled:opacity-50 disabled:cursor-not-allowed
                focus:outline-none focus:ring-4 focus:ring-red-300 focus:ring-opacity-50
              `}
              onClick={() => handleButtonClick('discard')}
              onFocus={() => handleButtonFocus('discard')}
              onBlur={handleButtonBlur}
              disabled={!enabled || !onDiscard}
              aria-label={discardLabel}
              aria-describedby={`${id}-discard-hint`}
              type="button"
            >
              <span className="flex items-center gap-2">
                <motion.span
                  animate={{ rotate: pressedAction === 'discard' ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  ↑
                </motion.span>
                Discard Card
              </span>
            </motion.button>

            {/* Discard button hint */}
            <div id={`${id}-discard-hint`} className="sr-only">
              Press Space, Up arrow, or click to discard a card
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keyboard shortcuts display */}
      {config.enableKeyboard && (
        <motion.div
          className="mt-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          transition={{ delay: 0.5 }}
        >
          <div className="text-center text-gray-600 dark:text-gray-300">
            <div className="font-medium mb-1">Keyboard Shortcuts</div>
            <div className="text-xs space-y-1">
              <div>↓ or Enter: Draw Card</div>
              <div>↑ or Space: Discard Card</div>
              <div>Esc: Clear Focus</div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Status indicator for enabled/disabled state */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {enabled ? 'Touch controls are enabled' : 'Touch controls are disabled'}
      </div>
    </div>
  );
};

export default TouchHandler;
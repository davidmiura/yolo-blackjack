/**
 * GestureArea Component - Main container for gesture-based card interactions
 * Combines SwipeDetector and TouchHandler for complete accessibility and functionality
 * @packageDocumentation
 */

'use client';

import React, { useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import SwipeDetector from './SwipeDetector';
import TouchHandler from './TouchHandler';
import { detectDeviceCapabilities } from '@/lib/game/gestureUtils';
import type { SwipeGesture, TouchHandlerConfig, ControlPreferences } from '@environmental-blackjack/shared';

/**
 * Props for GestureArea component
 */
export interface GestureAreaProps {
  /** Callback when draw action is triggered */
  onDrawCard?: () => void;
  /** Callback when discard action is triggered with gesture data */
  onDiscardCard?: (gesture?: SwipeGesture) => void;
  /** Whether gesture area is enabled */
  enabled?: boolean;
  /** Show visual feedback during gestures */
  showVisualFeedback?: boolean;
  /** Show accessibility button controls */
  showAccessibilityControls?: boolean;
  /** User control preferences */
  controlPreferences?: Partial<ControlPreferences>;
  /** Custom CSS classes */
  className?: string;
  /** Component identifier */
  id?: string;
  /** Content to display in gesture area */
  children?: React.ReactNode;
}

/**
 * Complete gesture interaction area with accessibility support
 * Provides touch gestures, mouse interactions, and keyboard controls
 * 
 * @example
 * ```tsx
 * <GestureArea
 *   onDrawCard={() => gameEngine.drawCard()}
 *   onDiscardCard={(gesture) => gameEngine.discardCard(selectedCard)}
 *   showVisualFeedback={true}
 *   showAccessibilityControls={true}
 *   controlPreferences={{ gestureSensitivity: 'medium' }}
 * >
 *   <div className="text-center p-8">
 *     <h3>Swipe to interact with cards</h3>
 *     <p>Swipe down to draw, swipe up to discard</p>
 *   </div>
 * </GestureArea>
 * ```
 */
export const GestureArea: React.FC<GestureAreaProps> = ({
  onDrawCard,
  onDiscardCard,
  enabled = true,
  showVisualFeedback = true,
  showAccessibilityControls = true,
  controlPreferences,
  className = '',
  id = 'gesture-area',
  children
}) => {
  const deviceCapabilities = useMemo(() => detectDeviceCapabilities(), []);

  /**
   * Handle swipe down gesture for drawing cards
   */
  const handleSwipeDown = useCallback((_gesture: SwipeGesture) => {
    if (!enabled || !onDrawCard) return;
    onDrawCard();
  }, [enabled, onDrawCard]);

  /**
   * Handle swipe up gesture for discarding cards
   */
  const handleSwipeUp = useCallback((gesture: SwipeGesture) => {
    if (!enabled || !onDiscardCard) return;
    onDiscardCard(gesture);
  }, [enabled, onDiscardCard]);

  /**
   * Handle accessibility draw action
   */
  const handleAccessibilityDraw = useCallback(() => {
    if (!enabled || !onDrawCard) return;
    onDrawCard();
  }, [enabled, onDrawCard]);

  /**
   * Handle accessibility discard action
   */
  const handleAccessibilityDiscard = useCallback(() => {
    if (!enabled || !onDiscardCard) return;
    // Create mock gesture for consistency
    onDiscardCard();
  }, [enabled, onDiscardCard]);

  /**
   * Create TouchHandler configuration based on preferences and device capabilities
   */
  const touchHandlerConfig: TouchHandlerConfig = useMemo(() => {
    const defaultPreferences: ControlPreferences = {
      primaryInput: deviceCapabilities.primaryInput,
      gestureSensitivity: 'medium',
      enableHaptics: deviceCapabilities.hasTouch,
      enableSoundFeedback: true
    };

    const mergedPreferences = { ...defaultPreferences, ...controlPreferences };

    return {
      enableKeyboard: deviceCapabilities.hasKeyboard,
      enableMouse: deviceCapabilities.hasMouse || deviceCapabilities.hasTrackpad,
      preferences: mergedPreferences,
      ariaLabels: {
        'draw': 'Draw a new card from the deck',
        'discard': 'Discard the selected card',
        'draw-success': 'Card drawn successfully',
        'discard-success': 'Card discarded successfully',
        'instructions': 'Use gestures or controls to interact with cards. Swipe down or use Draw button to draw cards. Swipe up or use Discard button to discard cards.'
      }
    };
  }, [deviceCapabilities, controlPreferences]);

  /**
   * Determine layout based on device capabilities and preferences
   */
  const showSwipeDetector = deviceCapabilities.hasTouch || deviceCapabilities.hasMouse;
  const showTouchHandler = showAccessibilityControls && (
    !deviceCapabilities.hasTouch || 
    controlPreferences?.primaryInput === 'keyboard' ||
    controlPreferences?.primaryInput === 'mouse' ||
    controlPreferences?.primaryInput === 'trackpad'
  );

  const containerClasses = [
    'relative w-full min-h-[400px] bg-gradient-to-br from-blue-50 to-indigo-100',
    'dark:from-gray-800 dark:to-gray-900 rounded-xl shadow-lg',
    'border border-gray-200 dark:border-gray-700',
    enabled ? 'opacity-100' : 'opacity-50',
    className
  ].filter(Boolean).join(' ');

  return (
    <div
      className={containerClasses}
      id={id}
      role="region"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
    >
      {/* Region title for screen readers */}
      <div id={`${id}-title`} className="sr-only">
        Card Interaction Area
      </div>

      {/* Region description for screen readers */}
      <div id={`${id}-description`} className="sr-only">
        Interactive area for drawing and discarding cards using gestures or controls
      </div>

      {/* Main gesture detection area */}
      {showSwipeDetector && (
        <SwipeDetector
          onSwipeDown={handleSwipeDown}
          onSwipeUp={handleSwipeUp}
          enabled={enabled}
          showVisualFeedback={showVisualFeedback}
          areaId={`${id}-swipe`}
          className="absolute inset-0"
        >
          {/* Content area */}
          <div className="flex flex-col items-center justify-center h-full p-8">
            {children || (
              <motion.div
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="mb-4">
                  <motion.div
                    className="text-6xl mb-2"
                    animate={{ 
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, -5, 0] 
                    }}
                    transition={{ 
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut" 
                    }}
                  >
                    🎴
                  </motion.div>
                </div>
                
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  Gesture Area
                </h3>
                
                <p className="text-gray-600 dark:text-gray-400 text-sm max-w-xs">
                  {deviceCapabilities.hasTouch 
                    ? "Swipe down to draw cards, swipe up to discard"
                    : "Click and drag down to draw cards, drag up to discard"
                  }
                </p>

                {/* Device-specific hints */}
                <div className="mt-4 text-xs text-gray-500 dark:text-gray-500">
                  <div>Device: {deviceCapabilities.primaryInput}</div>
                  {deviceCapabilities.hasKeyboard && (
                    <div className="mt-1">Keyboard shortcuts available below</div>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        </SwipeDetector>
      )}

      {/* Accessibility controls overlay */}
      {showTouchHandler && (
        <motion.div
          className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <TouchHandler
            config={touchHandlerConfig}
            onDraw={handleAccessibilityDraw}
            onDiscard={handleAccessibilityDiscard}
            enabled={enabled}
            showButtons={true}
            id={`${id}-touch`}
            className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg shadow-xl"
          />
        </motion.div>
      )}

      {/* Status indicator */}
      <div className="absolute top-4 right-4 z-10">
        <motion.div
          className={`w-3 h-3 rounded-full ${
            enabled 
              ? 'bg-green-400 shadow-green-400/50' 
              : 'bg-red-400 shadow-red-400/50'
          } shadow-lg`}
          animate={{ 
            scale: enabled ? [1, 1.2, 1] : 1,
            opacity: enabled ? [0.7, 1, 0.7] : 0.5
          }}
          transition={{ 
            duration: 2,
            repeat: enabled ? Infinity : 0,
            ease: "easeInOut"
          }}
          aria-label={enabled ? "Gesture area active" : "Gesture area disabled"}
        />
      </div>

      {/* Performance indicator (dev mode) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="absolute top-4 left-4 z-10 text-xs text-gray-500 dark:text-gray-400 font-mono">
          <div>Primary: {deviceCapabilities.primaryInput}</div>
          <div>Touch: {deviceCapabilities.hasTouch ? '✓' : '✗'}</div>
          <div>DPR: {deviceCapabilities.pixelRatio}</div>
        </div>
      )}
    </div>
  );
};

export default GestureArea;
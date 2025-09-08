/**
 * SwipeDetector Component - Handles swipe gestures for card drawing and discarding
 * Optimized for <100ms response time with visual feedback and accessibility support
 * @packageDocumentation
 */

'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GestureRecognizer } from '@/lib/game/GestureRecognizer';
import { gestureEventDispatcher } from '@/lib/game/GestureEventDispatcher';
import { detectDeviceCapabilities, createOptimizedGestureConfig, createAriaLabel } from '@/lib/game/gestureUtils';
import type { SwipeGesture, GestureCallbacks, Position } from '@environmental-blackjack/shared';

/**
 * Props for SwipeDetector component
 */
export interface SwipeDetectorProps {
  /** Callback when swipe down is detected (draw card) */
  onSwipeDown?: (gesture: SwipeGesture) => void;
  /** Callback when swipe up is detected (discard card) */
  onSwipeUp?: (gesture: SwipeGesture) => void;
  /** Whether the detector is enabled */
  enabled?: boolean;
  /** Custom CSS classes */
  className?: string;
  /** Children to render inside detector area */
  children?: React.ReactNode;
  /** Show visual feedback during gestures */
  showVisualFeedback?: boolean;
  /** Minimum area height for gesture detection */
  minHeight?: number;
  /** Area identifier for analytics and debugging */
  areaId?: string;
}

/**
 * Visual feedback state for gesture recognition
 */
interface VisualFeedbackState {
  isActive: boolean;
  position: Position;
  direction: 'up' | 'down' | null;
  progress: number;
}

/**
 * SwipeDetector component for handling card game gestures
 * Provides touch, mouse, and keyboard accessibility with visual feedback
 * 
 * @example
 * ```tsx
 * <SwipeDetector
 *   onSwipeDown={() => drawCard()}
 *   onSwipeUp={(gesture) => discardCard(gesture)}
 *   showVisualFeedback={true}
 *   className="game-gesture-area"
 * >
 *   <div>Swipe here to interact with cards</div>
 * </SwipeDetector>
 * ```
 */
export const SwipeDetector: React.FC<SwipeDetectorProps> = ({
  onSwipeDown,
  onSwipeUp,
  enabled = true,
  className = '',
  children,
  showVisualFeedback = true,
  minHeight = 200,
  areaId = 'swipe-detector'
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const gestureRecognizerRef = useRef<GestureRecognizer | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [visualFeedback, setVisualFeedback] = useState<VisualFeedbackState>({
    isActive: false,
    position: { x: 0, y: 0 },
    direction: null,
    progress: 0
  });

  /**
   * Handle gesture start with visual feedback
   */
  const handleGestureStart = useCallback((position: Position) => {
    if (!showVisualFeedback) return;

    setVisualFeedback({
      isActive: true,
      position,
      direction: null,
      progress: 0
    });
  }, [showVisualFeedback]);

  /**
   * Handle gesture move with progress tracking
   */
  const handleGestureMove = useCallback((position: Position) => {
    if (!showVisualFeedback || !visualFeedback.isActive) return;

    const startPos = visualFeedback.position;
    const deltaY = position.y - startPos.y;
    const distance = Math.abs(deltaY);
    const direction = deltaY > 0 ? 'down' : 'up';
    const progress = Math.min(distance / 100, 1); // Normalize to 0-1

    setVisualFeedback(prev => ({
      ...prev,
      direction,
      progress
    }));
  }, [showVisualFeedback, visualFeedback.isActive, visualFeedback.position]);

  /**
   * Handle gesture end and cleanup visual feedback
   */
  const handleGestureEnd = useCallback((gesture: SwipeGesture | null) => {
    if (showVisualFeedback) {
      // Brief delay to show completion before hiding
      setTimeout(() => {
        setVisualFeedback({
          isActive: false,
          position: { x: 0, y: 0 },
          direction: null,
          progress: 0
        });
      }, gesture?.isValid ? 150 : 50);
    }
  }, [showVisualFeedback]);

  /**
   * Handle validated swipe down gesture
   */
  const handleSwipeDown = useCallback((gesture: SwipeGesture) => {
    if (!enabled || !onSwipeDown) return;

    // Dispatch event for analytics and debugging
    gestureEventDispatcher.dispatchGestureEvent(
      'swipe-down',
      gesture,
      gestureRecognizerRef.current?.getCurrentDeviceType() || 'mouse',
      areaId
    );

    onSwipeDown(gesture);
  }, [enabled, onSwipeDown, areaId]);

  /**
   * Handle validated swipe up gesture
   */
  const handleSwipeUp = useCallback((gesture: SwipeGesture) => {
    if (!enabled || !onSwipeUp) return;

    // Dispatch event for analytics and debugging
    gestureEventDispatcher.dispatchGestureEvent(
      'swipe-up',
      gesture,
      gestureRecognizerRef.current?.getCurrentDeviceType() || 'mouse',
      areaId
    );

    onSwipeUp(gesture);
  }, [enabled, onSwipeUp, areaId]);

  /**
   * Initialize gesture recognition system
   */
  useEffect(() => {
    if (!containerRef.current || !enabled) return;

    const deviceCapabilities = detectDeviceCapabilities();
    const gestureConfig = createOptimizedGestureConfig(deviceCapabilities);

    const callbacks: GestureCallbacks = {
      onSwipeDown: handleSwipeDown,
      onSwipeUp: handleSwipeUp,
      onGestureStart: handleGestureStart,
      onGestureMove: handleGestureMove,
      onGestureEnd: handleGestureEnd
    };

    const recognizer = new GestureRecognizer(callbacks, gestureConfig);
    recognizer.attachToElement(containerRef.current);
    recognizer.calibrateForDevice(deviceCapabilities.primaryInput);

    gestureRecognizerRef.current = recognizer;
    setIsInitialized(true);

    return () => {
      if (gestureRecognizerRef.current) {
        gestureRecognizerRef.current.destroy();
        gestureRecognizerRef.current = null;
      }
      setIsInitialized(false);
    };
  }, [enabled, handleSwipeDown, handleSwipeUp, handleGestureStart, handleGestureMove, handleGestureEnd]);

  /**
   * Keyboard event handler for accessibility
   */
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (!enabled) return;

    switch (event.key) {
      case 'ArrowDown':
      case 'Enter':
        if (onSwipeDown) {
          event.preventDefault();
          const mockGesture: SwipeGesture = {
            direction: 'down',
            data: {
              startPosition: { x: 0, y: 0 },
              endPosition: { x: 0, y: 100 },
              velocity: 1.0,
              direction: 90,
              distance: 100,
              duration: 200
            },
            isValid: true
          };
          handleSwipeDown(mockGesture);
        }
        break;
      case 'ArrowUp':
      case ' ':
        if (onSwipeUp) {
          event.preventDefault();
          const mockGesture: SwipeGesture = {
            direction: 'up',
            data: {
              startPosition: { x: 0, y: 100 },
              endPosition: { x: 0, y: 0 },
              velocity: 1.0,
              direction: -90,
              distance: 100,
              duration: 200
            },
            isValid: true
          };
          handleSwipeUp(mockGesture);
        }
        break;
    }
  }, [enabled, onSwipeDown, onSwipeUp, handleSwipeDown, handleSwipeUp]);

  const containerClasses = [
    'relative overflow-hidden select-none',
    'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50',
    'cursor-pointer touch-manipulation',
    enabled ? 'opacity-100' : 'opacity-50 pointer-events-none',
    className
  ].filter(Boolean).join(' ');

  const ariaLabel = createAriaLabel('swipe', 'gesture area');

  return (
    <motion.div
      ref={containerRef}
      className={containerClasses}
      style={{ minHeight }}
      tabIndex={enabled ? 0 : -1}
      role="button"
      aria-label={ariaLabel}
      aria-describedby={`${areaId}-instructions`}
      onKeyDown={handleKeyDown}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      {/* Screen reader instructions */}
      <div id={`${areaId}-instructions`} className="sr-only">
        Use arrow keys or swipe gestures to interact. 
        Arrow down or Enter to draw card. 
        Arrow up or Space to discard card.
      </div>

      {/* Main content area */}
      <div className="h-full w-full">
        {children}
      </div>

      {/* Visual feedback overlay */}
      <AnimatePresence>
        {showVisualFeedback && visualFeedback.isActive && (
          <motion.div
            className="absolute inset-0 pointer-events-none z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
          >
            {/* Gesture progress indicator */}
            <motion.div
              className={`absolute w-2 h-16 rounded-full ${
                visualFeedback.direction === 'down'
                  ? 'bg-green-400 shadow-green-400/50'
                  : visualFeedback.direction === 'up'
                  ? 'bg-red-400 shadow-red-400/50'
                  : 'bg-blue-400 shadow-blue-400/50'
              } shadow-lg`}
              style={{
                left: visualFeedback.position.x - 4,
                top: visualFeedback.position.y - 32
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: Math.max(0.5, visualFeedback.progress), 
                opacity: 0.8 
              }}
              transition={{ duration: 0.1 }}
            />

            {/* Direction arrow */}
            {visualFeedback.direction && visualFeedback.progress > 0.3 && (
              <motion.div
                className={`absolute text-2xl ${
                  visualFeedback.direction === 'down' ? 'text-green-400' : 'text-red-400'
                }`}
                style={{
                  left: visualFeedback.position.x + 20,
                  top: visualFeedback.position.y - 12
                }}
                initial={{ scale: 0, rotate: 0 }}
                animate={{ 
                  scale: 1, 
                  rotate: visualFeedback.direction === 'down' ? 180 : 0 
                }}
                transition={{ duration: 0.2 }}
              >
                ↑
              </motion.div>
            )}

            {/* Ripple effect */}
            <motion.div
              className="absolute rounded-full border-2 border-blue-400/30"
              style={{
                left: visualFeedback.position.x - 25,
                top: visualFeedback.position.y - 25,
                width: 50,
                height: 50
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: 1 + visualFeedback.progress * 2, 
                opacity: 0.3 - visualFeedback.progress * 0.3 
              }}
              transition={{ duration: 0.3 }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading indicator while initializing */}
      {enabled && !isInitialized && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/5">
          <motion.div
            className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
        </div>
      )}
    </motion.div>
  );
};

export default SwipeDetector;
/**
 * Gesture utility functions for device detection, calibration, and helper methods
 * Provides cross-device compatibility and performance optimization utilities
 * @packageDocumentation
 */

import type {
  DeviceType,
  GestureConfig,
  Position,
  GestureData
} from '@environmental-blackjack/shared';

/**
 * Device capability detection result
 */
export interface DeviceCapabilities {
  /** Whether device supports touch input */
  hasTouch: boolean;
  /** Whether device supports mouse input */
  hasMouse: boolean;
  /** Whether device supports trackpad gestures */
  hasTrackpad: boolean;
  /** Whether device supports keyboard input */
  hasKeyboard: boolean;
  /** Primary input method */
  primaryInput: DeviceType;
  /** Screen pixel ratio for scaling */
  pixelRatio: number;
}

/**
 * Detect device type and capabilities for gesture calibration
 * @returns Device capabilities and primary input method
 * 
 * @example
 * ```typescript
 * const capabilities = detectDeviceCapabilities();
 * console.log('Primary input:', capabilities.primaryInput);
 * console.log('Touch support:', capabilities.hasTouch);
 * ```
 */
export function detectDeviceCapabilities(): DeviceCapabilities {
  const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const hasMouse = window.matchMedia('(pointer: fine)').matches;
  const hasTrackpad = navigator.userAgent.includes('Mac') && !hasTouch;
  const hasKeyboard = true; // Assume keyboard is always available
  const pixelRatio = window.devicePixelRatio || 1;

  let primaryInput: DeviceType;
  
  if (hasTouch) {
    primaryInput = 'touch';
  } else if (hasTrackpad) {
    primaryInput = 'trackpad';
  } else {
    primaryInput = 'mouse';
  }

  return {
    hasTouch,
    hasMouse,
    hasTrackpad,
    hasKeyboard,
    primaryInput,
    pixelRatio
  };
}

/**
 * Create optimized gesture configuration based on device capabilities
 * @param deviceCapabilities - Detected device capabilities
 * @param userPreferences - Optional user preference overrides
 * @returns Optimized gesture configuration
 * 
 * @example
 * ```typescript
 * const capabilities = detectDeviceCapabilities();
 * const config = createOptimizedGestureConfig(capabilities);
 * ```
 */
export function createOptimizedGestureConfig(
  deviceCapabilities: DeviceCapabilities,
  userPreferences?: Partial<GestureConfig>
): GestureConfig {
  const baseConfig: GestureConfig = {
    minSwipeDistance: 50,
    maxGestureTime: 1000,
    minSwipeVelocity: 0.1,
    deviceCalibration: {
      touch: {
        sensitivityMultiplier: 1.0,
        distanceThreshold: 50 * deviceCapabilities.pixelRatio,
        velocityThreshold: 0.1
      },
      mouse: {
        sensitivityMultiplier: 1.2,
        distanceThreshold: 40 * deviceCapabilities.pixelRatio,
        velocityThreshold: 0.15
      },
      trackpad: {
        sensitivityMultiplier: 0.8,
        distanceThreshold: 60 * deviceCapabilities.pixelRatio,
        velocityThreshold: 0.08
      },
      keyboard: {
        sensitivityMultiplier: 1.0,
        distanceThreshold: 0,
        velocityThreshold: 0
      }
    }
  };

  // Adjust based on primary input device
  const primaryCalibration = baseConfig.deviceCalibration[deviceCapabilities.primaryInput];
  baseConfig.minSwipeDistance = primaryCalibration.distanceThreshold;
  baseConfig.minSwipeVelocity = primaryCalibration.velocityThreshold;

  // Apply user preferences if provided
  return userPreferences ? { ...baseConfig, ...userPreferences } : baseConfig;
}

/**
 * Calculate distance between two positions
 * @param start - Starting position
 * @param end - Ending position
 * @returns Distance in pixels
 * 
 * @example
 * ```typescript
 * const distance = calculateDistance({x: 0, y: 0}, {x: 100, y: 100});
 * console.log('Distance:', distance); // 141.42...
 * ```
 */
export function calculateDistance(start: Position, end: Position): number {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  return Math.sqrt(deltaX * deltaX + deltaY * deltaY);
}

/**
 * Calculate velocity between two positions over time
 * @param start - Starting position
 * @param end - Ending position
 * @param duration - Time duration in milliseconds
 * @returns Velocity in pixels per millisecond
 * 
 * @example
 * ```typescript
 * const velocity = calculateVelocity({x: 0, y: 0}, {x: 100, y: 0}, 500);
 * console.log('Velocity:', velocity); // 0.2 pixels/ms
 * ```
 */
export function calculateVelocity(start: Position, end: Position, duration: number): number {
  if (duration <= 0) return 0;
  
  const distance = calculateDistance(start, end);
  return distance / duration;
}

/**
 * Calculate angle between two positions in degrees
 * @param start - Starting position
 * @param end - Ending position
 * @returns Angle in degrees (-180 to 180)
 * 
 * @example
 * ```typescript
 * const angle = calculateAngle({x: 0, y: 0}, {x: 100, y: 100});
 * console.log('Angle:', angle); // 45 degrees
 * ```
 */
export function calculateAngle(start: Position, end: Position): number {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  return Math.atan2(deltaY, deltaX) * (180 / Math.PI);
}

/**
 * Normalize angle to 0-360 degrees range
 * @param angle - Angle in degrees
 * @returns Normalized angle between 0-360 degrees
 * 
 * @example
 * ```typescript
 * const normalized = normalizeAngle(-90);
 * console.log('Normalized angle:', normalized); // 270
 * ```
 */
export function normalizeAngle(angle: number): number {
  return ((angle % 360) + 360) % 360;
}

/**
 * Check if gesture meets minimum threshold requirements
 * @param gestureData - Gesture data to validate
 * @param config - Gesture configuration with thresholds
 * @param deviceType - Device type for calibration
 * @returns True if gesture meets thresholds
 * 
 * @example
 * ```typescript
 * const isValid = isValidGesture(gestureData, config, 'touch');
 * if (isValid) {
 *   processGesture(gestureData);
 * }
 * ```
 */
export function isValidGesture(
  gestureData: GestureData,
  config: GestureConfig,
  deviceType: DeviceType
): boolean {
  const calibration = config.deviceCalibration[deviceType];
  const minDistance = calibration?.distanceThreshold || config.minSwipeDistance;
  const minVelocity = calibration?.velocityThreshold || config.minSwipeVelocity;

  return (
    gestureData.distance >= minDistance &&
    gestureData.velocity >= minVelocity &&
    gestureData.duration <= config.maxGestureTime &&
    gestureData.duration > 0
  );
}

/**
 * Throttle function calls to improve performance
 * @param func - Function to throttle
 * @param limit - Minimum time between calls in milliseconds
 * @returns Throttled function
 * 
 * @example
 * ```typescript
 * const throttledHandler = throttle((event) => {
 *   console.log('Gesture move:', event);
 * }, 16); // 60fps
 * ```
 */
export function throttle<T extends (...args: never[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return function(this: unknown, ...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Debounce function calls to prevent rapid repeated execution
 * @param func - Function to debounce
 * @param delay - Delay in milliseconds before execution
 * @returns Debounced function
 * 
 * @example
 * ```typescript
 * const debouncedValidation = debounce((gesture) => {
 *   validateGesture(gesture);
 * }, 100);
 * ```
 */
export function debounce<T extends (...args: never[]) => unknown>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  
  return function(this: unknown, ...args: Parameters<T>) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * Create ARIA labels for accessibility
 * @param gestureType - Type of gesture
 * @param context - Context for the gesture (e.g., 'card', 'deck')
 * @returns ARIA label string
 * 
 * @example
 * ```typescript
 * const label = createAriaLabel('swipe-down', 'deck');
 * console.log(label); // "Swipe down on deck to draw card"
 * ```
 */
export function createAriaLabel(gestureType: string, context: string): string {
  const gestureActions: Record<string, string> = {
    'swipe-down': 'draw card',
    'swipe-up': 'discard card',
    'tap': 'select',
    'long-press': 'show options'
  };

  const action = gestureActions[gestureType] || 'interact';
  return `${gestureType.replace('-', ' ')} on ${context} to ${action}`;
}

/**
 * Format gesture data for debugging and analytics
 * @param gestureData - Gesture data to format
 * @returns Formatted debug string
 * 
 * @example
 * ```typescript
 * const debugInfo = formatGestureForDebug(gestureData);
 * console.log('Gesture:', debugInfo);
 * ```
 */
export function formatGestureForDebug(gestureData: GestureData): string {
  return `Gesture: distance=${gestureData.distance.toFixed(1)}px, ` +
         `velocity=${gestureData.velocity.toFixed(3)}px/ms, ` +
         `duration=${gestureData.duration}ms, ` +
         `angle=${gestureData.direction.toFixed(1)}°`;
}
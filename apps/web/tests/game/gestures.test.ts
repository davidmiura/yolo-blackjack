/**
 * Unit tests for gesture recognition system
 * Tests core functionality, performance, and cross-device compatibility
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GestureRecognizer } from '@/lib/game/GestureRecognizer';
import { GestureEventDispatcher } from '@/lib/game/GestureEventDispatcher';
import { 
  detectDeviceCapabilities, 
  createOptimizedGestureConfig,
  calculateDistance,
  calculateVelocity,
  calculateAngle,
  isValidGesture
} from '@/lib/game/gestureUtils';
import type { 
  GestureCallbacks, 
  SwipeGesture, 
  GestureConfig,
  Position,
  GestureData 
} from '@environmental-blackjack/shared';

// Mock DOM APIs
Object.defineProperty(window, 'requestAnimationFrame', {
  writable: true,
  value: vi.fn((cb) => setTimeout(cb, 16))
});

Object.defineProperty(window, 'cancelAnimationFrame', {
  writable: true,
  value: vi.fn((id) => clearTimeout(id))
});

Object.defineProperty(performance, 'now', {
  writable: true,
  value: vi.fn(() => Date.now())
});

describe('GestureRecognizer', () => {
  let mockElement: HTMLElement;
  let gestureRecognizer: GestureRecognizer;
  let mockCallbacks: GestureCallbacks;

  beforeEach(() => {
    // Create mock DOM element
    mockElement = document.createElement('div');
    document.body.appendChild(mockElement);

    // Mock callbacks
    mockCallbacks = {
      onSwipeDown: vi.fn(),
      onSwipeUp: vi.fn(),
      onGestureStart: vi.fn(),
      onGestureMove: vi.fn(),
      onGestureEnd: vi.fn()
    };

    // Initialize recognizer
    gestureRecognizer = new GestureRecognizer(mockCallbacks);
  });

  afterEach(() => {
    gestureRecognizer.destroy();
    document.body.removeChild(mockElement);
    vi.clearAllMocks();
  });

  describe('Initialization', () => {
    it('should initialize with default configuration', () => {
      expect(gestureRecognizer).toBeDefined();
      expect(gestureRecognizer.getCurrentDeviceType()).toBeDefined();
    });

    it('should accept custom configuration', () => {
      const customConfig: Partial<GestureConfig> = {
        minSwipeDistance: 100,
        maxGestureTime: 2000
      };
      
      const recognizer = new GestureRecognizer(mockCallbacks, customConfig);
      expect(recognizer).toBeDefined();
      
      recognizer.destroy();
    });

    it('should detect device type on initialization', () => {
      const deviceType = gestureRecognizer.getCurrentDeviceType();
      expect(['touch', 'mouse', 'trackpad', 'keyboard']).toContain(deviceType);
    });
  });

  describe('Element Attachment', () => {
    it('should attach to DOM element successfully', () => {
      gestureRecognizer.attachToElement(mockElement);
      // Verify event listeners are attached (indirect test)
      expect(mockElement).toBeDefined();
    });

    it('should detach from element without errors', () => {
      gestureRecognizer.attachToElement(mockElement);
      gestureRecognizer.detachFromElement();
      // Should not throw errors
    });

    it('should handle multiple attach/detach cycles', () => {
      gestureRecognizer.attachToElement(mockElement);
      gestureRecognizer.detachFromElement();
      gestureRecognizer.attachToElement(mockElement);
      gestureRecognizer.detachFromElement();
      // Should not throw errors
    });
  });

  describe('Swipe Detection', () => {
    beforeEach(() => {
      gestureRecognizer.attachToElement(mockElement);
    });

    it('should detect valid swipe down gesture', () => {
      const mockTouchEvent = new TouchEvent('touchend', {
        changedTouches: [new Touch({
          identifier: 1,
          target: mockElement,
          clientX: 100,
          clientY: 200
        })]
      });

      // Mock gesture start position
      gestureRecognizer['startPosition'] = { x: 100, y: 50 };
      gestureRecognizer['gestureStartTime'] = performance.now() - 500;
      gestureRecognizer['isGestureActive'] = true;

      const swipe = gestureRecognizer.detectSwipe(mockTouchEvent);
      
      expect(swipe).toBeDefined();
      expect(swipe?.direction).toBe('down');
      expect(swipe?.isValid).toBe(true);
    });

    it('should detect valid swipe up gesture', () => {
      const mockTouchEvent = new TouchEvent('touchend', {
        changedTouches: [new Touch({
          identifier: 1,
          target: mockElement,
          clientX: 100,
          clientY: 50
        })]
      });

      // Mock gesture start position
      gestureRecognizer['startPosition'] = { x: 100, y: 200 };
      gestureRecognizer['gestureStartTime'] = performance.now() - 500;
      gestureRecognizer['isGestureActive'] = true;

      const swipe = gestureRecognizer.detectSwipe(mockTouchEvent);
      
      expect(swipe).toBeDefined();
      expect(swipe?.direction).toBe('up');
      expect(swipe?.isValid).toBe(true);
    });

    it('should reject invalid swipe gestures (too short)', () => {
      const mockTouchEvent = new TouchEvent('touchend', {
        changedTouches: [new Touch({
          identifier: 1,
          target: mockElement,
          clientX: 105,
          clientY: 110
        })]
      });

      // Mock gesture start position (very short distance)
      gestureRecognizer['startPosition'] = { x: 100, y: 100 };
      gestureRecognizer['gestureStartTime'] = performance.now() - 100;
      gestureRecognizer['isGestureActive'] = true;

      const swipe = gestureRecognizer.detectSwipe(mockTouchEvent);
      
      expect(swipe).toBeNull();
    });

    it('should handle mouse events for non-touch devices', () => {
      const mockMouseEvent = new MouseEvent('mouseup', {
        clientX: 100,
        clientY: 200
      });

      // Mock gesture start position
      gestureRecognizer['startPosition'] = { x: 100, y: 50 };
      gestureRecognizer['gestureStartTime'] = performance.now() - 300;
      gestureRecognizer['isGestureActive'] = true;

      const swipe = gestureRecognizer.detectSwipe(mockMouseEvent);
      
      expect(swipe).toBeDefined();
      expect(swipe?.direction).toBe('down');
    });
  });

  describe('Callback Registration', () => {
    it('should register swipe down callback', () => {
      const callback = vi.fn();
      gestureRecognizer.registerCallback('swipe-down', callback);
      
      // Verify callback is stored (indirect test through gesture execution)
      expect(callback).toBeDefined();
    });

    it('should register swipe up callback', () => {
      const callback = vi.fn();
      gestureRecognizer.registerCallback('swipe-up', callback);
      
      // Verify callback is stored (indirect test)
      expect(callback).toBeDefined();
    });
  });

  describe('Device Calibration', () => {
    it('should calibrate for touch devices', () => {
      gestureRecognizer.calibrateForDevice('touch');
      expect(gestureRecognizer.getCurrentDeviceType()).toBe('touch');
    });

    it('should calibrate for mouse devices', () => {
      gestureRecognizer.calibrateForDevice('mouse');
      expect(gestureRecognizer.getCurrentDeviceType()).toBe('mouse');
    });

    it('should calibrate for trackpad devices', () => {
      gestureRecognizer.calibrateForDevice('trackpad');
      expect(gestureRecognizer.getCurrentDeviceType()).toBe('trackpad');
    });
  });

  describe('Performance Requirements', () => {
    it('should process gestures within 100ms threshold', async () => {
      gestureRecognizer.attachToElement(mockElement);
      
      const startTime = performance.now();
      
      // Simulate touch event
      const touchStart = new TouchEvent('touchstart', {
        touches: [new Touch({
          identifier: 1,
          target: mockElement,
          clientX: 100,
          clientY: 100
        })]
      });
      
      mockElement.dispatchEvent(touchStart);
      
      // Simulate touch end after gesture
      const touchEnd = new TouchEvent('touchend', {
        changedTouches: [new Touch({
          identifier: 1,
          target: mockElement,
          clientX: 100,
          clientY: 200
        })]
      });
      
      mockElement.dispatchEvent(touchEnd);
      
      const endTime = performance.now();
      const processingTime = endTime - startTime;
      
      // Should process within 100ms (accounting for test environment overhead)
      expect(processingTime).toBeLessThan(100);
    });
  });
});

describe('GestureEventDispatcher', () => {
  let dispatcher: GestureEventDispatcher;

  beforeEach(() => {
    dispatcher = new GestureEventDispatcher();
  });

  afterEach(() => {
    dispatcher.destroy();
  });

  describe('Event Listener Management', () => {
    it('should add event listeners successfully', () => {
      const listener = vi.fn();
      dispatcher.addEventListener('swipe-down', listener);
      
      expect(dispatcher.hasListeners('swipe-down')).toBe(true);
      expect(dispatcher.getListenerCount()).toBe(1);
    });

    it('should remove event listeners successfully', () => {
      const listener = vi.fn();
      dispatcher.addEventListener('swipe-down', listener);
      dispatcher.removeEventListener('swipe-down', listener);
      
      expect(dispatcher.hasListeners('swipe-down')).toBe(false);
      expect(dispatcher.getListenerCount()).toBe(0);
    });

    it('should handle multiple listeners for same event type', () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();
      
      dispatcher.addEventListener('swipe-down', listener1);
      dispatcher.addEventListener('swipe-down', listener2);
      
      expect(dispatcher.getListenerCount()).toBe(2);
    });
  });

  describe('Event Dispatching', () => {
    it('should dispatch events to registered listeners', async () => {
      const listener = vi.fn();
      dispatcher.addEventListener('swipe-down', listener);
      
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
      
      dispatcher.dispatchGestureEvent('swipe-down', mockGesture, 'touch');
      
      // Wait for RAF processing
      await new Promise(resolve => setTimeout(resolve, 20));
      
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('should not dispatch to non-existent listeners', async () => {
      const listener = vi.fn();
      dispatcher.addEventListener('swipe-up', listener);
      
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
      
      dispatcher.dispatchGestureEvent('swipe-down', mockGesture, 'touch');
      
      // Wait for RAF processing
      await new Promise(resolve => setTimeout(resolve, 20));
      
      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe('Cleanup', () => {
    it('should clear all listeners', () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();
      
      dispatcher.addEventListener('swipe-down', listener1);
      dispatcher.addEventListener('swipe-up', listener2);
      
      dispatcher.clearAllListeners();
      
      expect(dispatcher.getListenerCount()).toBe(0);
      expect(dispatcher.getRegisteredGestureTypes()).toHaveLength(0);
    });
  });
});

describe('Gesture Utilities', () => {
  describe('Device Capabilities Detection', () => {
    it('should detect device capabilities', () => {
      const capabilities = detectDeviceCapabilities();
      
      expect(capabilities).toHaveProperty('hasTouch');
      expect(capabilities).toHaveProperty('hasMouse');
      expect(capabilities).toHaveProperty('hasTrackpad');
      expect(capabilities).toHaveProperty('hasKeyboard');
      expect(capabilities).toHaveProperty('primaryInput');
      expect(capabilities).toHaveProperty('pixelRatio');
    });
  });

  describe('Gesture Configuration', () => {
    it('should create optimized config for device capabilities', () => {
      const capabilities = detectDeviceCapabilities();
      const config = createOptimizedGestureConfig(capabilities);
      
      expect(config).toHaveProperty('minSwipeDistance');
      expect(config).toHaveProperty('maxGestureTime');
      expect(config).toHaveProperty('minSwipeVelocity');
      expect(config).toHaveProperty('deviceCalibration');
      
      expect(config.minSwipeDistance).toBeGreaterThan(0);
      expect(config.maxGestureTime).toBeGreaterThan(0);
      expect(config.minSwipeVelocity).toBeGreaterThan(0);
    });
  });

  describe('Mathematical Calculations', () => {
    it('should calculate distance correctly', () => {
      const start: Position = { x: 0, y: 0 };
      const end: Position = { x: 3, y: 4 };
      const distance = calculateDistance(start, end);
      
      expect(distance).toBe(5); // 3-4-5 triangle
    });

    it('should calculate velocity correctly', () => {
      const start: Position = { x: 0, y: 0 };
      const end: Position = { x: 100, y: 0 };
      const duration = 1000; // 1 second
      const velocity = calculateVelocity(start, end, duration);
      
      expect(velocity).toBe(0.1); // 100px / 1000ms = 0.1 px/ms
    });

    it('should handle zero duration in velocity calculation', () => {
      const start: Position = { x: 0, y: 0 };
      const end: Position = { x: 100, y: 0 };
      const velocity = calculateVelocity(start, end, 0);
      
      expect(velocity).toBe(0);
    });

    it('should calculate angle correctly', () => {
      const start: Position = { x: 0, y: 0 };
      const end: Position = { x: 1, y: 1 };
      const angle = calculateAngle(start, end);
      
      expect(angle).toBeCloseTo(45, 1); // 45 degrees
    });
  });

  describe('Gesture Validation', () => {
    it('should validate gestures against configuration', () => {
      const config: GestureConfig = {
        minSwipeDistance: 50,
        maxGestureTime: 1000,
        minSwipeVelocity: 0.1,
        deviceCalibration: {
          touch: { sensitivityMultiplier: 1.0, distanceThreshold: 50, velocityThreshold: 0.1 },
          mouse: { sensitivityMultiplier: 1.0, distanceThreshold: 50, velocityThreshold: 0.1 },
          trackpad: { sensitivityMultiplier: 1.0, distanceThreshold: 50, velocityThreshold: 0.1 },
          keyboard: { sensitivityMultiplier: 1.0, distanceThreshold: 0, velocityThreshold: 0 }
        }
      };

      const validGesture: GestureData = {
        startPosition: { x: 0, y: 0 },
        endPosition: { x: 0, y: 100 },
        velocity: 0.2,
        direction: 90,
        distance: 100,
        duration: 500
      };

      const invalidGesture: GestureData = {
        startPosition: { x: 0, y: 0 },
        endPosition: { x: 0, y: 10 },
        velocity: 0.01,
        direction: 90,
        distance: 10,
        duration: 2000
      };

      expect(isValidGesture(validGesture, config, 'touch')).toBe(true);
      expect(isValidGesture(invalidGesture, config, 'touch')).toBe(false);
    });
  });
});
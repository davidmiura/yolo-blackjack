/**
 * GestureRecognizer - Core gesture recognition system for Environmental Blackjack
 * Handles touch, mouse, and trackpad gestures with <100ms response time requirement
 * @packageDocumentation
 */

import type {
  GestureData,
  SwipeGesture,
  GestureConfig,
  GestureCallbacks,
  Position,
  DeviceType,
  SwipeDirection,
  GestureType
} from '@environmental-blackjack/shared';

/**
 * Core gesture recognition class with optimized performance for <100ms response times
 * Supports touch, mouse, trackpad, and keyboard inputs with device-specific calibration
 * 
 * @example
 * ```typescript
 * const recognizer = new GestureRecognizer({
 *   onSwipeDown: (gesture) => drawCard(),
 *   onSwipeUp: (gesture) => discardCard(gesture.data)
 * });
 * recognizer.attachToElement(gameElement);
 * ```
 */
export class GestureRecognizer {
  private config: GestureConfig;
  private callbacks: GestureCallbacks;
  private currentDeviceType: DeviceType = 'mouse';
  private isGestureActive = false;
  private gestureStartTime = 0;
  private startPosition: Position = { x: 0, y: 0 };
  private currentPosition: Position = { x: 0, y: 0 };
  private attachedElement: HTMLElement | null = null;

  // Event listener refs for cleanup
  private boundHandlers = {
    touchStart: this.handleTouchStart.bind(this),
    touchMove: this.handleTouchMove.bind(this),
    touchEnd: this.handleTouchEnd.bind(this),
    mouseDown: this.handleMouseDown.bind(this),
    mouseMove: this.handleMouseMove.bind(this),
    mouseUp: this.handleMouseUp.bind(this),
    keyDown: this.handleKeyDown.bind(this)
  };

  /**
   * Initialize GestureRecognizer with configuration and callbacks
   * @param callbacks - Gesture event handlers
   * @param config - Optional gesture configuration (uses defaults if not provided)
   */
  constructor(callbacks: GestureCallbacks, config?: Partial<GestureConfig>) {
    this.callbacks = callbacks;
    this.config = this.createDefaultConfig(config);
    this.detectDeviceType();
  }

  /**
   * Attach gesture recognition to a DOM element
   * @param element - Target element for gesture detection
   */
  public attachToElement(element: HTMLElement): void {
    if (this.attachedElement) {
      this.detachFromElement();
    }

    this.attachedElement = element;
    this.setupEventListeners();
  }

  /**
   * Detach gesture recognition from current element
   */
  public detachFromElement(): void {
    if (!this.attachedElement) return;

    this.removeEventListeners();
    this.attachedElement = null;
  }

  /**
   * Detect swipe gesture from touch or mouse event
   * @param event - Touch or mouse event
   * @returns SwipeGesture or null if no valid swipe detected
   */
  public detectSwipe(event: TouchEvent | MouseEvent): SwipeGesture | null {
    const position = this.getEventPosition(event);
    const gestureData = this.calculateGestureData(this.startPosition, position);
    
    if (!this.isValidSwipe(gestureData)) {
      return null;
    }

    const direction = this.calculateSwipeDirection(gestureData);
    
    return {
      direction,
      data: gestureData,
      isValid: true
    };
  }

  /**
   * Register callback for specific gesture type
   * @param type - Gesture type to listen for
   * @param callback - Function to call when gesture is detected
   */
  public registerCallback(type: GestureType, callback: (gesture: SwipeGesture) => void): void {
    switch (type) {
      case 'swipe-down':
        this.callbacks.onSwipeDown = callback as (gesture: SwipeGesture) => void;
        break;
      case 'swipe-up':
        this.callbacks.onSwipeUp = callback as (gesture: SwipeGesture) => void;
        break;
    }
  }

  /**
   * Calibrate gesture recognition for specific device type
   * @param deviceType - Type of device to calibrate for
   */
  public calibrateForDevice(deviceType: DeviceType): void {
    this.currentDeviceType = deviceType;
    const calibration = this.config.deviceCalibration[deviceType];
    
    if (calibration) {
      this.config.minSwipeDistance *= calibration.sensitivityMultiplier;
      this.config.minSwipeVelocity *= calibration.sensitivityMultiplier;
    }
  }

  /**
   * Update gesture configuration
   * @param newConfig - Partial configuration to merge with existing
   */
  public updateConfig(newConfig: Partial<GestureConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Get current device type
   * @returns Current detected device type
   */
  public getCurrentDeviceType(): DeviceType {
    return this.currentDeviceType;
  }

  /**
   * Cleanup method to remove all event listeners and references
   */
  public destroy(): void {
    this.detachFromElement();
    this.callbacks = {};
  }

  // Private methods

  private createDefaultConfig(userConfig?: Partial<GestureConfig>): GestureConfig {
    const defaultConfig: GestureConfig = {
      minSwipeDistance: 50,
      maxGestureTime: 1000,
      minSwipeVelocity: 0.1,
      deviceCalibration: {
        touch: {
          sensitivityMultiplier: 1.0,
          distanceThreshold: 50,
          velocityThreshold: 0.1
        },
        mouse: {
          sensitivityMultiplier: 1.2,
          distanceThreshold: 40,
          velocityThreshold: 0.15
        },
        trackpad: {
          sensitivityMultiplier: 0.8,
          distanceThreshold: 60,
          velocityThreshold: 0.08
        },
        keyboard: {
          sensitivityMultiplier: 1.0,
          distanceThreshold: 0,
          velocityThreshold: 0
        }
      }
    };

    return userConfig ? { ...defaultConfig, ...userConfig } : defaultConfig;
  }

  private detectDeviceType(): void {
    // Detect primary input device
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      this.currentDeviceType = 'touch';
    } else if (navigator.userAgent.includes('Mac')) {
      this.currentDeviceType = 'trackpad';
    } else {
      this.currentDeviceType = 'mouse';
    }
  }

  private setupEventListeners(): void {
    if (!this.attachedElement) return;

    const element = this.attachedElement;
    
    // Touch events
    element.addEventListener('touchstart', this.boundHandlers.touchStart, { passive: false });
    element.addEventListener('touchmove', this.boundHandlers.touchMove, { passive: false });
    element.addEventListener('touchend', this.boundHandlers.touchEnd, { passive: false });
    
    // Mouse events
    element.addEventListener('mousedown', this.boundHandlers.mouseDown);
    element.addEventListener('mousemove', this.boundHandlers.mouseMove);
    element.addEventListener('mouseup', this.boundHandlers.mouseUp);
    
    // Keyboard events (for accessibility)
    element.addEventListener('keydown', this.boundHandlers.keyDown);
    
    // Prevent context menu on long press
    element.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private removeEventListeners(): void {
    if (!this.attachedElement) return;

    const element = this.attachedElement;
    
    element.removeEventListener('touchstart', this.boundHandlers.touchStart);
    element.removeEventListener('touchmove', this.boundHandlers.touchMove);
    element.removeEventListener('touchend', this.boundHandlers.touchEnd);
    element.removeEventListener('mousedown', this.boundHandlers.mouseDown);
    element.removeEventListener('mousemove', this.boundHandlers.mouseMove);
    element.removeEventListener('mouseup', this.boundHandlers.mouseUp);
    element.removeEventListener('keydown', this.boundHandlers.keyDown);
  }

  private handleTouchStart(event: TouchEvent): void {
    if (event.touches.length !== 1) return;
    
    this.currentDeviceType = 'touch';
    const touch = event.touches[0];
    this.startGesture({ x: touch.clientX, y: touch.clientY });
    
    event.preventDefault();
  }

  private handleTouchMove(event: TouchEvent): void {
    if (!this.isGestureActive || event.touches.length !== 1) return;
    
    const touch = event.touches[0];
    this.updateGesture({ x: touch.clientX, y: touch.clientY });
    
    event.preventDefault();
  }

  private handleTouchEnd(event: TouchEvent): void {
    if (!this.isGestureActive) return;
    
    this.endGesture(event);
    event.preventDefault();
  }

  private handleMouseDown(event: MouseEvent): void {
    if (event.button !== 0) return; // Only left button
    
    this.currentDeviceType = 'mouse';
    this.startGesture({ x: event.clientX, y: event.clientY });
  }

  private handleMouseMove(event: MouseEvent): void {
    if (!this.isGestureActive) return;
    
    this.updateGesture({ x: event.clientX, y: event.clientY });
  }

  private handleMouseUp(event: MouseEvent): void {
    if (!this.isGestureActive) return;
    
    this.endGesture(event);
  }

  private handleKeyDown(event: KeyboardEvent): void {
    // Handle keyboard accessibility
    switch (event.key) {
      case 'ArrowDown':
      case 'Enter':
        if (this.callbacks.onSwipeDown) {
          const mockGesture: SwipeGesture = {
            direction: 'down',
            data: this.createMockGestureData('down'),
            isValid: true
          };
          this.callbacks.onSwipeDown(mockGesture);
        }
        event.preventDefault();
        break;
      case 'ArrowUp':
      case ' ':
        if (this.callbacks.onSwipeUp) {
          const mockGesture: SwipeGesture = {
            direction: 'up',
            data: this.createMockGestureData('up'),
            isValid: true
          };
          this.callbacks.onSwipeUp(mockGesture);
        }
        event.preventDefault();
        break;
    }
  }

  private startGesture(position: Position): void {
    this.isGestureActive = true;
    this.gestureStartTime = performance.now();
    this.startPosition = position;
    this.currentPosition = position;
    
    if (this.callbacks.onGestureStart) {
      this.callbacks.onGestureStart(position);
    }
  }

  private updateGesture(position: Position): void {
    this.currentPosition = position;
    
    if (this.callbacks.onGestureMove) {
      this.callbacks.onGestureMove(position);
    }
  }

  private endGesture(event: TouchEvent | MouseEvent): void {
    if (!this.isGestureActive) return;
    
    const swipeGesture = this.detectSwipe(event);
    this.isGestureActive = false;
    
    if (swipeGesture && swipeGesture.isValid) {
      this.dispatchGestureEvent(swipeGesture);
    }
    
    if (this.callbacks.onGestureEnd && swipeGesture) {
      this.callbacks.onGestureEnd(swipeGesture);
    }
  }

  private getEventPosition(event: TouchEvent | MouseEvent): Position {
    if (event instanceof TouchEvent) {
      const touch = event.changedTouches[0];
      return { x: touch.clientX, y: touch.clientY };
    } else {
      return { x: event.clientX, y: event.clientY };
    }
  }

  private calculateGestureData(start: Position, end: Position): GestureData {
    const deltaX = end.x - start.x;
    const deltaY = end.y - start.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const duration = performance.now() - this.gestureStartTime;
    const velocity = duration > 0 ? distance / duration : 0;
    const direction = Math.atan2(deltaY, deltaX) * (180 / Math.PI);

    return {
      startPosition: start,
      endPosition: end,
      velocity,
      direction,
      distance,
      duration
    };
  }

  private isValidSwipe(gestureData: GestureData): boolean {
    const calibration = this.config.deviceCalibration[this.currentDeviceType];
    const minDistance = calibration?.distanceThreshold || this.config.minSwipeDistance;
    const minVelocity = calibration?.velocityThreshold || this.config.minSwipeVelocity;

    return (
      gestureData.distance >= minDistance &&
      gestureData.velocity >= minVelocity &&
      gestureData.duration <= this.config.maxGestureTime
    );
  }

  private calculateSwipeDirection(gestureData: GestureData): SwipeDirection {
    const { direction } = gestureData;
    
    // Convert angle to cardinal direction
    if (direction >= -45 && direction < 45) return 'right';
    if (direction >= 45 && direction < 135) return 'down';
    if (direction >= 135 || direction < -135) return 'left';
    return 'up';
  }

  private dispatchGestureEvent(swipeGesture: SwipeGesture): void {
    switch (swipeGesture.direction) {
      case 'down':
        if (this.callbacks.onSwipeDown) {
          this.callbacks.onSwipeDown(swipeGesture);
        }
        break;
      case 'up':
        if (this.callbacks.onSwipeUp) {
          this.callbacks.onSwipeUp(swipeGesture);
        }
        break;
    }
  }

  private createMockGestureData(direction: SwipeDirection): GestureData {
    return {
      startPosition: { x: 0, y: 0 },
      endPosition: { x: 0, y: direction === 'down' ? 100 : -100 },
      velocity: 1.0,
      direction: direction === 'down' ? 90 : -90,
      distance: 100,
      duration: 200
    };
  }
}
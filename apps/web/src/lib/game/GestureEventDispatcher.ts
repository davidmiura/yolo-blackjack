/**
 * GestureEventDispatcher - Event handling and dispatching system for gesture events
 * Provides centralized gesture event management with performance optimization
 * @packageDocumentation
 */

import type {
  GestureEvent,
  GestureType,
  SwipeGesture,
  DeviceType
} from '@environmental-blackjack/shared';

/**
 * Event listener function type for gesture events
 */
export type GestureEventListener = (event: GestureEvent) => void;

/**
 * Centralized gesture event dispatcher with performance optimization
 * Manages event subscriptions, dispatching, and cleanup for gesture system
 * 
 * @example
 * ```typescript
 * const dispatcher = new GestureEventDispatcher();
 * 
 * dispatcher.addEventListener('swipe-down', (event) => {
 *   console.log('Draw card gesture detected:', event);
 * });
 * 
 * dispatcher.dispatchGestureEvent('swipe-down', swipeGesture, 'touch');
 * ```
 */
export class GestureEventDispatcher {
  private eventListeners = new Map<GestureType, Set<GestureEventListener>>();
  private eventQueue: GestureEvent[] = [];
  private isProcessingQueue = false;
  private frameId: number | null = null;

  /**
   * Add event listener for specific gesture type
   * @param gestureType - Type of gesture to listen for
   * @param listener - Function to call when gesture is detected
   */
  public addEventListener(gestureType: GestureType, listener: GestureEventListener): void {
    if (!this.eventListeners.has(gestureType)) {
      this.eventListeners.set(gestureType, new Set());
    }
    
    this.eventListeners.get(gestureType)!.add(listener);
  }

  /**
   * Remove event listener for specific gesture type
   * @param gestureType - Type of gesture to stop listening for
   * @param listener - Listener function to remove
   */
  public removeEventListener(gestureType: GestureType, listener: GestureEventListener): void {
    const listeners = this.eventListeners.get(gestureType);
    if (listeners) {
      listeners.delete(listener);
      
      // Clean up empty listener sets
      if (listeners.size === 0) {
        this.eventListeners.delete(gestureType);
      }
    }
  }

  /**
   * Dispatch gesture event to all registered listeners
   * Uses RAF for performance optimization to maintain <100ms response time
   * @param gestureType - Type of gesture that occurred
   * @param swipeGesture - Gesture data
   * @param deviceType - Device that generated the gesture
   * @param target - Optional target element identifier
   */
  public dispatchGestureEvent(
    gestureType: GestureType,
    swipeGesture: SwipeGesture,
    deviceType: DeviceType,
    target?: string
  ): void {
    const event: GestureEvent = {
      id: this.generateEventId(),
      type: gestureType,
      data: swipeGesture.data,
      timestamp: new Date(),
      target,
      deviceType
    };

    // Add to queue for RAF processing
    this.eventQueue.push(event);
    
    if (!this.isProcessingQueue) {
      this.processEventQueue();
    }
  }

  /**
   * Get all registered gesture types
   * @returns Array of gesture types with active listeners
   */
  public getRegisteredGestureTypes(): GestureType[] {
    return Array.from(this.eventListeners.keys());
  }

  /**
   * Check if there are listeners for a specific gesture type
   * @param gestureType - Gesture type to check
   * @returns True if there are active listeners
   */
  public hasListeners(gestureType: GestureType): boolean {
    const listeners = this.eventListeners.get(gestureType);
    return listeners ? listeners.size > 0 : false;
  }

  /**
   * Clear all event listeners
   */
  public clearAllListeners(): void {
    this.eventListeners.clear();
    this.eventQueue.length = 0;
    
    if (this.frameId) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
      this.isProcessingQueue = false;
    }
  }

  /**
   * Get listener count for debugging
   * @returns Total number of registered listeners across all gesture types
   */
  public getListenerCount(): number {
    let count = 0;
    for (const listeners of this.eventListeners.values()) {
      count += listeners.size;
    }
    return count;
  }

  /**
   * Cleanup method to remove all listeners and cancel pending operations
   */
  public destroy(): void {
    this.clearAllListeners();
  }

  // Private methods

  /**
   * Process event queue using RequestAnimationFrame for optimal performance
   * Ensures gesture events are processed at next frame for <100ms response time
   */
  private processEventQueue(): void {
    if (this.isProcessingQueue || this.eventQueue.length === 0) {
      return;
    }

    this.isProcessingQueue = true;
    
    this.frameId = requestAnimationFrame(() => {
      const events = [...this.eventQueue];
      this.eventQueue.length = 0; // Clear queue
      
      // Process all queued events
      for (const event of events) {
        this.dispatchToListeners(event);
      }
      
      this.isProcessingQueue = false;
      this.frameId = null;
      
      // Check if more events were queued during processing
      if (this.eventQueue.length > 0) {
        this.processEventQueue();
      }
    });
  }

  /**
   * Dispatch event to all registered listeners for the event type
   * @param event - Gesture event to dispatch
   */
  private dispatchToListeners(event: GestureEvent): void {
    const listeners = this.eventListeners.get(event.type);
    
    if (listeners && listeners.size > 0) {
      // Create a copy to prevent issues if listeners are modified during dispatch
      const listenerArray = Array.from(listeners);
      
      for (const listener of listenerArray) {
        try {
          listener(event);
        } catch (error) {
          console.error(`Error in gesture event listener for ${event.type}:`, error);
        }
      }
    }
  }

  /**
   * Generate unique event ID for tracking
   * @returns Unique event identifier
   */
  private generateEventId(): string {
    return `gesture-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * Singleton instance of GestureEventDispatcher for global use
 * Provides centralized gesture event management across the application
 */
export const gestureEventDispatcher = new GestureEventDispatcher();
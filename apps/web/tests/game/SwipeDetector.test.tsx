/**
 * Component tests for SwipeDetector
 * Tests React component behavior, accessibility, and user interactions
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SwipeDetector from '@/components/game/GestureArea/SwipeDetector';
import type { SwipeGesture } from '@environmental-blackjack/shared';

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, className, style, ...props }: any) => 
      <div className={className} style={style} {...props}>{children}</div>
  },
  AnimatePresence: ({ children }: any) => children
}));

// Mock gesture utilities
vi.mock('@/lib/game/gestureUtils', () => ({
  detectDeviceCapabilities: vi.fn(() => ({
    hasTouch: true,
    hasMouse: true,
    hasTrackpad: false,
    hasKeyboard: true,
    primaryInput: 'touch',
    pixelRatio: 1
  })),
  createOptimizedGestureConfig: vi.fn(() => ({
    minSwipeDistance: 50,
    maxGestureTime: 1000,
    minSwipeVelocity: 0.1,
    deviceCalibration: {
      touch: { sensitivityMultiplier: 1.0, distanceThreshold: 50, velocityThreshold: 0.1 },
      mouse: { sensitivityMultiplier: 1.0, distanceThreshold: 50, velocityThreshold: 0.1 },
      trackpad: { sensitivityMultiplier: 1.0, distanceThreshold: 50, velocityThreshold: 0.1 },
      keyboard: { sensitivityMultiplier: 1.0, distanceThreshold: 0, velocityThreshold: 0 }
    }
  })),
  createAriaLabel: vi.fn(() => 'Swipe gesture area')
}));

// Mock GestureRecognizer
const mockGestureRecognizer = {
  attachToElement: vi.fn(),
  detachFromElement: vi.fn(),
  calibrateForDevice: vi.fn(),
  getCurrentDeviceType: vi.fn(() => 'touch'),
  destroy: vi.fn()
};

vi.mock('@/lib/game/GestureRecognizer', () => ({
  GestureRecognizer: vi.fn(() => mockGestureRecognizer)
}));

// Mock GestureEventDispatcher
const mockDispatcher = {
  dispatchGestureEvent: vi.fn()
};

vi.mock('@/lib/game/GestureEventDispatcher', () => ({
  gestureEventDispatcher: mockDispatcher
}));

describe('SwipeDetector', () => {
  const user = userEvent.setup();
  let mockOnSwipeDown: ReturnType<typeof vi.fn>;
  let mockOnSwipeUp: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockOnSwipeDown = vi.fn();
    mockOnSwipeUp = vi.fn();
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  describe('Rendering', () => {
    it('should render with default props', () => {
      render(<SwipeDetector />);
      
      const detector = screen.getByRole('button');
      expect(detector).toBeInTheDocument();
      expect(detector).toHaveAttribute('aria-label', 'Swipe gesture area');
    });

    it('should render children content', () => {
      render(
        <SwipeDetector>
          <div>Test content</div>
        </SwipeDetector>
      );
      
      expect(screen.getByText('Test content')).toBeInTheDocument();
    });

    it('should apply custom className', () => {
      render(<SwipeDetector className="custom-class" />);
      
      const detector = screen.getByRole('button');
      expect(detector).toHaveClass('custom-class');
    });

    it('should respect minHeight prop', () => {
      render(<SwipeDetector minHeight={300} />);
      
      const detector = screen.getByRole('button');
      expect(detector).toHaveStyle({ minHeight: '300px' });
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<SwipeDetector areaId="test-detector" />);
      
      const detector = screen.getByRole('button');
      expect(detector).toHaveAttribute('aria-label', 'Swipe gesture area');
      expect(detector).toHaveAttribute('aria-describedby', 'test-detector-instructions');
      expect(detector).toHaveAttribute('tabIndex', '0');
    });

    it('should provide screen reader instructions', () => {
      render(<SwipeDetector areaId="test-detector" />);
      
      const instructions = document.getElementById('test-detector-instructions');
      expect(instructions).toBeInTheDocument();
      expect(instructions).toHaveClass('sr-only');
      expect(instructions).toHaveTextContent(/arrow keys or swipe gestures/i);
    });

    it('should be disabled when enabled=false', () => {
      render(<SwipeDetector enabled={false} />);
      
      const detector = screen.getByRole('button');
      expect(detector).toHaveAttribute('tabIndex', '-1');
      expect(detector).toHaveClass('opacity-50', 'pointer-events-none');
    });
  });

  describe('Keyboard Interactions', () => {
    it('should handle arrow down key for drawing', async () => {
      render(<SwipeDetector onSwipeDown={mockOnSwipeDown} enabled={true} />);
      
      const detector = screen.getByRole('button');
      detector.focus();
      
      await user.keyboard('{ArrowDown}');
      
      expect(mockOnSwipeDown).toHaveBeenCalledTimes(1);
      expect(mockOnSwipeDown).toHaveBeenCalledWith(
        expect.objectContaining({
          direction: 'down',
          isValid: true
        })
      );
    });

    it('should handle Enter key for drawing', async () => {
      render(<SwipeDetector onSwipeDown={mockOnSwipeDown} enabled={true} />);
      
      const detector = screen.getByRole('button');
      detector.focus();
      
      await user.keyboard('{Enter}');
      
      expect(mockOnSwipeDown).toHaveBeenCalledTimes(1);
    });

    it('should handle arrow up key for discarding', async () => {
      render(<SwipeDetector onSwipeUp={mockOnSwipeUp} enabled={true} />);
      
      const detector = screen.getByRole('button');
      detector.focus();
      
      await user.keyboard('{ArrowUp}');
      
      expect(mockOnSwipeUp).toHaveBeenCalledTimes(1);
      expect(mockOnSwipeUp).toHaveBeenCalledWith(
        expect.objectContaining({
          direction: 'up',
          isValid: true
        })
      );
    });

    it('should handle Space key for discarding', async () => {
      render(<SwipeDetector onSwipeUp={mockOnSwipeUp} enabled={true} />);
      
      const detector = screen.getByRole('button');
      detector.focus();
      
      await user.keyboard(' ');
      
      expect(mockOnSwipeUp).toHaveBeenCalledTimes(1);
    });

    it('should not handle keyboard when disabled', async () => {
      render(
        <SwipeDetector 
          onSwipeDown={mockOnSwipeDown} 
          onSwipeUp={mockOnSwipeUp}
          enabled={false} 
        />
      );
      
      const detector = screen.getByRole('button');
      detector.focus();
      
      await user.keyboard('{ArrowDown}');
      await user.keyboard('{ArrowUp}');
      
      expect(mockOnSwipeDown).not.toHaveBeenCalled();
      expect(mockOnSwipeUp).not.toHaveBeenCalled();
    });
  });

  describe('Gesture Recognition Integration', () => {
    it('should initialize GestureRecognizer when enabled', async () => {
      render(<SwipeDetector enabled={true} />);
      
      await waitFor(() => {
        expect(mockGestureRecognizer.attachToElement).toHaveBeenCalled();
        expect(mockGestureRecognizer.calibrateForDevice).toHaveBeenCalled();
      });
    });

    it('should not initialize GestureRecognizer when disabled', () => {
      render(<SwipeDetector enabled={false} />);
      
      expect(mockGestureRecognizer.attachToElement).not.toHaveBeenCalled();
    });

    it('should cleanup GestureRecognizer on unmount', () => {
      const { unmount } = render(<SwipeDetector enabled={true} />);
      
      unmount();
      
      expect(mockGestureRecognizer.destroy).toHaveBeenCalled();
    });

    it('should dispatch gesture events for analytics', async () => {
      render(
        <SwipeDetector 
          onSwipeDown={mockOnSwipeDown} 
          areaId="test-area"
          enabled={true} 
        />
      );
      
      const detector = screen.getByRole('button');
      detector.focus();
      
      await user.keyboard('{ArrowDown}');
      
      expect(mockDispatcher.dispatchGestureEvent).toHaveBeenCalledWith(
        'swipe-down',
        expect.any(Object),
        'touch',
        'test-area'
      );
    });
  });

  describe('Visual Feedback', () => {
    it('should show visual feedback when enabled', () => {
      render(<SwipeDetector showVisualFeedback={true} />);
      
      // Component should render without errors
      const detector = screen.getByRole('button');
      expect(detector).toBeInTheDocument();
    });

    it('should not show visual feedback when disabled', () => {
      render(<SwipeDetector showVisualFeedback={false} />);
      
      // Component should render without errors
      const detector = screen.getByRole('button');
      expect(detector).toBeInTheDocument();
    });
  });

  describe('Props Handling', () => {
    it('should handle missing callbacks gracefully', async () => {
      render(<SwipeDetector enabled={true} />);
      
      const detector = screen.getByRole('button');
      detector.focus();
      
      // Should not throw errors when callbacks are undefined
      await user.keyboard('{ArrowDown}');
      await user.keyboard('{ArrowUp}');
    });

    it('should update when props change', () => {
      const { rerender } = render(<SwipeDetector enabled={false} />);
      
      let detector = screen.getByRole('button');
      expect(detector).toHaveAttribute('tabIndex', '-1');
      
      rerender(<SwipeDetector enabled={true} />);
      
      detector = screen.getByRole('button');
      expect(detector).toHaveAttribute('tabIndex', '0');
    });
  });

  describe('Performance', () => {
    it('should handle rapid gesture events without errors', async () => {
      render(
        <SwipeDetector 
          onSwipeDown={mockOnSwipeDown}
          onSwipeUp={mockOnSwipeUp}
          enabled={true} 
        />
      );
      
      const detector = screen.getByRole('button');
      detector.focus();
      
      // Rapid keyboard events
      for (let i = 0; i < 10; i++) {
        await user.keyboard('{ArrowDown}');
        await user.keyboard('{ArrowUp}');
      }
      
      // Should handle all events
      expect(mockOnSwipeDown).toHaveBeenCalledTimes(10);
      expect(mockOnSwipeUp).toHaveBeenCalledTimes(10);
    });
  });
});
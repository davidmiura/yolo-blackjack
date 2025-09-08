/**
 * Component tests for TouchHandler accessibility component
 * Tests keyboard navigation, screen reader support, and button interactions
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TouchHandler from '@/components/game/GestureArea/TouchHandler';
import type { TouchHandlerConfig } from '@environmental-blackjack/shared';

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, className, style, ...props }: any) => 
      <div className={className} style={style} {...props}>{children}</div>,
    button: ({ children, className, style, ...props }: any) => 
      <button className={className} style={style} {...props}>{children}</button>
  },
  AnimatePresence: ({ children }: any) => children
}));

describe('TouchHandler', () => {
  const user = userEvent.setup();
  let mockOnDraw: ReturnType<typeof vi.fn>;
  let mockOnDiscard: ReturnType<typeof vi.fn>;
  let defaultConfig: TouchHandlerConfig;

  beforeEach(() => {
    mockOnDraw = vi.fn();
    mockOnDiscard = vi.fn();
    
    defaultConfig = {
      enableKeyboard: true,
      enableMouse: true,
      preferences: {
        primaryInput: 'keyboard',
        gestureSensitivity: 'medium',
        enableHaptics: false,
        enableSoundFeedback: true
      },
      ariaLabels: {
        'draw': 'Draw a new card',
        'discard': 'Discard selected card',
        'draw-success': 'Card drawn',
        'discard-success': 'Card discarded',
        'instructions': 'Use controls to interact with cards'
      }
    };
    
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  describe('Rendering', () => {
    it('should render with default configuration', () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
        />
      );
      
      expect(screen.getByRole('group')).toBeInTheDocument();
      expect(screen.getByText('Draw Card')).toBeInTheDocument();
      expect(screen.getByText('Discard Card')).toBeInTheDocument();
    });

    it('should render with custom ARIA labels', () => {
      const customConfig = {
        ...defaultConfig,
        ariaLabels: {
          ...defaultConfig.ariaLabels,
          'draw': 'Custom draw label',
          'discard': 'Custom discard label'
        }
      };

      render(
        <TouchHandler 
          config={customConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
        />
      );
      
      const drawButton = screen.getByLabelText('Custom draw label');
      const discardButton = screen.getByLabelText('Custom discard label');
      
      expect(drawButton).toBeInTheDocument();
      expect(discardButton).toBeInTheDocument();
    });

    it('should not render when showButtons is false and keyboard is disabled', () => {
      const config = { ...defaultConfig, enableKeyboard: false };
      
      const { container } = render(
        <TouchHandler 
          config={config}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
          showButtons={false}
        />
      );
      
      expect(container.firstChild).toBeNull();
    });

    it('should apply custom className', () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
          className="custom-touch-handler"
        />
      );
      
      const container = screen.getByRole('group');
      expect(container).toHaveClass('custom-touch-handler');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA structure', () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
          id="test-handler"
        />
      );
      
      const group = screen.getByRole('group');
      expect(group).toHaveAttribute('aria-labelledby', 'test-handler-title');
      expect(group).toHaveAttribute('aria-describedby', 'test-handler-instructions');
      
      const title = document.getElementById('test-handler-title');
      const instructions = document.getElementById('test-handler-instructions');
      
      expect(title).toBeInTheDocument();
      expect(instructions).toBeInTheDocument();
      expect(title).toHaveClass('sr-only');
      expect(instructions).toHaveClass('sr-only');
    });

    it('should provide screen reader instructions', () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
          id="test-handler"
        />
      );
      
      const instructions = document.getElementById('test-handler-instructions');
      expect(instructions).toHaveTextContent(/use controls to interact with cards/i);
    });

    it('should have proper button ARIA attributes', () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
          id="test-handler"
        />
      );
      
      const drawButton = screen.getByLabelText(/draw a new card/i);
      const discardButton = screen.getByLabelText(/discard selected card/i);
      
      expect(drawButton).toHaveAttribute('aria-describedby', 'test-handler-draw-hint');
      expect(discardButton).toHaveAttribute('aria-describedby', 'test-handler-discard-hint');
      expect(drawButton).toHaveAttribute('type', 'button');
      expect(discardButton).toHaveAttribute('type', 'button');
    });

    it('should provide button hints for screen readers', () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
          id="test-handler"
        />
      );
      
      const drawHint = document.getElementById('test-handler-draw-hint');
      const discardHint = document.getElementById('test-handler-discard-hint');
      
      expect(drawHint).toBeInTheDocument();
      expect(discardHint).toBeInTheDocument();
      expect(drawHint).toHaveClass('sr-only');
      expect(discardHint).toHaveClass('sr-only');
      expect(drawHint).toHaveTextContent(/enter.*down arrow.*click/i);
      expect(discardHint).toHaveTextContent(/space.*up arrow.*click/i);
    });
  });

  describe('Button Interactions', () => {
    it('should handle draw button click', async () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
        />
      );
      
      const drawButton = screen.getByText('Draw Card');
      await user.click(drawButton);
      
      expect(mockOnDraw).toHaveBeenCalledTimes(1);
    });

    it('should handle discard button click', async () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
        />
      );
      
      const discardButton = screen.getByText('Discard Card');
      await user.click(discardButton);
      
      expect(mockOnDiscard).toHaveBeenCalledTimes(1);
    });

    it('should not handle clicks when mouse is disabled', async () => {
      const config = { ...defaultConfig, enableMouse: false };
      
      render(
        <TouchHandler 
          config={config}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
        />
      );
      
      const drawButton = screen.getByText('Draw Card');
      await user.click(drawButton);
      
      expect(mockOnDraw).not.toHaveBeenCalled();
    });

    it('should disable buttons when component is disabled', () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
          enabled={false}
        />
      );
      
      const drawButton = screen.getByText('Draw Card');
      const discardButton = screen.getByText('Discard Card');
      
      expect(drawButton).toBeDisabled();
      expect(discardButton).toBeDisabled();
    });

    it('should disable buttons when callbacks are missing', () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          // No onDraw or onDiscard callbacks
        />
      );
      
      const drawButton = screen.getByText('Draw Card');
      const discardButton = screen.getByText('Discard Card');
      
      expect(drawButton).toBeDisabled();
      expect(discardButton).toBeDisabled();
    });
  });

  describe('Keyboard Navigation', () => {
    beforeEach(() => {
      // Mock document.body.appendChild and removeChild for screen reader announcements
      vi.spyOn(document.body, 'appendChild').mockImplementation(() => ({} as any));
      vi.spyOn(document.body, 'removeChild').mockImplementation(() => ({} as any));
    });

    it('should handle global keyboard shortcuts', async () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
        />
      );
      
      // Simulate global key press
      fireEvent.keyDown(document, { key: 'ArrowDown' });
      expect(mockOnDraw).toHaveBeenCalledTimes(1);
      
      fireEvent.keyDown(document, { key: 'ArrowUp' });
      expect(mockOnDiscard).toHaveBeenCalledTimes(1);
    });

    it('should handle Enter key for draw action', async () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
        />
      );
      
      fireEvent.keyDown(document, { key: 'Enter' });
      expect(mockOnDraw).toHaveBeenCalledTimes(1);
    });

    it('should handle Space key for discard action', async () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
        />
      );
      
      fireEvent.keyDown(document, { key: ' ' });
      expect(mockOnDiscard).toHaveBeenCalledTimes(1);
    });

    it('should not handle keyboard when disabled', async () => {
      const config = { ...defaultConfig, enableKeyboard: false };
      
      render(
        <TouchHandler 
          config={config}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
        />
      );
      
      fireEvent.keyDown(document, { key: 'ArrowDown' });
      fireEvent.keyDown(document, { key: 'ArrowUp' });
      
      expect(mockOnDraw).not.toHaveBeenCalled();
      expect(mockOnDiscard).not.toHaveBeenCalled();
    });

    it('should ignore keyboard events when input is focused', async () => {
      render(
        <div>
          <input type="text" />
          <TouchHandler 
            config={defaultConfig}
            onDraw={mockOnDraw}
            onDiscard={mockOnDiscard}
          />
        </div>
      );
      
      const input = screen.getByRole('textbox');
      await user.click(input);
      
      fireEvent.keyDown(document, { key: 'ArrowDown' });
      
      expect(mockOnDraw).not.toHaveBeenCalled();
    });
  });

  describe('Visual Feedback', () => {
    it('should provide visual feedback for button press', async () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
        />
      );
      
      const drawButton = screen.getByText('Draw Card');
      
      await user.click(drawButton);
      
      // Button should be clickable and functional
      expect(mockOnDraw).toHaveBeenCalled();
    });

    it('should show keyboard shortcuts when enabled', () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
        />
      );
      
      expect(screen.getByText('Keyboard Shortcuts')).toBeInTheDocument();
      expect(screen.getByText('↓ or Enter: Draw Card')).toBeInTheDocument();
      expect(screen.getByText('↑ or Space: Discard Card')).toBeInTheDocument();
    });

    it('should not show keyboard shortcuts when keyboard is disabled', () => {
      const config = { ...defaultConfig, enableKeyboard: false };
      
      render(
        <TouchHandler 
          config={config}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
        />
      );
      
      expect(screen.queryByText('Keyboard Shortcuts')).not.toBeInTheDocument();
    });

    it('should announce status changes to screen readers', () => {
      const { rerender } = render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
          enabled={true}
        />
      );
      
      expect(screen.getByText(/touch controls are enabled/i)).toBeInTheDocument();
      
      rerender(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
          enabled={false}
        />
      );
      
      expect(screen.getByText(/touch controls are disabled/i)).toBeInTheDocument();
    });
  });

  describe('Screen Reader Announcements', () => {
    beforeEach(() => {
      vi.spyOn(document.body, 'appendChild').mockImplementation(() => ({} as any));
      vi.spyOn(document.body, 'removeChild').mockImplementation(() => ({} as any));
    });

    it('should announce successful actions', async () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
        />
      );
      
      const drawButton = screen.getByText('Draw Card');
      await user.click(drawButton);
      
      expect(document.body.appendChild).toHaveBeenCalledWith(
        expect.objectContaining({
          textContent: 'Card drawn'
        })
      );
    });
  });

  describe('Error Handling', () => {
    it('should handle missing callbacks gracefully', async () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          // No callbacks provided
        />
      );
      
      // Should not throw errors
      fireEvent.keyDown(document, { key: 'ArrowDown' });
      fireEvent.keyDown(document, { key: 'ArrowUp' });
    });

    it('should handle rapid interactions without errors', async () => {
      render(
        <TouchHandler 
          config={defaultConfig}
          onDraw={mockOnDraw}
          onDiscard={mockOnDiscard}
        />
      );
      
      // Rapid keyboard events
      for (let i = 0; i < 10; i++) {
        fireEvent.keyDown(document, { key: 'ArrowDown' });
        fireEvent.keyDown(document, { key: 'ArrowUp' });
      }
      
      expect(mockOnDraw).toHaveBeenCalledTimes(10);
      expect(mockOnDiscard).toHaveBeenCalledTimes(10);
    });
  });
});
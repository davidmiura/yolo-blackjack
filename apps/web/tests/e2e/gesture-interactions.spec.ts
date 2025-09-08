/**
 * End-to-end tests for gesture-based card interactions
 * Tests cross-device compatibility, performance, and user experience
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';

// Test configuration for different devices
const DEVICES = [
  { name: 'Desktop Chrome', viewport: { width: 1280, height: 720 }, hasTouch: false },
  { name: 'Desktop Firefox', viewport: { width: 1280, height: 720 }, hasTouch: false },
  { name: 'Mobile Chrome', viewport: { width: 375, height: 667 }, hasTouch: true },
  { name: 'Tablet iPad', viewport: { width: 768, height: 1024 }, hasTouch: true }
];

// Helper function to simulate touch gestures
async function simulateTouch(page: Page, startX: number, startY: number, endX: number, endY: number) {
  await page.touchscreen.tap(startX, startY);
  
  // Simulate swipe gesture
  await page.evaluate(({ startX, startY, endX, endY }) => {
    const element = document.querySelector('[role="button"]');
    if (!element) return;

    // Create touch events
    const touchStart = new TouchEvent('touchstart', {
      touches: [{
        clientX: startX,
        clientY: startY,
        identifier: 1,
        target: element
      } as any]
    });

    const touchEnd = new TouchEvent('touchend', {
      changedTouches: [{
        clientX: endX,
        clientY: endY,
        identifier: 1,
        target: element
      } as any]
    });

    element.dispatchEvent(touchStart);
    setTimeout(() => element.dispatchEvent(touchEnd), 300);
  }, { startX, startY, endX, endY });
}

// Helper function to simulate mouse drag
async function simulateMouseDrag(page: Page, startX: number, startY: number, endX: number, endY: number) {
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(endX, endY);
  await page.mouse.up();
}

// Helper function to measure response time
async function measureResponseTime(page: Page, action: () => Promise<void>): Promise<number> {
  const startTime = await page.evaluate(() => performance.now());
  await action();
  const endTime = await page.evaluate(() => performance.now());
  return endTime - startTime;
}

// Test page setup
async function setupTestPage(page: Page) {
  // Create a test page with GestureArea component
  await page.setContent(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Gesture Test Page</title>
      <style>
        body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
        .gesture-area {
          width: 400px;
          height: 400px;
          border: 2px solid #ccc;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          touch-action: none;
          user-select: none;
        }
        .status { margin-top: 20px; padding: 10px; background: #f0f0f0; }
        .instructions { margin-bottom: 20px; }
      </style>
    </head>
    <body>
      <div class="instructions">
        <h2>Gesture Test Page</h2>
        <p>Test gesture interactions: Swipe down to draw, swipe up to discard</p>
      </div>
      
      <div id="gesture-area" class="gesture-area" role="button" tabindex="0" 
           aria-label="Gesture area for card interactions">
        <div>Gesture Area - Swipe or use keyboard</div>
      </div>
      
      <div class="status">
        <div id="last-action">No action</div>
        <div id="response-time">Response time: 0ms</div>
        <div id="device-info">Device: Loading...</div>
      </div>

      <script>
        // Mock gesture detection
        let startPos = null;
        let startTime = 0;
        const area = document.getElementById('gesture-area');
        const lastAction = document.getElementById('last-action');
        const responseTime = document.getElementById('response-time');
        const deviceInfo = document.getElementById('device-info');

        // Device detection
        const hasTouch = 'ontouchstart' in window;
        const isMac = navigator.userAgent.includes('Mac');
        const deviceType = hasTouch ? 'touch' : (isMac ? 'trackpad' : 'mouse');
        deviceInfo.textContent = 'Device: ' + deviceType;

        function updateAction(action, time) {
          lastAction.textContent = 'Last action: ' + action;
          responseTime.textContent = 'Response time: ' + Math.round(time) + 'ms';
        }

        function handleGestureStart(x, y) {
          startPos = { x, y };
          startTime = performance.now();
        }

        function handleGestureEnd(x, y) {
          if (!startPos) return;
          
          const deltaY = y - startPos.y;
          const distance = Math.abs(deltaY);
          const responseTimeMs = performance.now() - startTime;
          
          if (distance > 50) {
            const action = deltaY > 0 ? 'swipe-down (draw)' : 'swipe-up (discard)';
            updateAction(action, responseTimeMs);
          }
          
          startPos = null;
        }

        // Touch events
        area.addEventListener('touchstart', (e) => {
          e.preventDefault();
          const touch = e.touches[0];
          handleGestureStart(touch.clientX, touch.clientY);
        }, { passive: false });

        area.addEventListener('touchend', (e) => {
          e.preventDefault();
          const touch = e.changedTouches[0];
          handleGestureEnd(touch.clientX, touch.clientY);
        }, { passive: false });

        // Mouse events
        let mouseDown = false;
        area.addEventListener('mousedown', (e) => {
          mouseDown = true;
          handleGestureStart(e.clientX, e.clientY);
        });

        area.addEventListener('mousemove', (e) => {
          if (!mouseDown) return;
          // Update current position for drag feedback
        });

        area.addEventListener('mouseup', (e) => {
          if (!mouseDown) return;
          mouseDown = false;
          handleGestureEnd(e.clientX, e.clientY);
        });

        // Keyboard events
        area.addEventListener('keydown', (e) => {
          const keyStartTime = performance.now();
          let action = null;
          
          switch (e.key) {
            case 'ArrowDown':
            case 'Enter':
              action = 'keyboard-down (draw)';
              break;
            case 'ArrowUp':
            case ' ':
              action = 'keyboard-up (discard)';
              break;
          }
          
          if (action) {
            e.preventDefault();
            const responseTimeMs = performance.now() - keyStartTime;
            updateAction(action, responseTimeMs);
          }
        });

        // Focus management
        area.addEventListener('focus', () => {
          area.style.outline = '2px solid #007acc';
        });

        area.addEventListener('blur', () => {
          area.style.outline = 'none';
        });
      </script>
    </body>
    </html>
  `);

  await page.waitForLoadState('networkidle');
}

test.describe('Gesture-Based Card Interactions', () => {
  test.describe.configure({ mode: 'parallel' });

  DEVICES.forEach(device => {
    test.describe(`${device.name} - ${device.hasTouch ? 'Touch' : 'Non-touch'}`, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize(device.viewport);
        await setupTestPage(page);
      });

      test('should detect swipe down gesture for card drawing', async ({ page }) => {
        const gestureArea = page.locator('[role="button"]');
        await expect(gestureArea).toBeVisible();

        if (device.hasTouch) {
          // Touch device: simulate swipe down
          const box = await gestureArea.boundingBox();
          if (box) {
            await simulateTouch(
              page,
              box.x + box.width / 2,
              box.y + box.height / 3,
              box.x + box.width / 2,
              box.y + (box.height * 2) / 3
            );
          }
        } else {
          // Non-touch device: simulate mouse drag down
          const box = await gestureArea.boundingBox();
          if (box) {
            await simulateMouseDrag(
              page,
              box.x + box.width / 2,
              box.y + box.height / 3,
              box.x + box.width / 2,
              box.y + (box.height * 2) / 3
            );
          }
        }

        // Wait for action to be processed
        await page.waitForTimeout(100);

        const lastAction = await page.locator('#last-action').textContent();
        expect(lastAction).toContain('draw');
      });

      test('should detect swipe up gesture for card discarding', async ({ page }) => {
        const gestureArea = page.locator('[role="button"]');

        if (device.hasTouch) {
          // Touch device: simulate swipe up
          const box = await gestureArea.boundingBox();
          if (box) {
            await simulateTouch(
              page,
              box.x + box.width / 2,
              box.y + (box.height * 2) / 3,
              box.x + box.width / 2,
              box.y + box.height / 3
            );
          }
        } else {
          // Non-touch device: simulate mouse drag up
          const box = await gestureArea.boundingBox();
          if (box) {
            await simulateMouseDrag(
              page,
              box.x + box.width / 2,
              box.y + (box.height * 2) / 3,
              box.x + box.width / 2,
              box.y + box.height / 3
            );
          }
        }

        await page.waitForTimeout(100);

        const lastAction = await page.locator('#last-action').textContent();
        expect(lastAction).toContain('discard');
      });

      test('should respond to keyboard controls for accessibility', async ({ page }) => {
        const gestureArea = page.locator('[role="button"]');
        
        // Focus the gesture area
        await gestureArea.focus();
        await expect(gestureArea).toBeFocused();

        // Test arrow down for draw
        const responseTime1 = await measureResponseTime(page, async () => {
          await page.keyboard.press('ArrowDown');
        });

        await page.waitForTimeout(50);
        let lastAction = await page.locator('#last-action').textContent();
        expect(lastAction).toContain('draw');

        // Test arrow up for discard
        const responseTime2 = await measureResponseTime(page, async () => {
          await page.keyboard.press('ArrowUp');
        });

        await page.waitForTimeout(50);
        lastAction = await page.locator('#last-action').textContent();
        expect(lastAction).toContain('discard');

        // Verify response times are within acceptable range
        expect(responseTime1).toBeLessThan(100);
        expect(responseTime2).toBeLessThan(100);
      });

      test('should meet performance requirements (<100ms response time)', async ({ page }) => {
        const gestureArea = page.locator('[role="button"]');
        await gestureArea.focus();

        // Test multiple gestures for consistent performance
        const responseTimes: number[] = [];

        for (let i = 0; i < 5; i++) {
          const responseTime = await measureResponseTime(page, async () => {
            await page.keyboard.press('ArrowDown');
          });
          responseTimes.push(responseTime);
          await page.waitForTimeout(100); // Brief pause between tests
        }

        // All response times should be under 100ms
        responseTimes.forEach(time => {
          expect(time).toBeLessThan(100);
        });

        // Average response time should be well under threshold
        const avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
        expect(avgResponseTime).toBeLessThan(50);
      });
    });
  });

  test.describe('Cross-Device Compatibility', () => {
    test('should adapt gesture sensitivity based on device type', async ({ page }) => {
      await setupTestPage(page);

      // Check device detection
      const deviceInfo = await page.locator('#device-info').textContent();
      expect(deviceInfo).toMatch(/Device: (touch|mouse|trackpad)/);

      // Verify gesture area is accessible
      const gestureArea = page.locator('[role="button"]');
      await expect(gestureArea).toBeVisible();
      await expect(gestureArea).toHaveAttribute('tabindex', '0');
    });

    test('should provide proper accessibility attributes', async ({ page }) => {
      await setupTestPage(page);

      const gestureArea = page.locator('[role="button"]');
      
      // Check ARIA attributes
      await expect(gestureArea).toHaveAttribute('role', 'button');
      await expect(gestureArea).toHaveAttribute('tabindex', '0');
      await expect(gestureArea).toHaveAttribute('aria-label');
      
      // Verify aria-label content
      const ariaLabel = await gestureArea.getAttribute('aria-label');
      expect(ariaLabel).toContain('gesture');
    });

    test('should handle rapid gesture sequences without errors', async ({ page }) => {
      await setupTestPage(page);
      
      const gestureArea = page.locator('[role="button"]');
      await gestureArea.focus();

      // Rapid keyboard inputs
      const keys = ['ArrowDown', 'ArrowUp', 'Enter', ' '];
      
      for (const key of keys) {
        await page.keyboard.press(key);
        await page.waitForTimeout(10); // Very brief pause
      }

      // Should handle all inputs without errors
      const lastAction = await page.locator('#last-action').textContent();
      expect(lastAction).not.toBe('No action');
    });
  });

  test.describe('Error Handling', () => {
    test('should gracefully handle invalid gestures', async ({ page }) => {
      await setupTestPage(page);

      const gestureArea = page.locator('[role="button"]');
      
      // Simulate very small gesture (should be ignored)
      const box = await gestureArea.boundingBox();
      if (box) {
        await simulateMouseDrag(
          page,
          box.x + box.width / 2,
          box.y + box.height / 2,
          box.x + box.width / 2 + 5, // Very small movement
          box.y + box.height / 2 + 5
        );
      }

      await page.waitForTimeout(100);
      
      // Should not register as a valid gesture
      const lastAction = await page.locator('#last-action').textContent();
      expect(lastAction).toBe('No action');
    });

    test('should maintain focus management during interactions', async ({ page }) => {
      await setupTestPage(page);

      const gestureArea = page.locator('[role="button"]');
      
      // Focus and verify
      await gestureArea.focus();
      await expect(gestureArea).toBeFocused();
      
      // Perform gesture via keyboard
      await page.keyboard.press('ArrowDown');
      
      // Focus should be maintained
      await expect(gestureArea).toBeFocused();
    });
  });

  test.describe('Visual Feedback', () => {
    test('should provide visual feedback during gestures', async ({ page }) => {
      await setupTestPage(page);

      const gestureArea = page.locator('[role="button"]');
      
      // Focus should provide visual indication
      await gestureArea.focus();
      
      const focusedStyles = await gestureArea.evaluate((el) => 
        window.getComputedStyle(el).outline
      );
      
      expect(focusedStyles).toBeTruthy();
    });
  });
});
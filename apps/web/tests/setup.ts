/**
 * Test setup configuration
 * Configures vitest with jest-dom matchers and global test utilities
 */

import '@testing-library/jest-dom';
import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Cleanup after each test case
afterEach(() => {
  cleanup();
});

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  root = null;
  rootMargin = '';
  thresholds = [];
  
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
  takeRecords() { return []; }
} as any;

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// Mock requestAnimationFrame
global.requestAnimationFrame = (cb) => setTimeout(cb, 0);
global.cancelAnimationFrame = (id) => clearTimeout(id);

// Mock performance.now
Object.defineProperty(global.performance, 'now', {
  writable: true,
  value: () => Date.now(),
});

// Mock touch events
if (!('ontouchstart' in window)) {
  window.ontouchstart = null;
}

// Mock Touch constructor
global.Touch = class Touch {
  constructor(touchInit: TouchInit) {
    Object.assign(this, touchInit);
  }
  identifier = 0;
  target = null as any;
  clientX = 0;
  clientY = 0;
  pageX = 0;
  pageY = 0;
  screenX = 0;
  screenY = 0;
  radiusX = 0;
  radiusY = 0;
  rotationAngle = 0;
  force = 0;
} as any;

// Mock TouchEvent constructor
global.TouchEvent = class TouchEvent extends UIEvent {
  constructor(type: string, eventInitDict?: TouchEventInit) {
    super(type, eventInitDict);
    this.touches = (eventInitDict?.touches as any) || [];
    this.targetTouches = (eventInitDict?.targetTouches as any) || [];
    this.changedTouches = (eventInitDict?.changedTouches as any) || [];
  }
  touches: TouchList = [] as any;
  targetTouches: TouchList = [] as any;
  changedTouches: TouchList = [] as any;
} as any;
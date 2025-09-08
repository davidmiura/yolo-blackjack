# Testing Strategy

## Testing Pyramid
```
     E2E Tests (Playwright)
    /                      \
   Integration Tests (Vitest + Testing Library)
  /                                            \
Frontend Unit Tests (Vitest)    Backend Unit Tests (Vitest)
```

## Test Organization

### Frontend Tests
```
tests/
├── components/
│   ├── Card.test.tsx
│   ├── GameBoard.test.tsx
│   └── environments/
│       ├── WashingMachine.test.tsx
│       └── Kitchen.test.tsx
├── game/
│   ├── engine.test.ts
│   ├── scoring.test.ts
│   └── gestures.test.ts
├── stores/
│   └── gameStore.test.ts
└── utils/
    ├── animations.test.ts
    └── audio.test.ts
```

### Backend Tests
```
tests/api/
├── game/
│   ├── start.test.ts
│   ├── actions.test.ts
│   └── state.test.ts
├── environments/
│   ├── list.test.ts
│   └── mechanics.test.ts
└── utils/
    ├── validation.test.ts
    └── error-handling.test.ts
```

### E2E Tests
```
tests/e2e/
├── game-flow.spec.ts
├── environment-switching.spec.ts
├── gesture-interactions.spec.ts
├── responsive-design.spec.ts
└── accessibility.spec.ts
```

## Test Examples

### Frontend Component Test
```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { Card } from '@/components/game/Card';
import { mockCard, mockTheme } from '@/tests/mocks';

describe('Card Component', () => {
  it('should render card with correct rank and suit', () => {
    render(
      <Card 
        card={mockCard} 
        theme={mockTheme} 
      />
    );
    
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByText('♠')).toBeInTheDocument();
  });
  
  it('should trigger swipe up callback on upward drag', async () => {
    const onSwipeUp = jest.fn();
    
    render(
      <Card 
        card={mockCard} 
        theme={mockTheme}
        onSwipeUp={onSwipeUp}
      />
    );
    
    const cardElement = screen.getByRole('button');
    
    // Simulate drag gesture
    fireEvent.dragStart(cardElement);
    fireEvent.dragEnd(cardElement, {
      dataTransfer: { effectAllowed: 'move' }
    });
    
    expect(onSwipeUp).toHaveBeenCalledTimes(1);
  });
  
  it('should show environment-specific icon when enabled', () => {
    const themeWithIcon = {
      ...mockTheme,
      showEnvironmentIcon: true,
      getEnvironmentIcon: jest.fn().mockReturnValue('🧺')
    };
    
    render(
      <Card 
        card={mockCard} 
        theme={themeWithIcon}
      />
    );
    
    expect(screen.getByText('🧺')).toBeInTheDocument();
  });
});
```

### Backend API Test
```typescript
import { POST } from '@/app/api/game/start/route';
import { NextRequest } from 'next/server';

describe('Start Game API', () => {
  it('should create new game session', async () => {
    const request = new NextRequest('http://localhost:3000/api/game/start', {
      method: 'POST',
      body: JSON.stringify({
        environmentId: 'washing-machine',
      }),
    });
    
    const response = await POST(request);
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.environmentId).toBe('washing-machine');
    expect(data.data.id).toBeDefined();
  });
  
  it('should reject invalid environment ID', async () => {
    const request = new NextRequest('http://localhost:3000/api/game/start', {
      method: 'POST',
      body: JSON.stringify({
        environmentId: 'invalid-environment',
      }),
    });
    
    const response = await POST(request);
    
    expect(response.status).toBe(400);
  });
});
```

### E2E Test
```typescript
import { test, expect } from '@playwright/test';

test('complete washing machine game flow', async ({ page }) => {
  await page.goto('http://localhost:3000');
  
  // Select washing machine environment
  await page.click('[data-testid="environment-washing-machine"]');
  
  // Wait for game to load
  await expect(page.locator('[data-testid="game-board"]')).toBeVisible();
  
  // Draw cards by swiping down
  for (let i = 0; i < 3; i++) {
    await page.locator('[data-testid="draw-area"]').swipe({ 
      from: { x: 300, y: 200 }, 
      to: { x: 300, y: 300 } 
    });
    
    await expect(page.locator('[data-testid="player-cards"]')).toContainText(`${i + 1} cards`);
  }
  
  // Verify washing machine timer is running
  await expect(page.locator('[data-testid="spin-timer"]')).toBeVisible();
  
  // Test swipe up to discard
  const firstCard = page.locator('[data-testid="player-card-0"]');
  await firstCard.swipe({ 
    from: { x: 100, y: 300 }, 
    to: { x: 100, y: 200 } 
  });
  
  // Verify card was discarded
  await expect(page.locator('[data-testid="player-cards"]')).toContainText('2 cards');
  
  // Test environment switching
  await page.click('[data-testid="environment-menu"]');
  await page.click('[data-testid="environment-kitchen"]');
  
  // Verify kitchen environment loaded
  await expect(page.locator('[data-testid="recipe-progress"]')).toBeVisible();
});

test('accessibility compliance', async ({ page }) => {
  await page.goto('http://localhost:3000');
  
  // Test keyboard navigation
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveAttribute('data-testid', 'environment-washing-machine');
  
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveAttribute('data-testid', 'environment-kitchen');
  
  // Test screen reader announcements
  await page.click('[data-testid="environment-washing-machine"]');
  
  const ariaLabel = await page.locator('[data-testid="game-board"]').getAttribute('aria-label');
  expect(ariaLabel).toContain('Washing Machine environment');
});
```

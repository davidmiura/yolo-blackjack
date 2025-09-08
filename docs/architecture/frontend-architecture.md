# Frontend Architecture

## Component Architecture

### Component Organization
```
apps/web/src/components/
├── game/
│   ├── Card/
│   │   ├── Card.tsx
│   │   ├── CardContainer.tsx
│   │   └── index.ts
│   ├── GameBoard/
│   │   ├── GameBoard.tsx
│   │   ├── HandDisplay.tsx
│   │   └── ScoreDisplay.tsx
│   └── GestureArea/
│       ├── SwipeDetector.tsx
│       └── TouchHandler.tsx
├── environments/
│   ├── WashingMachine/
│   │   ├── WashingMachineBoard.tsx
│   │   ├── SpinCycleTimer.tsx
│   │   └── BubbleAnimation.tsx
│   ├── Kitchen/
│   │   ├── KitchenBoard.tsx
│   │   ├── RecipeProgress.tsx
│   │   └── IngredientDisplay.tsx
│   └── shared/
│       ├── EnvironmentContainer.tsx
│       └── VictoryAnimation.tsx
├── ui/
│   ├── Button.tsx
│   ├── Timer.tsx
│   ├── Modal.tsx
│   └── LoadingSpinner.tsx
└── layout/
    ├── GameLayout.tsx
    ├── Header.tsx
    └── Footer.tsx
```

### Component Template
```typescript
import { memo, forwardRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface CardProps {
  card: Card;
  isSelected?: boolean;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  theme: EnvironmentTheme;
  className?: string;
}

export const Card = memo(forwardRef<HTMLDivElement, CardProps>(
  ({ card, isSelected, onSwipeUp, onSwipeDown, theme, className }, ref) => {
    return (
      <motion.div
        ref={ref}
        className={cn(
          "relative w-16 h-24 rounded-lg border-2 cursor-pointer select-none",
          theme.cardStyle,
          isSelected && "ring-2 ring-blue-400",
          className
        )}
        drag="y"
        dragConstraints={{ top: -50, bottom: 50 }}
        onDragEnd={(_, info) => {
          if (info.offset.y < -30 && onSwipeUp) {
            onSwipeUp();
          } else if (info.offset.y > 30 && onSwipeDown) {
            onSwipeDown();
          }
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        {/* Card content based on environment theme */}
        <div className="absolute inset-0 flex flex-col items-center justify-center p-2">
          <span className="text-lg font-bold">{card.rank}</span>
          <span className="text-xs">{card.suit}</span>
          {theme.showEnvironmentIcon && (
            <div className="mt-1">
              {theme.getEnvironmentIcon(card)}
            </div>
          )}
        </div>
      </motion.div>
    );
  }
));

Card.displayName = 'Card';
```

## State Management Architecture

### State Structure
```typescript
// Zustand store structure
interface GameStore {
  // Current game state
  currentSession: GameSession | null;
  currentEnvironment: Environment | null;
  playerHand: Card[];
  gameScore: number;
  
  // UI state
  isLoading: boolean;
  isAnimating: boolean;
  selectedCard: string | null;
  
  // Environment state
  environmentProgress: EnvironmentProgress;
  rescueAvailable: boolean;
  victoryConditions: VictoryCondition[];
  
  // Actions
  actions: {
    startGame: (environmentId: string) => Promise<void>;
    drawCard: () => Promise<void>;
    discardCard: (cardId: string) => Promise<void>;
    switchEnvironment: (environmentId: string) => Promise<void>;
    triggerRescue: (type: RescueMechanicType) => Promise<void>;
    checkVictory: () => Promise<VictoryResult>;
    saveGameState: () => void;
    loadGameState: () => void;
  };
}

// Store implementation
export const useGameStore = create<GameStore>()(
  devtools(
    persist(
      (set, get) => ({
        currentSession: null,
        currentEnvironment: null,
        playerHand: [],
        gameScore: 0,
        isLoading: false,
        isAnimating: false,
        selectedCard: null,
        environmentProgress: {},
        rescueAvailable: false,
        victoryConditions: [],
        
        actions: {
          startGame: async (environmentId) => {
            set({ isLoading: true });
            try {
              const session = await trpc.game.startGame.mutate({
                environmentId,
              });
              set({
                currentSession: session,
                currentEnvironment: session.environment,
                playerHand: [],
                gameScore: 0,
                isLoading: false,
              });
            } catch (error) {
              set({ isLoading: false });
              throw error;
            }
          },
          
          drawCard: async () => {
            const { currentSession } = get();
            if (!currentSession) return;
            
            set({ isAnimating: true });
            try {
              const result = await trpc.game.drawCard.mutate({
                sessionId: currentSession.id,
              });
              
              set(state => ({
                playerHand: [...state.playerHand, result.card],
                gameScore: result.newScore,
                isAnimating: false,
              }));
            } catch (error) {
              set({ isAnimating: false });
              throw error;
            }
          },
          
          // Additional actions...
        },
      }),
      {
        name: 'game-store',
        partialize: (state) => ({
          currentSession: state.currentSession,
          playerHand: state.playerHand,
          gameScore: state.gameScore,
        }),
      }
    )
  )
);
```

### State Management Patterns
- **Single source of truth** for game state through Zustand store
- **Optimistic updates** for gesture interactions with rollback on error
- **Persistent state** using Zustand persist middleware for localStorage
- **Action-based mutations** preventing direct state manipulation
- **Selector patterns** for component subscriptions to specific state slices

## Routing Architecture

### Route Organization
```
apps/web/app/
├── page.tsx                    # Environment selection
├── game/
│   ├── [environment]/
│   │   ├── page.tsx           # Game board for specific environment
│   │   └── loading.tsx        # Loading state
│   └── layout.tsx             # Game-specific layout
├── settings/
│   └── page.tsx               # Audio/accessibility settings
├── api/
│   └── trpc/
│       └── [trpc]/
│           └── route.ts       # tRPC handler
└── layout.tsx                 # Root layout
```

### Protected Route Pattern
```typescript
// Not needed for MVP, but structure for future authentication
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAuth?: boolean;
}

export async function ProtectedRoute({ 
  children, 
  requireAuth = false 
}: ProtectedRouteProps) {
  if (requireAuth) {
    const session = await getServerSession();
    
    if (!session) {
      redirect('/auth/signin');
    }
  }
  
  return <>{children}</>;
}

// Usage in layout
export default function GameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute requireAuth={false}>
      <div className="min-h-screen bg-gray-100">
        <GameHeader />
        <main className="container mx-auto px-4 py-8">
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}
```

## Frontend Services Layer

### API Client Setup
```typescript
import { createTRPCNext } from '@trpc/next';
import { type AppRouter } from '@/server/api/root';
import superjson from 'superjson';

const getBaseUrl = () => {
  if (typeof window !== 'undefined') return ''; // browser should use relative url
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`; // SSR should use vercel url
  return `http://localhost:${process.env.PORT ?? 3000}`; // dev SSR should use localhost
};

export const trpc = createTRPCNext<AppRouter>({
  config() {
    return {
      transformer: superjson,
      links: [
        httpBatchLink({
          url: `${getBaseUrl()}/api/trpc`,
        }),
      ],
    };
  },
  ssr: false, // Game is client-side focused
});
```

### Service Example
```typescript
// Game service layer wrapping tRPC calls
export class GameService {
  constructor(private trpc: TRPCClient) {}
  
  async startNewGame(environmentId: string): Promise<GameSession> {
    try {
      const session = await this.trpc.game.startGame.mutate({
        environmentId,
      });
      
      // Update local storage
      this.saveToLocalStorage(session);
      
      return session;
    } catch (error) {
      console.error('Failed to start game:', error);
      throw new Error('Unable to start new game. Please try again.');
    }
  }
  
  async processGesture(
    sessionId: string,
    gesture: GestureData
  ): Promise<GameAction> {
    // Optimistic update
    const optimisticResult = this.predictGestureResult(gesture);
    
    try {
      const result = await this.trpc.game.processGesture.mutate({
        sessionId,
        gesture,
      });
      
      return result;
    } catch (error) {
      // Rollback optimistic update
      this.rollbackGesture(optimisticResult);
      throw error;
    }
  }
  
  private saveToLocalStorage(data: any): void {
    try {
      localStorage.setItem('game-session', JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save to localStorage:', error);
    }
  }
  
  private predictGestureResult(gesture: GestureData): GameAction {
    // Client-side prediction for immediate feedback
    // This will be validated by the server
    return {
      type: gesture.type,
      predictedOutcome: this.calculateOptimisticResult(gesture),
      timestamp: Date.now(),
    };
  }
}
```

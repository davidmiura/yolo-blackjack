# Environmental Blackjack Fullstack Architecture Document

## Introduction

This document outlines the complete fullstack architecture for Environmental Blackjack, including backend systems, frontend implementation, and their integration. It serves as the single source of truth for AI-driven development, ensuring consistency across the entire technology stack.

This unified approach combines what would traditionally be separate backend and frontend architecture documents, streamlining the development process for modern fullstack applications where these concerns are increasingly intertwined.

### Starter Template or Existing Project

**Decision:** T3 Stack (Next.js + TypeScript + Tailwind + tRPC)

The project leverages the T3 Stack as the foundation, providing:
- Next.js 14+ with App Router for optimal performance
- TypeScript for type safety across the entire stack
- Tailwind CSS for rapid UI development
- tRPC for end-to-end type safety between frontend and backend
- Vercel deployment optimization

This choice accelerates development while ensuring the scalability needed for 15+ future environments.

### Change Log
| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-09-08 | v1.0 | Initial architecture document creation | Winston (Architect) |

## High Level Architecture

### Technical Summary

Environmental Blackjack employs a modern Jamstack architecture with Next.js App Router providing both static site generation and serverless API routes. The frontend utilizes React with TypeScript for type-safe component development, while the backend leverages tRPC for type-safe API communication. The game engine runs entirely client-side for optimal performance, with serverless functions handling session persistence and future user management. Deployment on Vercel ensures global edge distribution and seamless CI/CD integration, perfectly aligned with the solo developer constraint while supporting the goal of 10,000 MAU.

### Platform and Infrastructure Choice

**Platform:** Vercel + Vercel Postgres
**Key Services:** Next.js hosting, Serverless Functions, Vercel Postgres, Edge CDN, Analytics
**Deployment Host and Regions:** Global Edge Network with primary regions in US-East, US-West, EU-West

**Rationale:** Vercel provides optimal Next.js performance with zero-config deployment, built-in analytics for tracking the 10,000 MAU goal, and seamless scaling from MVP to full ecosystem. The serverless approach aligns with the solo developer constraint while supporting future growth.

### Repository Structure

**Structure:** Monorepo with workspace organization
**Monorepo Tool:** npm workspaces (built into Next.js 14+)
**Package Organization:** Feature-based packages with shared utilities

```
environmental-blackjack/
├── apps/
│   └── web/                    # Next.js application
├── packages/
│   ├── game-engine/           # Core game logic
│   ├── ui/                    # Shared UI components
│   ├── environments/          # Environment-specific logic
│   └── shared/               # Shared types and utilities
```

### High Level Architecture Diagram

```mermaid
graph TB
    User[👤 Player] --> Web[🌐 Next.js Web App]
    Web --> Engine[🎮 Game Engine]
    Web --> API[📡 tRPC API Routes]
    
    Engine --> Washing[🧺 Washing Machine Env]
    Engine --> Kitchen[🍳 Kitchen Environment]
    Engine --> Future[➕ Future Environments]
    
    API --> Storage[💾 Local Storage MVP]
    API --> Database[(🗃️ Vercel Postgres Future)]
    API --> Analytics[📊 Vercel Analytics]
    
    Web --> CDN[🌍 Vercel Edge CDN]
    CDN --> Mobile[📱 Mobile Browser]
    CDN --> Desktop[💻 Desktop Browser]
    CDN --> Tablet[📲 Tablet Browser]
    
    Engine --> Audio[🔊 Web Audio API]
    Engine --> Gestures[👆 Gesture Recognition]
    
    subgraph "Vercel Platform"
        Web
        API
        CDN
        Analytics
    end
```

### Architectural Patterns

- **Jamstack Architecture:** Static site generation with serverless APIs - _Rationale:_ Optimal performance and global distribution for the 60fps requirement while supporting continuous gameplay
- **Component-Based UI:** Reusable React components with TypeScript - _Rationale:_ Maintainability across 15+ planned environments with consistent UX patterns
- **Environment Plugin Pattern:** Modular environment system with standardized interfaces - _Rationale:_ Enables rapid addition of new environments post-MVP without core system changes
- **Client-Side Game Engine:** Browser-based game logic with server sync - _Rationale:_ <100ms gesture response time requirement demands local processing
- **Progressive Enhancement:** Core gameplay works without JS, enhanced with interactions - _Rationale:_ Accessibility compliance and performance on lower-end devices

## Tech Stack

### Technology Stack Table

| Category | Technology | Version | Purpose | Rationale |
|----------|------------|---------|---------|-----------|
| Frontend Language | TypeScript | 5.2+ | Type-safe development | Prevents runtime errors in complex game logic, enables better IDE support for solo development |
| Frontend Framework | Next.js | 14+ | React meta-framework | App Router for optimal performance, built-in optimizations, Vercel integration |
| UI Component Library | Radix UI + Shadcn/ui | Latest | Accessible component primitives | WCAG AA compliance requirement, customizable with Tailwind |
| State Management | Zustand | 4.4+ | Lightweight state management | Minimal boilerplate, perfect for game state, easy testing |
| Backend Language | TypeScript | 5.2+ | Full-stack type safety | Shared types between frontend/backend, single language expertise |
| Backend Framework | Next.js API Routes | 14+ | Serverless functions | Integrated with frontend, automatic deployment, cost-effective scaling |
| API Style | tRPC | 10.45+ | End-to-end type safety | Eliminates API contract mismatches, excellent DX for solo development |
| Database | Vercel Postgres | Latest | Relational database | Future user data, game statistics, environment configurations |
| Cache | Browser Cache + SWR | - | Client-side caching | Local storage for MVP, SWR for future API caching |
| File Storage | Vercel Blob | Latest | Audio/asset storage | Game audio files, future user-generated content |
| Authentication | NextAuth.js | 4.24+ | Authentication framework | Future user accounts, social login support |
| Frontend Testing | Vitest + Testing Library | Latest | Unit/integration testing | Fast execution, React component testing |
| Backend Testing | Vitest | Latest | API testing | Same tooling as frontend, TypeScript support |
| E2E Testing | Playwright | Latest | Cross-browser testing | Essential for gesture recognition across devices |
| Build Tool | Next.js | 14+ | Integrated build system | Zero-config builds, optimization, deployment integration |
| Bundler | Webpack (via Next.js) | - | Module bundling | Built-in with Next.js, optimized for React |
| CSS Framework | Tailwind CSS | 3.4+ | Utility-first styling | Rapid development, consistent design system |
| Animation Library | Framer Motion | 10.16+ | 60fps animations | Gesture-based interactions, environmental effects |
| IaC Tool | Vercel CLI | Latest | Deployment automation | Infrastructure as code through vercel.json |
| CI/CD | GitHub Actions | - | Automated deployment | Vercel integration, automated testing pipeline |
| Monitoring | Vercel Analytics | Latest | Performance monitoring | Load time tracking, user behavior insights |
| Logging | Console + Vercel Logs | - | Application logging | Development debugging, production monitoring |

## Data Models

### Core Game Models

#### Player
**Purpose:** Represents the player's current game state and progress within an environment

**Key Attributes:**
- id: string - Unique player identifier
- currentHand: Card[] - Current cards in player's hand
- score: number - Current blackjack score
- environmentProgress: EnvironmentProgress - Progress in current environment
- sessionStartTime: Date - When current session began

```typescript
interface Player {
  id: string;
  currentHand: Card[];
  score: number;
  environmentProgress: EnvironmentProgress;
  sessionStartTime: Date;
  isActive: boolean;
}
```

**Relationships:**
- Has many Cards (current hand)
- Has one EnvironmentProgress per environment
- Belongs to one GameSession

#### Card
**Purpose:** Dual-purpose cards serving both blackjack values and environment-specific functions

**Key Attributes:**
- id: string - Unique card identifier
- suit: Suit - Traditional card suit
- rank: Rank - Card rank (A, 2-10, J, Q, K)
- blackjackValue: number - Numeric value for blackjack scoring
- environmentTheme: EnvironmentThemeData - Environment-specific display data

```typescript
interface Card {
  id: string;
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades';
  rank: 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';
  blackjackValue: number;
  environmentTheme: {
    washingMachine?: { item: string; cleaningPower: number };
    kitchen?: { ingredient: string; quantity: number };
  };
}
```

**Relationships:**
- Belongs to Player (when in hand)
- Belongs to Deck (when not dealt)

#### Environment
**Purpose:** Defines the rules, mechanics, and visual theme for each game environment

**Key Attributes:**
- id: string - Environment identifier
- name: string - Display name
- type: EnvironmentType - Environment category
- mechanics: EnvironmentMechanics - Specific rules and rescue mechanics
- victoryConditions: VictoryCondition[] - Ways to achieve victory
- theme: ThemeConfig - Visual and audio theming

```typescript
interface Environment {
  id: string;
  name: string;
  type: 'washing-machine' | 'kitchen' | string;
  mechanics: {
    rescueMechanics: RescueMechanic[];
    specialActions: SpecialAction[];
    timerDuration: number;
  };
  victoryConditions: VictoryCondition[];
  theme: {
    colors: ColorPalette;
    sounds: AudioTheme;
    animations: AnimationConfig;
  };
}
```

**Relationships:**
- Has many EnvironmentProgress records
- Defines Card environment themes

#### GameSession
**Purpose:** Tracks a complete gameplay session across multiple hands and environments

**Key Attributes:**
- id: string - Session identifier
- playerId: string - Associated player
- currentEnvironment: string - Active environment ID
- startTime: Date - Session start timestamp
- hands: GameHand[] - All hands played in session
- isComplete: boolean - Whether session ended

```typescript
interface GameSession {
  id: string;
  playerId: string;
  currentEnvironment: string;
  startTime: Date;
  endTime?: Date;
  hands: GameHand[];
  totalScore: number;
  isComplete: boolean;
}
```

**Relationships:**
- Belongs to Player
- Has many GameHands
- References Environment

## API Specification

### tRPC Router Definitions

```typescript
// Main application router
export const appRouter = router({
  game: gameRouter,
  player: playerRouter,
  environments: environmentRouter,
  sessions: sessionRouter,
});

// Game management router
export const gameRouter = router({
  // Start new game session
  startGame: publicProcedure
    .input(z.object({
      environmentId: z.string(),
      playerId: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      // Initialize game session with selected environment
      return createGameSession(input);
    }),

  // Draw a card
  drawCard: publicProcedure
    .input(z.object({
      sessionId: z.string(),
    }))
    .mutation(async ({ input }) => {
      return drawCardFromDeck(input.sessionId);
    }),

  // Discard a card (swipe up gesture)
  discardCard: publicProcedure
    .input(z.object({
      sessionId: z.string(),
      cardId: z.string(),
    }))
    .mutation(async ({ input }) => {
      return discardCardFromHand(input.sessionId, input.cardId);
    }),

  // Check victory conditions
  checkVictory: publicProcedure
    .input(z.object({
      sessionId: z.string(),
    }))
    .query(async ({ input }) => {
      return evaluateVictoryConditions(input.sessionId);
    }),

  // Trigger environment rescue mechanics
  triggerRescue: publicProcedure
    .input(z.object({
      sessionId: z.string(),
      rescueType: z.enum(['resequence', 'heaping-serving', 'spin-cycle']),
    }))
    .mutation(async ({ input }) => {
      return executeRescueMechanic(input.sessionId, input.rescueType);
    }),
});

// Environment management router
export const environmentRouter = router({
  // Get all available environments
  list: publicProcedure
    .query(async () => {
      return getAllEnvironments();
    }),

  // Get specific environment details
  getById: publicProcedure
    .input(z.string())
    .query(async ({ input }) => {
      return getEnvironmentById(input);
    }),

  // Get environment-specific mechanics
  getMechanics: publicProcedure
    .input(z.string())
    .query(async ({ input }) => {
      return getEnvironmentMechanics(input);
    }),
});

// Session management router
export const sessionRouter = router({
  // Get current session state
  getCurrent: publicProcedure
    .input(z.object({
      sessionId: z.string(),
    }))
    .query(async ({ input }) => {
      return getSessionState(input.sessionId);
    }),

  // Save session to localStorage (MVP)
  saveLocal: publicProcedure
    .input(z.object({
      sessionId: z.string(),
      gameState: z.any(),
    }))
    .mutation(async ({ input }) => {
      // For MVP, this validates and returns data for localStorage
      return { success: true, data: input.gameState };
    }),

  // Load session from localStorage (MVP)
  loadLocal: publicProcedure
    .input(z.object({
      sessionId: z.string(),
    }))
    .query(async ({ input }) => {
      // Returns structure for localStorage retrieval
      return getSessionStructure(input.sessionId);
    }),
});

export type AppRouter = typeof appRouter;
```

## Components

### Game Engine Core
**Responsibility:** Manages core blackjack logic, card deck management, and game state coordination

**Key Interfaces:**
- GameEngine.startGame(environmentId: string): GameSession
- GameEngine.processGesture(gesture: GestureEvent): GameAction
- GameEngine.evaluateHand(cards: Card[]): HandEvaluation
- GameEngine.triggerEnvironmentMechanic(type: string): MechanicResult

**Dependencies:** Card models, Environment configurations, Player state

**Technology Stack:** TypeScript classes with Zustand state management, Jest for testing

### Environment System
**Responsibility:** Plugin-based system for environment-specific mechanics and visual themes

**Key Interfaces:**
- Environment.initialize(): EnvironmentState
- Environment.processRescue(condition: RescueCondition): RescueResult
- Environment.checkVictory(gameState: GameState): VictoryResult
- Environment.getThemeData(): ThemeConfiguration

**Dependencies:** Game Engine, UI Theme System, Audio Manager

**Technology Stack:** TypeScript interfaces with dynamic imports, React components for UI

### Gesture Recognition System
**Responsibility:** Handles touch/mouse gesture detection and translation to game actions

**Key Interfaces:**
- GestureRecognizer.detectSwipe(event: TouchEvent): SwipeGesture
- GestureRecognizer.registerCallback(type: GestureType, callback: Function): void
- GestureRecognizer.calibrateForDevice(deviceType: DeviceType): void

**Dependencies:** Browser event APIs, Game Engine for action dispatch

**Technology Stack:** Custom TypeScript with Framer Motion gesture utilities, Web API integration

### UI Component Library
**Responsibility:** Reusable, themed components for consistent UX across environments

**Key Interfaces:**
- Card.render(cardData: Card, theme: Theme): ReactElement
- Timer.start(duration: number, onComplete: Function): void
- EnvironmentContainer.switchTheme(environmentId: string): void

**Dependencies:** Radix UI primitives, Theme system, Animation library

**Technology Stack:** React + TypeScript with Radix UI base, Tailwind CSS styling, Framer Motion animations

### Audio Manager
**Responsibility:** Environment-specific audio effects and background sounds using Web Audio API

**Key Interfaces:**
- AudioManager.playEffect(soundId: string, volume: number): void
- AudioManager.setEnvironmentAudio(environmentId: string): void
- AudioManager.toggleMute(): boolean

**Dependencies:** Web Audio API, Environment configurations

**Technology Stack:** Web Audio API with TypeScript wrappers, Vercel Blob for audio storage

### Component Diagrams

```mermaid
graph TB
    subgraph "Frontend Components"
        UI[UI Component Library] --> Card[Card Components]
        UI --> Timer[Timer Components]
        UI --> Environment[Environment Containers]
        
        Gesture[Gesture Recognition] --> GameEngine[Game Engine Core]
        GameEngine --> EnvSystem[Environment System]
        
        Audio[Audio Manager] --> Web[Web Audio API]
        
        UI --> Theme[Theme System]
        EnvSystem --> Theme
    end
    
    subgraph "Backend Services"
        API[tRPC API Routes] --> Session[Session Management]
        API --> Data[Data Persistence]
        Session --> Storage[Local Storage MVP]
        Data --> Future[(Future: Vercel Postgres)]
    end
    
    subgraph "External Services"
        Vercel[Vercel Platform] --> CDN[Edge CDN]
        Vercel --> Analytics[Analytics]
        Vercel --> Blob[Blob Storage]
    end
    
    GameEngine --> API
    Audio --> Blob
    UI --> CDN
```

## External APIs

**No external API integrations required for MVP.** The game operates entirely within the browser with local state management. Future integrations may include:

- Social media sharing APIs for achievements
- Analytics services for user behavior tracking
- Payment processing for premium environments (post-MVP)

## Core Workflows

### Primary Game Flow
```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant GameEngine
    participant Environment
    participant Audio
    participant Storage
    
    Player->>UI: Select Environment
    UI->>GameEngine: Initialize Game
    GameEngine->>Environment: Load Environment Config
    Environment-->>GameEngine: Return Mechanics & Theme
    GameEngine->>Audio: Set Environment Audio
    GameEngine->>Storage: Load Previous Session
    
    loop Game Round
        Player->>UI: Swipe Down (Draw Card)
        UI->>GameEngine: Process Draw Action
        GameEngine->>GameEngine: Update Hand & Score
        GameEngine->>Environment: Check Rescue Conditions
        alt Rescue Triggered
            Environment->>GameEngine: Execute Rescue Mechanic
            GameEngine->>Audio: Play Rescue Sound
            GameEngine->>UI: Animate Rescue Effect
        end
        GameEngine->>UI: Update Game State Display
        
        Player->>UI: Swipe Up (Discard Card)
        UI->>GameEngine: Process Discard Action
        GameEngine->>GameEngine: Remove Card from Hand
        
        GameEngine->>Environment: Check Victory Conditions
        alt Victory Achieved
            Environment->>GameEngine: Trigger Victory
            GameEngine->>Audio: Play Victory Sound
            GameEngine->>UI: Show Victory Animation
            GameEngine->>Storage: Save Game Progress
        end
    end
```

### Environment Switching Workflow
```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant GameEngine
    participant CurrentEnv
    participant NewEnv
    participant Storage
    
    Player->>UI: Request Environment Switch
    UI->>GameEngine: Pause Current Game
    GameEngine->>Storage: Save Current State
    GameEngine->>CurrentEnv: Cleanup Resources
    CurrentEnv-->>GameEngine: Cleanup Complete
    
    GameEngine->>NewEnv: Initialize New Environment
    NewEnv-->>GameEngine: Return Config & Theme
    GameEngine->>UI: Update Theme & Layout
    UI-->>Player: Show New Environment
    
    GameEngine->>GameEngine: Reset Game State
    GameEngine->>Storage: Save Environment Preference
```

## Database Schema

### MVP Schema (Local Storage Structure)
```typescript
// Local storage key-value structure for MVP
interface LocalGameData {
  sessions: {
    [sessionId: string]: {
      id: string;
      playerId: string;
      currentEnvironment: string;
      startTime: string;
      gameState: {
        currentHand: Card[];
        score: number;
        deckRemaining: number;
        environmentProgress: any;
      };
      preferences: {
        audioEnabled: boolean;
        preferredEnvironment: string;
        accessibilityMode: boolean;
      };
    };
  };
  playerStats: {
    totalGamesPlayed: number;
    favoriteEnvironment: string;
    bestScores: {
      [environmentId: string]: number;
    };
  };
}
```

### Future Database Schema (Vercel Postgres)
```sql
-- Users table for post-MVP user accounts
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE,
  display_name VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Game sessions table
CREATE TABLE game_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  environment_id VARCHAR(50) NOT NULL,
  start_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  end_time TIMESTAMP WITH TIME ZONE,
  final_score INTEGER,
  hands_played INTEGER DEFAULT 0,
  is_completed BOOLEAN DEFAULT FALSE,
  session_data JSONB -- Flexible storage for game state
);

-- Environment configurations table
CREATE TABLE environments (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  type VARCHAR(50) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  mechanics_config JSONB NOT NULL,
  theme_config JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Player statistics and preferences
CREATE TABLE player_stats (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  total_games INTEGER DEFAULT 0,
  favorite_environment VARCHAR(50),
  preferences JSONB DEFAULT '{}',
  best_scores JSONB DEFAULT '{}',
  achievements JSONB DEFAULT '[]',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (user_id)
);

-- Indexes for performance
CREATE INDEX idx_game_sessions_user_id ON game_sessions(user_id);
CREATE INDEX idx_game_sessions_environment ON game_sessions(environment_id);
CREATE INDEX idx_game_sessions_start_time ON game_sessions(start_time);
```

## Frontend Architecture

### Component Architecture

#### Component Organization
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

#### Component Template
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

### State Management Architecture

#### State Structure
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

#### State Management Patterns
- **Single source of truth** for game state through Zustand store
- **Optimistic updates** for gesture interactions with rollback on error
- **Persistent state** using Zustand persist middleware for localStorage
- **Action-based mutations** preventing direct state manipulation
- **Selector patterns** for component subscriptions to specific state slices

### Routing Architecture

#### Route Organization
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

#### Protected Route Pattern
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

### Frontend Services Layer

#### API Client Setup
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

#### Service Example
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

## Backend Architecture

### Service Architecture

#### Serverless Architecture

##### Function Organization
```
apps/web/app/api/
├── trpc/
│   └── [trpc]/
│       └── route.ts           # Main tRPC handler
├── game/
│   ├── start/
│   │   └── route.ts           # Start game endpoint
│   ├── action/
│   │   └── route.ts           # Game action processor
│   └── state/
│       └── route.ts           # State management
├── environments/
│   ├── list/
│   │   └── route.ts           # Available environments
│   └── [id]/
│       └── route.ts           # Environment details
└── health/
    └── route.ts               # Health check endpoint
```

##### Function Template
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { GameEngine } from '@/lib/game/engine';
import { withErrorHandling } from '@/lib/middleware/error-handler';
import { validateRequest } from '@/lib/middleware/validation';

// Request validation schema
const startGameSchema = z.object({
  environmentId: z.string().min(1),
  playerId: z.string().optional(),
});

// Main handler function
async function startGameHandler(request: NextRequest) {
  const body = await request.json();
  const { environmentId, playerId } = startGameSchema.parse(body);
  
  // Initialize game engine
  const gameEngine = new GameEngine();
  
  // Create new game session
  const session = await gameEngine.createSession({
    environmentId,
    playerId: playerId || `anonymous-${Date.now()}`,
  });
  
  return NextResponse.json({
    success: true,
    data: session,
  });
}

// Export with middleware wrapping
export const POST = withErrorHandling(
  validateRequest(startGameSchema)(startGameHandler)
);
```

### Database Architecture

#### Schema Design
```sql
-- Core game tables for future expansion
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Environments configuration
CREATE TABLE environments (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  type VARCHAR(50) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  
  -- JSON configuration for flexibility
  mechanics_config JSONB NOT NULL DEFAULT '{}',
  victory_conditions JSONB NOT NULL DEFAULT '[]',
  theme_config JSONB NOT NULL DEFAULT '{}',
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Game sessions (future user accounts)
CREATE TABLE game_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  player_id VARCHAR(100) NOT NULL, -- Anonymous ID for MVP
  environment_id VARCHAR(50) NOT NULL REFERENCES environments(id),
  
  start_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  end_time TIMESTAMP WITH TIME ZONE,
  
  -- Game state as flexible JSON
  current_state JSONB NOT NULL DEFAULT '{}',
  final_score INTEGER,
  hands_played INTEGER DEFAULT 0,
  
  is_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Performance indexes
CREATE INDEX idx_sessions_player ON game_sessions(player_id);
CREATE INDEX idx_sessions_environment ON game_sessions(environment_id);
CREATE INDEX idx_sessions_created ON game_sessions(created_at);

-- Initial environment data
INSERT INTO environments (id, name, display_name, type, mechanics_config, victory_conditions, theme_config) VALUES
('washing-machine', 'washing-machine', 'Washing Machine', 'timer-based', 
 '{"rescueMechanics": ["resequence"], "timerDuration": 60, "maxRescues": 3}',
 '[{"type": "timer", "threshold": 21, "timeLimit": 60}]',
 '{"colors": {"primary": "#3B82F6", "secondary": "#E0F2FE"}, "sounds": ["washing", "bubbles", "spin"]}'),
 
('kitchen', 'kitchen', 'Kitchen', 'collection-based',
 '{"rescueMechanics": ["heaping-serving"], "recipes": 5, "maxIngredients": 7}',
 '[{"type": "recipe", "requiredIngredients": 5, "timeLimit": 90}]',
 '{"colors": {"primary": "#F59E0B", "secondary": "#FEF3C7"}, "sounds": ["sizzle", "chop", "timer"]}');
```

#### Data Access Layer
```typescript
// Repository pattern for data access
export interface GameRepository {
  createSession(data: CreateSessionData): Promise<GameSession>;
  updateSessionState(sessionId: string, state: GameState): Promise<void>;
  getSession(sessionId: string): Promise<GameSession | null>;
  endSession(sessionId: string, finalScore: number): Promise<void>;
}

export class VercelPostgresRepository implements GameRepository {
  constructor(private db: VercelPool) {}
  
  async createSession(data: CreateSessionData): Promise<GameSession> {
    const query = `
      INSERT INTO game_sessions (player_id, environment_id, current_state)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    
    const result = await this.db.query(query, [
      data.playerId,
      data.environmentId,
      JSON.stringify(data.initialState),
    ]);
    
    return this.mapToGameSession(result.rows[0]);
  }
  
  async updateSessionState(sessionId: string, state: GameState): Promise<void> {
    const query = `
      UPDATE game_sessions 
      SET current_state = $1, updated_at = NOW()
      WHERE id = $2
    `;
    
    await this.db.query(query, [JSON.stringify(state), sessionId]);
  }
  
  async getSession(sessionId: string): Promise<GameSession | null> {
    const query = `
      SELECT s.*, e.mechanics_config, e.theme_config
      FROM game_sessions s
      JOIN environments e ON s.environment_id = e.id
      WHERE s.id = $1
    `;
    
    const result = await this.db.query(query, [sessionId]);
    
    return result.rows[0] ? this.mapToGameSession(result.rows[0]) : null;
  }
  
  private mapToGameSession(row: any): GameSession {
    return {
      id: row.id,
      playerId: row.player_id,
      environmentId: row.environment_id,
      startTime: row.start_time,
      endTime: row.end_time,
      currentState: row.current_state,
      finalScore: row.final_score,
      handsPlayed: row.hands_played,
      isCompleted: row.is_completed,
    };
  }
}

// MVP Implementation with localStorage simulation
export class LocalStorageRepository implements GameRepository {
  async createSession(data: CreateSessionData): Promise<GameSession> {
    const session: GameSession = {
      id: `session-${Date.now()}`,
      playerId: data.playerId,
      environmentId: data.environmentId,
      startTime: new Date(),
      currentState: data.initialState,
      handsPlayed: 0,
      isCompleted: false,
    };
    
    // Return session data for localStorage storage on client
    return session;
  }
  
  // Other methods return data structures for client-side localStorage
  async updateSessionState(sessionId: string, state: GameState): Promise<void> {
    // Returns void - client handles localStorage update
  }
  
  async getSession(sessionId: string): Promise<GameSession | null> {
    // Returns null - client retrieves from localStorage
    return null;
  }
}
```

### Authentication and Authorization

#### Auth Flow (Future Implementation)
```mermaid
sequenceDiagram
    participant User
    participant App
    participant NextAuth
    participant Provider
    participant Database
    
    User->>App: Access Game
    App->>NextAuth: Check Session
    NextAuth-->>App: No Session
    App->>User: Show Continue as Guest / Sign In
    
    alt Sign In Flow
        User->>App: Choose Provider
        App->>NextAuth: Redirect to Provider
        NextAuth->>Provider: OAuth Request
        Provider->>User: Authorization
        User->>Provider: Grant Access
        Provider->>NextAuth: Auth Code
        NextAuth->>Database: Create/Update User
        Database-->>NextAuth: User Data
        NextAuth->>App: Redirect with Session
    else Guest Flow
        User->>App: Continue as Guest
        App->>App: Generate Anonymous ID
        App->>Database: Create Anonymous Session
    end
    
    App->>User: Start Game
```

#### Middleware/Guards
```typescript
// MVP: No authentication required
// Future: NextAuth.js integration

import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function authMiddleware(request: NextRequest) {
  // For MVP, all routes are public
  return NextResponse.next();
}

// Future authentication middleware
export async function requireAuth(request: NextRequest) {
  const session = await getServerSession();
  
  if (!session) {
    return NextResponse.redirect(new URL('/auth/signin', request.url));
  }
  
  return NextResponse.next();
}

// Role-based access for admin features (post-MVP)
export function requireRole(role: string) {
  return async (request: NextRequest) => {
    const session = await getServerSession();
    
    if (!session || !session.user.roles?.includes(role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }
    
    return NextResponse.next();
  };
}
```

## Source Tree

Complete file structure of the Environmental Blackjack project:

```
yolo-blackjack/
├── .bmad-core/                           # BMAD™ Framework Files
│   ├── agent-teams/
│   │   ├── team-all.yaml                 # All agents configuration
│   │   ├── team-fullstack.yaml          # Fullstack team configuration
│   │   ├── team-ide-minimal.yaml        # Minimal IDE team setup
│   │   └── team-no-ui.yaml              # No UI team configuration
│   ├── agents/
│   │   ├── analyst.md                    # Business analyst agent
│   │   ├── architect.md                  # System architect agent
│   │   ├── bmad-master.md               # Master BMAD agent
│   │   ├── bmad-orchestrator.md         # Orchestrator agent
│   │   ├── dev.md                       # Developer agent
│   │   ├── pm.md                        # Project manager agent
│   │   ├── po.md                        # Product owner agent
│   │   ├── qa.md                        # Quality assurance agent
│   │   ├── sm.md                        # Scrum master agent
│   │   └── ux-expert.md                 # UX expert agent
│   ├── checklists/
│   │   ├── architect-checklist.md       # Architecture review checklist
│   │   ├── change-checklist.md          # Change management checklist
│   │   ├── pm-checklist.md              # Project manager checklist
│   │   ├── po-master-checklist.md       # Product owner master checklist
│   │   ├── story-dod-checklist.md       # Story definition of done
│   │   └── story-draft-checklist.md     # Story draft checklist
│   ├── data/
│   │   ├── bmad-kb.md                   # BMAD knowledge base
│   │   ├── brainstorming-techniques.md  # Brainstorming methodologies
│   │   ├── elicitation-methods.md       # Requirements elicitation methods
│   │   ├── technical-preferences.md     # Technical preferences and standards
│   │   ├── test-levels-framework.md     # Testing levels framework
│   │   └── test-priorities-matrix.md    # Test priority matrix
│   ├── tasks/
│   │   ├── advanced-elicitation.md      # Advanced elicitation techniques
│   │   ├── apply-qa-fixes.md            # QA fix application process
│   │   ├── brownfield-create-epic.md    # Brownfield epic creation
│   │   ├── brownfield-create-story.md   # Brownfield story creation
│   │   ├── correct-course.md            # Course correction procedures
│   │   ├── create-brownfield-story.md   # Brownfield story creation
│   │   ├── create-deep-research-prompt.md # Research prompt generation
│   │   ├── create-doc.md                # Document creation process
│   │   ├── create-next-story.md         # Next story creation
│   │   ├── document-project.md          # Project documentation process
│   │   ├── execute-checklist.md         # Checklist execution process
│   │   ├── facilitate-brainstorming-session.md # Brainstorming facilitation
│   │   ├── generate-ai-frontend-prompt.md # AI frontend prompt generation
│   │   ├── index-docs.md                # Documentation indexing
│   │   ├── kb-mode-interaction.md       # Knowledge base interaction
│   │   ├── nfr-assess.md                # Non-functional requirements assessment
│   │   ├── qa-gate.md                   # Quality assurance gate process
│   │   ├── review-story.md              # Story review process
│   │   ├── risk-profile.md              # Risk profiling process
│   │   ├── shard-doc.md                 # Document sharding process
│   │   ├── test-design.md               # Test design process
│   │   ├── trace-requirements.md        # Requirements tracing
│   │   └── validate-next-story.md       # Story validation process
│   ├── templates/
│   │   ├── architecture-tmpl.yaml       # Architecture document template
│   │   ├── brainstorming-output-tmpl.yaml # Brainstorming output template
│   │   ├── brownfield-architecture-tmpl.yaml # Brownfield architecture template
│   │   ├── brownfield-prd-tmpl.yaml     # Brownfield PRD template
│   │   ├── competitor-analysis-tmpl.yaml # Competitor analysis template
│   │   ├── front-end-architecture-tmpl.yaml # Frontend architecture template
│   │   ├── front-end-spec-tmpl.yaml     # Frontend specification template
│   │   ├── fullstack-architecture-tmpl.yaml # Fullstack architecture template
│   │   ├── market-research-tmpl.yaml    # Market research template
│   │   ├── prd-tmpl.yaml                # PRD template
│   │   ├── project-brief-tmpl.yaml      # Project brief template
│   │   ├── qa-gate-tmpl.yaml            # QA gate template
│   │   └── story-tmpl.yaml              # User story template
│   ├── utils/
│   │   ├── bmad-doc-template.md         # BMAD documentation template
│   │   └── workflow-management.md       # Workflow management utilities
│   ├── workflows/
│   │   ├── brownfield-fullstack.yaml    # Brownfield fullstack workflow
│   │   ├── brownfield-service.yaml      # Brownfield service workflow
│   │   ├── brownfield-ui.yaml           # Brownfield UI workflow
│   │   ├── greenfield-fullstack.yaml    # Greenfield fullstack workflow
│   │   ├── greenfield-service.yaml      # Greenfield service workflow
│   │   └── greenfield-ui.yaml           # Greenfield UI workflow
│   ├── core-config.yaml                 # Core BMAD configuration
│   ├── enhanced-ide-development-workflow.md # Enhanced IDE workflow
│   ├── install-manifest.yaml            # Installation manifest
│   ├── user-guide.md                    # User guide
│   └── working-in-the-brownfield.md     # Brownfield development guide
├── .claude/                             # Claude Code Configuration
│   ├── commands/
│   │   └── BMad/                        # BMAD commands for Claude
│   │       ├── agents/                  # Agent command definitions
│   │       │   ├── analyst.md           # Analyst agent commands
│   │       │   ├── architect.md         # Architect agent commands
│   │       │   ├── bmad-master.md       # Master BMAD commands
│   │       │   ├── bmad-orchestrator.md # Orchestrator commands
│   │       │   ├── dev.md               # Developer commands
│   │       │   ├── pm.md                # Project manager commands
│   │       │   ├── po.md                # Product owner commands
│   │       │   ├── qa.md                # QA commands
│   │       │   ├── sm.md                # Scrum master commands
│   │       │   └── ux-expert.md         # UX expert commands
│   │       └── tasks/                   # Task command definitions
│   │           ├── advanced-elicitation.md # Advanced elicitation commands
│   │           ├── apply-qa-fixes.md    # QA fix commands
│   │           ├── brownfield-create-epic.md # Epic creation commands
│   │           ├── brownfield-create-story.md # Story creation commands
│   │           ├── correct-course.md    # Course correction commands
│   │           ├── create-brownfield-story.md # Brownfield story commands
│   │           ├── create-deep-research-prompt.md # Research commands
│   │           ├── create-doc.md        # Document creation commands
│   │           ├── create-next-story.md # Next story commands
│   │           ├── document-project.md  # Project documentation commands
│   │           ├── execute-checklist.md # Checklist execution commands
│   │           ├── facilitate-brainstorming-session.md # Brainstorming commands
│   │           ├── generate-ai-frontend-prompt.md # Frontend prompt commands
│   │           ├── index-docs.md        # Documentation index commands
│   │           ├── kb-mode-interaction.md # KB interaction commands
│   │           ├── nfr-assess.md        # NFR assessment commands
│   │           ├── qa-gate.md           # QA gate commands
│   │           ├── review-story.md      # Story review commands
│   │           ├── risk-profile.md      # Risk profiling commands
│   │           ├── shard-doc.md         # Document sharding commands
│   │           ├── test-design.md       # Test design commands
│   │           ├── trace-requirements.md # Requirements tracing commands
│   │           └── validate-next-story.md # Story validation commands
│   └── settings.local.json              # Local Claude settings
├── .cursor/                             # Cursor IDE Configuration
│   └── rules/
│       └── bmad/                        # BMAD rules for Cursor
│           ├── analyst.mdc              # Analyst rules
│           ├── architect.mdc            # Architect rules
│           ├── bmad-master.mdc          # Master BMAD rules
│           ├── bmad-orchestrator.mdc    # Orchestrator rules
│           ├── dev.mdc                  # Developer rules
│           ├── pm.mdc                   # Project manager rules
│           ├── po.mdc                   # Product owner rules
│           ├── qa.mdc                   # QA rules
│           ├── sm.mdc                   # Scrum master rules
│           └── ux-expert.mdc            # UX expert rules
├── brainstorm/                          # Initial Brainstorming Files
│   ├── architecture.md                  # Initial architecture brainstorm
│   ├── brainstorming-session-results.md # Brainstorming session results
│   ├── brief.md                         # Initial project brief
│   └── prd.md                           # Initial PRD brainstorm
├── docs/                                # Project Documentation
│   ├── architecture/                    # Sharded Architecture Documentation
│   │   ├── api-specification.md         # API specifications
│   │   ├── backend-architecture.md      # Backend architecture details
│   │   ├── checklist-results-report.md  # Architecture checklist results
│   │   ├── coding-standards.md          # Coding standards and conventions
│   │   ├── components.md                # Component architecture
│   │   ├── core-workflows.md            # Core workflow diagrams
│   │   ├── data-models.md               # Data model definitions
│   │   ├── database-schema.md           # Database schema design
│   │   ├── deployment-architecture.md   # Deployment strategy
│   │   ├── development-workflow.md      # Development workflow
│   │   ├── error-handling-strategy.md   # Error handling patterns
│   │   ├── external-apis.md             # External API integrations
│   │   ├── frontend-architecture.md     # Frontend architecture details
│   │   ├── high-level-architecture.md   # High-level system overview
│   │   ├── index.md                     # Architecture table of contents
│   │   ├── introduction.md              # Architecture introduction
│   │   ├── monitoring-and-observability.md # Monitoring strategy
│   │   ├── security-and-performance.md  # Security and performance guidelines
│   │   ├── source-tree.md               # Project source tree (this file)
│   │   ├── tech-stack.md                # Technology stack details
│   │   ├── testing-strategy.md          # Testing strategy and approach
│   │   └── unified-project-structure.md # Unified project structure
│   ├── prd/                             # Sharded PRD Documentation
│   │   ├── checklist-results-report.md  # PRD checklist results
│   │   ├── epic-1-foundation-core-game-engine.md # Epic 1 specifications
│   │   ├── epic-2-washing-machine-environment.md # Epic 2 specifications
│   │   ├── epic-3-kitchen-environment-dual-environment-system.md # Epic 3 specs
│   │   ├── epic-4-polish-launch-preparation.md # Epic 4 specifications
│   │   ├── epic-list.md                 # Complete epic listing
│   │   ├── goals-and-background-context.md # Project goals and context
│   │   ├── index.md                     # PRD table of contents
│   │   ├── next-steps.md                # Next steps and roadmap
│   │   ├── requirements.md              # Functional requirements
│   │   ├── technical-assumptions.md     # Technical assumptions
│   │   └── user-interface-design-goals.md # UI/UX design goals
│   ├── architecture.md                  # Complete architecture document
│   ├── brainstorming-session-results.md # Final brainstorming results
│   ├── brief.md                         # Final project brief
│   └── prd.md                           # Complete PRD document
└── .git/                               # Git repository (hidden)
```

This complete source tree represents the current state of the Environmental Blackjack project, showing the BMAD™ framework integration, documentation structure, and project organization. The project is currently in the planning and architecture phase with comprehensive documentation but no application code yet implemented.

## Unified Project Structure

```
environmental-blackjack/
├── .github/                    # CI/CD workflows
│   └── workflows/
│       ├── ci.yaml            # Test and lint on PR
│       ├── deploy-preview.yaml # Preview deployments
│       └── deploy-prod.yaml   # Production deployment
├── apps/
│   └── web/                    # Next.js application
│       ├── src/
│       │   ├── app/           # App Router pages
│       │   │   ├── page.tsx   # Environment selection
│       │   │   ├── game/      # Game routes
│       │   │   ├── settings/  # Settings page
│       │   │   ├── api/       # API routes
│       │   │   └── layout.tsx # Root layout
│       │   ├── components/    # React components
│       │   │   ├── game/      # Game-specific components
│       │   │   ├── environments/ # Environment components
│       │   │   ├── ui/        # Reusable UI components
│       │   │   └── layout/    # Layout components
│       │   ├── lib/           # Utility libraries
│       │   │   ├── game/      # Game engine
│       │   │   ├── trpc/      # tRPC configuration
│       │   │   ├── audio/     # Audio management
│       │   │   └── utils/     # General utilities
│       │   ├── stores/        # Zustand stores
│       │   ├── styles/        # Global styles
│       │   └── types/         # TypeScript types
│       ├── public/            # Static assets
│       │   ├── audio/         # Game sound effects
│       │   ├── images/        # Game images
│       │   └── icons/         # UI icons
│       ├── tests/             # Frontend tests
│       │   ├── components/    # Component tests
│       │   ├── game/          # Game logic tests
│       │   ├── e2e/           # E2E tests
│       │   └── utils/         # Test utilities
│       ├── next.config.js     # Next.js configuration
│       ├── tailwind.config.js # Tailwind configuration
│       ├── tsconfig.json      # TypeScript configuration
│       └── package.json       # Dependencies
├── packages/                  # Shared packages
│   ├── shared/                # Shared types/utilities
│   │   ├── src/
│   │   │   ├── types/         # Shared TypeScript interfaces
│   │   │   ├── constants/     # Game constants
│   │   │   ├── utils/         # Shared utilities
│   │   │   └── validators/    # Zod schemas
│   │   ├── tests/             # Shared code tests
│   │   ├── tsconfig.json
│   │   └── package.json
│   ├── game-engine/           # Core game logic
│   │   ├── src/
│   │   │   ├── engine/        # Main game engine
│   │   │   ├── environments/  # Environment logic
│   │   │   ├── cards/         # Card management
│   │   │   └── scoring/       # Scoring system
│   │   ├── tests/             # Engine tests
│   │   └── package.json
│   └── ui/                    # Shared UI components
│       ├── src/
│       │   ├── components/    # Base components
│       │   ├── themes/        # Theme definitions
│       │   └── animations/    # Animation utilities
│       ├── stories/           # Storybook stories
│       └── package.json
├── docs/                      # Documentation
│   ├── prd.md                 # Product requirements
│   ├── architecture.md        # This document
│   ├── api/                   # API documentation
│   └── development/           # Development guides
├── scripts/                   # Build/deploy scripts
│   ├── build.sh              # Build script
│   ├── test.sh               # Test runner
│   ├── deploy.sh             # Deployment
│   └── setup.sh              # Initial setup
├── .env.example               # Environment template
├── .env.local                 # Local environment
├── .gitignore                 # Git ignore rules
├── package.json               # Root package.json
├── package-lock.json          # Lock file
├── turbo.json                 # Turborepo configuration
├── vercel.json                # Vercel configuration
└── README.md                  # Project documentation
```

## Development Workflow

### Local Development Setup

#### Prerequisites
```bash
# Required tools
node --version  # v18.17.0 or higher
npm --version   # v9.0.0 or higher
git --version   # v2.30.0 or higher

# Optional but recommended
code --version  # VS Code with TypeScript extensions
```

#### Initial Setup
```bash
# Clone and setup project
git clone <repository-url> environmental-blackjack
cd environmental-blackjack

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# Initialize database (future)
npm run db:push
npm run db:seed

# Start development server
npm run dev
```

#### Development Commands
```bash
# Start all services
npm run dev          # Starts Next.js dev server on :3000

# Start frontend only  
npm run dev:web      # Same as above for single-app setup

# Start backend only (for future microservices)
npm run dev:api      # Not needed for MVP

# Run tests
npm run test         # Unit tests with Vitest
npm run test:watch   # Watch mode
npm run test:e2e     # E2E tests with Playwright
npm run test:coverage # Coverage report

# Build and deployment
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint check
npm run type-check   # TypeScript check
```

### Environment Configuration

#### Required Environment Variables
```bash
# Frontend (.env.local)
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_VERCEL_URL=${VERCEL_URL}
NEXT_PUBLIC_AUDIO_ENABLED=true
NEXT_PUBLIC_ANALYTICS_ENABLED=false

# Backend (.env)
DATABASE_URL="postgresql://user:pass@localhost:5432/envblackjack"
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Shared
NODE_ENV=development
VERCEL_ENV=${VERCEL_ENV}
LOG_LEVEL=info
```

## Deployment Architecture

### Deployment Strategy

**Frontend Deployment:**
- **Platform:** Vercel (Next.js optimized)
- **Build Command:** `npm run build`
- **Output Directory:** `.next` (automatic)
- **CDN/Edge:** Vercel Edge Network with automatic optimization

**Backend Deployment:**
- **Platform:** Vercel Serverless Functions
- **Build Command:** `npm run build` (includes API routes)
- **Deployment Method:** Automatic via Vercel integration

### CI/CD Pipeline
```yaml
# .github/workflows/deploy.yaml
name: Deploy to Production

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run test
      - run: npm run build

  e2e:
    runs-on: ubuntu-latest
    needs: test
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - run: npm ci
      - run: npx playwright install
      - run: npm run test:e2e

  deploy:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    needs: [test, e2e]
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

### Environments
| Environment | Frontend URL | Backend URL | Purpose |
|-------------|-------------|-------------|---------|
| Development | http://localhost:3000 | http://localhost:3000/api | Local development |
| Staging | https://staging-envblackjack.vercel.app | https://staging-envblackjack.vercel.app/api | Pre-production testing |
| Production | https://environmental-blackjack.com | https://environmental-blackjack.com/api | Live environment |

## Security and Performance

### Security Requirements

**Frontend Security:**
- CSP Headers: `script-src 'self' 'unsafe-inline' https://vercel.live; object-src 'none';`
- XSS Prevention: Input sanitization, React's built-in protections
- Secure Storage: localStorage for game state only, no sensitive data

**Backend Security:**
- Input Validation: Zod schemas for all API inputs
- Rate Limiting: 100 requests/minute per IP for game actions
- CORS Policy: Restricted to production domains

**Authentication Security:**
- Token Storage: Not needed for MVP (anonymous sessions)
- Session Management: localStorage with secure random IDs
- Password Policy: Not applicable for MVP

### Performance Optimization

**Frontend Performance:**
- Bundle Size Target: <500KB initial bundle, <200KB per route
- Loading Strategy: Progressive loading with React.lazy for environments
- Caching Strategy: Browser cache + SWR for API calls

**Backend Performance:**
- Response Time Target: <200ms for game actions, <1s for environment initialization
- Database Optimization: Indexed queries, connection pooling
- Caching Strategy: Memory cache for environment configs, CDN for static assets

## Testing Strategy

### Testing Pyramid
```
     E2E Tests (Playwright)
    /                      \
   Integration Tests (Vitest + Testing Library)
  /                                            \
Frontend Unit Tests (Vitest)    Backend Unit Tests (Vitest)
```

### Test Organization

#### Frontend Tests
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

#### Backend Tests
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

#### E2E Tests
```
tests/e2e/
├── game-flow.spec.ts
├── environment-switching.spec.ts
├── gesture-interactions.spec.ts
├── responsive-design.spec.ts
└── accessibility.spec.ts
```

### Test Examples

#### Frontend Component Test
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

#### Backend API Test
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

#### E2E Test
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

## Coding Standards

### Critical Fullstack Rules

- **Type Sharing:** Always define shared types in `packages/shared/src/types` and import from there - never duplicate interface definitions between frontend and backend
- **API Calls:** Never make direct fetch calls - use the tRPC client through the service layer for type safety and error handling
- **Environment Variables:** Access only through config objects in `lib/config.ts`, never `process.env` directly in components or business logic
- **Error Handling:** All API routes must use the standard error handler middleware for consistent error responses and logging
- **State Updates:** Never mutate Zustand state directly - use the actions object to ensure proper subscriptions and debugging
- **Environment Loading:** Environment components must be lazy-loaded with React.Suspense to prevent bundle bloat as more environments are added
- **Audio Management:** All audio calls go through the AudioManager singleton - never create Web Audio contexts directly in components
- **Documentation:** All public functions, classes, interfaces, and types must include JSDoc comments with @param, @returns, @throws, and @example tags as appropriate

### Naming Conventions
| Element | Frontend | Backend | Example |
|---------|----------|---------|---------|
| Components | PascalCase | - | `GameBoard.tsx`, `WashingMachineTimer.tsx` |
| Hooks | camelCase with 'use' | - | `useGameEngine.ts`, `useEnvironmentAudio.ts` |
| API Routes | - | kebab-case | `/api/game/start`, `/api/environments/washing-machine` |
| Database Tables | - | snake_case | `game_sessions`, `environment_configs` |
| tRPC Procedures | camelCase | camelCase | `game.startGame`, `environments.getById` |
| Store Actions | camelCase | - | `startGame`, `processGesture`, `switchEnvironment` |

## Error Handling Strategy

### Error Flow
```mermaid
sequenceDiagram
    participant UI as Frontend UI
    participant Store as Zustand Store  
    participant API as tRPC Client
    participant Handler as Error Handler
    participant User as User
    
    UI->>Store: User Action (e.g., drawCard)
    Store->>API: API Call
    API->>Handler: Network/Server Error
    Handler->>Handler: Log Error + Generate ID
    Handler->>API: Formatted Error Response
    API->>Store: Typed Error Object
    Store->>Store: Rollback Optimistic Update
    Store->>UI: Error State Update
    UI->>User: User-Friendly Error Message
    
    Note over Handler: All errors logged with<br/>request ID for debugging
```

### Error Response Format
```typescript
interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    timestamp: string;
    requestId: string;
  };
}
```

### Frontend Error Handling
```typescript
// Centralized error boundary for React components
export class GameErrorBoundary extends Component<
  PropsWithChildren<{}>,
  { hasError: boolean; error?: Error }
> {
  constructor(props: PropsWithChildren<{}>) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Game Error:', error, errorInfo);
    
    // Log to monitoring service (future)
    if (process.env.NODE_ENV === 'production') {
      // reportError(error, errorInfo);
    }
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center p-8">
            <h2 className="text-2xl font-bold mb-4">Oops! Something went wrong</h2>
            <p className="text-gray-600 mb-6">
              The game encountered an error. Don't worry - your progress is saved!
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
            >
              Restart Game
            </button>
          </div>
        </div>
      );
    }
    
    return this.props.children;
  }
}

// Store-level error handling
export const useGameStore = create<GameStore>((set, get) => ({
  error: null,
  isLoading: false,
  
  actions: {
    handleError: (error: unknown) => {
      let errorMessage = 'An unexpected error occurred';
      let errorCode = 'UNKNOWN_ERROR';
      
      if (error instanceof TRPCError) {
        errorCode = error.code;
        errorMessage = error.message;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      set({
        error: {
          code: errorCode,
          message: errorMessage,
          timestamp: new Date().toISOString(),
        },
        isLoading: false,
      });
      
      // Auto-clear error after 5 seconds
      setTimeout(() => {
        set({ error: null });
      }, 5000);
    },
    
    clearError: () => set({ error: null }),
  },
}));
```

### Backend Error Handling
```typescript
import { TRPCError } from '@trpc/server';
import { z } from 'zod';

// Centralized error handling middleware
export function withErrorHandling<T extends (...args: any[]) => Promise<any>>(
  handler: T
): T {
  return (async (...args: Parameters<T>) => {
    try {
      return await handler(...args);
    } catch (error) {
      const requestId = crypto.randomUUID();
      
      console.error(`[${requestId}] API Error:`, error);
      
      // Convert to TRPC error with proper typing
      if (error instanceof z.ZodError) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Invalid input data',
          cause: error,
        });
      }
      
      if (error instanceof TRPCError) {
        throw error;
      }
      
      // Generic server error
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Something went wrong on our end. Please try again.',
      });
    }
  }) as T;
}

// Game-specific error types
export class GameEngineError extends Error {
  constructor(
    message: string,
    public code: string,
    public context?: Record<string, any>
  ) {
    super(message);
    this.name = 'GameEngineError';
  }
}

export class EnvironmentError extends Error {
  constructor(
    message: string,
    public environmentId: string,
    public context?: Record<string, any>
  ) {
    super(message);
    this.name = 'EnvironmentError';
  }
}

// Error handling in tRPC procedures
export const gameRouter = router({
  drawCard: publicProcedure
    .input(z.object({ sessionId: z.string().uuid() }))
    .mutation(async ({ input }) => {
      try {
        const session = await getSession(input.sessionId);
        
        if (!session) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Game session not found',
          });
        }
        
        if (session.isCompleted) {
          throw new TRPCError({
            code: 'PRECONDITION_FAILED',
            message: 'Cannot draw cards - game is completed',
          });
        }
        
        const result = await gameEngine.drawCard(input.sessionId);
        return result;
        
      } catch (error) {
        if (error instanceof GameEngineError) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: error.message,
            cause: error,
          });
        }
        
        throw error; // Re-throw TRPC errors and unexpected errors
      }
    }),
});
```

## Monitoring and Observability

### Monitoring Stack
- **Frontend Monitoring:** Vercel Analytics for Core Web Vitals, user interactions
- **Backend Monitoring:** Vercel Functions analytics for API performance  
- **Error Tracking:** Console logging (MVP), future: Sentry integration
- **Performance Monitoring:** Vercel Speed Insights for loading performance

### Key Metrics

**Frontend Metrics:**
- Core Web Vitals (LCP < 2.5s, FID < 100ms, CLS < 0.1)
- JavaScript errors and unhandled promise rejections
- API response times from client perspective
- User gesture interaction success rates

**Backend Metrics:**
- Request rate and response times by endpoint
- Error rate by API route and error type
- Database query performance (future)
- Memory usage and function cold starts

**Business Metrics:**
- Games started vs completed per environment
- Average session duration
- Environment switching patterns
- User retention (session return rate)

## Checklist Results Report

This comprehensive fullstack architecture document has been created in YOLO mode, covering all essential aspects for Environmental Blackjack development:

### ✅ Architecture Completeness

**High-Level Design:** ✓ Complete system overview with clear technology choices  
**Technology Stack:** ✓ Detailed selection with rationales for all layers  
**Data Models:** ✓ Core entities with TypeScript interfaces and relationships  
**API Specification:** ✓ Complete tRPC router definitions with type safety  
**Component Architecture:** ✓ Frontend and backend component organization  
**Database Schema:** ✓ MVP localStorage + future Postgres schema  
**Security & Performance:** ✓ Comprehensive requirements and optimization strategies  
**Testing Strategy:** ✓ Complete testing pyramid with examples  
**Development Workflow:** ✓ Local setup and CI/CD pipeline  
**Deployment Architecture:** ✓ Vercel-optimized deployment strategy  

### ✅ PRD Alignment

**Performance Requirements:** All 60fps and <3s load requirements addressed  
**Accessibility:** WCAG AA compliance built into component architecture  
**Technology Preferences:** Next.js + TypeScript + Tailwind + Vercel fully integrated  
**Scalability:** Environment plugin system designed for 15+ future environments  
**Solo Developer Optimization:** Vercel platform minimizes DevOps overhead  

### ✅ Ready for Development

The architecture provides:
- Clear development setup instructions
- Comprehensive coding standards for consistency
- Detailed component and API specifications
- Testing strategy covering all application layers
- Error handling and monitoring approaches
- Scalable project structure supporting growth to 15+ environments

**Recommendation:** The architecture is complete and ready for immediate development. The T3 Stack foundation with Vercel deployment will accelerate the solo development timeline while supporting the 10,000 MAU growth target.

<function_calls>
<invoke name="TodoWrite">
<parameter name="todos">[{"content": "Execute YOLO mode - process all architecture sections at once", "status": "completed", "activeForm": "Executing YOLO mode - processing all architecture sections at once"}]
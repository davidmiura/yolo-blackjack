# Components

## Game Engine Core
**Responsibility:** Manages core blackjack logic, card deck management, and game state coordination

**Key Interfaces:**
- GameEngine.startGame(environmentId: string): GameSession
- GameEngine.processGesture(gesture: GestureEvent): GameAction
- GameEngine.evaluateHand(cards: Card[]): HandEvaluation
- GameEngine.triggerEnvironmentMechanic(type: string): MechanicResult

**Dependencies:** Card models, Environment configurations, Player state

**Technology Stack:** TypeScript classes with Zustand state management, Jest for testing

## Environment System
**Responsibility:** Plugin-based system for environment-specific mechanics and visual themes

**Key Interfaces:**
- Environment.initialize(): EnvironmentState
- Environment.processRescue(condition: RescueCondition): RescueResult
- Environment.checkVictory(gameState: GameState): VictoryResult
- Environment.getThemeData(): ThemeConfiguration

**Dependencies:** Game Engine, UI Theme System, Audio Manager

**Technology Stack:** TypeScript interfaces with dynamic imports, React components for UI

## Gesture Recognition System
**Responsibility:** Handles touch/mouse gesture detection and translation to game actions

**Key Interfaces:**
- GestureRecognizer.detectSwipe(event: TouchEvent): SwipeGesture
- GestureRecognizer.registerCallback(type: GestureType, callback: Function): void
- GestureRecognizer.calibrateForDevice(deviceType: DeviceType): void

**Dependencies:** Browser event APIs, Game Engine for action dispatch

**Technology Stack:** Custom TypeScript with Framer Motion gesture utilities, Web API integration

## UI Component Library
**Responsibility:** Reusable, themed components for consistent UX across environments

**Key Interfaces:**
- Card.render(cardData: Card, theme: Theme): ReactElement
- Timer.start(duration: number, onComplete: Function): void
- EnvironmentContainer.switchTheme(environmentId: string): void

**Dependencies:** Radix UI primitives, Theme system, Animation library

**Technology Stack:** React + TypeScript with Radix UI base, Tailwind CSS styling, Framer Motion animations

## Audio Manager
**Responsibility:** Environment-specific audio effects and background sounds using Web Audio API

**Key Interfaces:**
- AudioManager.playEffect(soundId: string, volume: number): void
- AudioManager.setEnvironmentAudio(environmentId: string): void
- AudioManager.toggleMute(): boolean

**Dependencies:** Web Audio API, Environment configurations

**Technology Stack:** Web Audio API with TypeScript wrappers, Vercel Blob for audio storage

## Component Diagrams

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

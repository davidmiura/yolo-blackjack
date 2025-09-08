# Data Models

## Core Game Models

### Player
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

### Card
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

### Environment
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

### GameSession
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

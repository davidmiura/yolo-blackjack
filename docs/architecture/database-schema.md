# Database Schema

## MVP Schema (Local Storage Structure)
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

## Future Database Schema (Vercel Postgres)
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

# Backend Architecture

## Service Architecture

### Serverless Architecture

#### Function Organization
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

#### Function Template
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

## Database Architecture

### Schema Design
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

### Data Access Layer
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

## Authentication and Authorization

### Auth Flow (Future Implementation)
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

### Middleware/Guards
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

# Error Handling Strategy

## Error Flow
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

## Error Response Format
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

## Frontend Error Handling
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

## Backend Error Handling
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

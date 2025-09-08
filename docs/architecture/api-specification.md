# API Specification

## tRPC Router Definitions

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

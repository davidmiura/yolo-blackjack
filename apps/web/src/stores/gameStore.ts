/**
 * Zustand store for game state management
 * @packageDocumentation
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { 
  GameSession, 
  Player, 
  Environment,
  GameHand,
  RescueResult,
  VictoryCondition
} from '@environmental-blackjack/shared';

/**
 * Game store state interface
 */
interface GameState {
  // Current game data
  currentPlayer: Player | null;
  currentSession: GameSession | null;
  currentEnvironment: Environment | null;
  
  // Game status
  isGameActive: boolean;
  isLoading: boolean;
  error: string | null;
  
  // UI state
  selectedCard: string | null;
  showVictoryModal: boolean;
  showRescueModal: boolean;
  lastRescueResult: RescueResult | null;
  victoryConditions: VictoryCondition[];
}

/**
 * Game store actions interface
 */
interface GameActions {
  // Game lifecycle
  startNewGame: (playerId: string, environmentId: string) => Promise<void>;
  endGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  
  // Hand management
  startNewHand: () => void;
  playerHit: () => void;
  playerStand: () => void;
  
  // Environment mechanics
  triggerRescueMechanic: (mechanicId: string) => Promise<void>;
  checkVictoryConditions: () => void;
  
  // UI actions
  selectCard: (cardId: string | null) => void;
  showVictory: (conditions: VictoryCondition[]) => void;
  hideVictory: () => void;
  showRescue: (result: RescueResult) => void;
  hideRescue: () => void;
  
  // Error handling
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // State updates
  updateSession: (session: GameSession) => void;
  updatePlayer: (player: Player) => void;
  setEnvironment: (environment: Environment) => void;
}

/**
 * Combined game store type
 */
type GameStore = GameState & GameActions;

/**
 * Initial game state
 */
const initialState: GameState = {
  currentPlayer: null,
  currentSession: null,
  currentEnvironment: null,
  isGameActive: false,
  isLoading: false,
  error: null,
  selectedCard: null,
  showVictoryModal: false,
  showRescueModal: false,
  lastRescueResult: null,
  victoryConditions: [],
};

/**
 * Game store with Zustand
 * Includes devtools for debugging and localStorage persistence
 * 
 * @example
 * ```typescript
 * const { startNewGame, currentSession } = useGameStore();
 * await startNewGame('player1', 'kitchen');
 * ```
 */
export const useGameStore = create<GameStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // Game lifecycle actions
        startNewGame: async (playerId: string, environmentId: string) => {
          set({ isLoading: true, error: null });
          
          try {
            // This will integrate with GameEngine in the service layer
            // For now, create mock data structure
            const player: Player = {
              id: playerId,
              currentHand: [],
              score: 0,
              environmentProgress: {
                environmentId,
                metrics: {},
                timeSpent: 0,
                rescueMechanicsAvailable: 3,
                rescueMechanicsUsed: 0,
              },
              sessionStartTime: new Date(),
              isActive: true,
            };

            const session: GameSession = {
              id: `session-${playerId}-${Date.now()}`,
              playerId,
              currentEnvironment: environmentId,
              startTime: new Date(),
              hands: [],
              totalScore: 0,
              isComplete: false,
              deckState: {
                cards: [], // Will be populated by DeckManager
                discardPile: [],
                needsShuffle: false,
                shuffleCount: 0,
              },
            };

            set({
              currentPlayer: player,
              currentSession: session,
              isGameActive: true,
              isLoading: false,
            });
          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to start game',
              isLoading: false,
            });
          }
        },

        endGame: () => {
          const { currentSession } = get();
          if (currentSession) {
            set({
              currentSession: { ...currentSession, isComplete: true },
              isGameActive: false,
            });
          }
        },

        pauseGame: () => {
          set({ isGameActive: false });
        },

        resumeGame: () => {
          set({ isGameActive: true });
        },

        // Hand management actions
        startNewHand: () => {
          const { currentSession } = get();
          if (!currentSession) return;

          // Create new hand - this will integrate with GameEngine
          const handId = `hand-${currentSession.id}-${currentSession.hands.length + 1}`;
          const newHand: GameHand = {
            id: handId,
            playerHand: {
              cards: [],
              value: 0,
              isBusted: false,
              isBlackjack: false,
            },
            dealerHand: {
              cards: [],
              value: 0,
              isBusted: false,
              isBlackjack: false,
            },
            status: 'active',
            startTime: new Date(),
          };

          set({
            currentSession: {
              ...currentSession,
              hands: [...currentSession.hands, newHand],
            },
          });
        },

        playerHit: () => {
          // This will integrate with GameEngine to process hit action
          set({ isLoading: true });
          
          // Mock implementation - will be replaced with actual game logic
          setTimeout(() => {
            set({ isLoading: false });
          }, 500);
        },

        playerStand: () => {
          // This will integrate with GameEngine to process stand action
          set({ isLoading: true });
          
          // Mock implementation - will be replaced with actual game logic
          setTimeout(() => {
            set({ isLoading: false });
          }, 500);
        },

        // Environment mechanics
        triggerRescueMechanic: async (mechanicId: string) => {
          set({ isLoading: true });
          
          try {
            // This will integrate with GameEngine rescue system
            // Mock rescue result for now
            const rescueResult: RescueResult = {
              mechanicId,
              success: true,
              newHandState: {
                cards: [],
                value: 18,
                isBusted: false,
                isBlackjack: false,
              },
              message: 'Rescue successful!',
              pointsAwarded: 10,
            };

            set({
              lastRescueResult: rescueResult,
              showRescueModal: true,
              isLoading: false,
            });
          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Rescue failed',
              isLoading: false,
            });
          }
        },

        checkVictoryConditions: () => {
          // This will integrate with VictorySystem
          const conditions: VictoryCondition[] = [];
          set({ victoryConditions: conditions });
        },

        // UI actions
        selectCard: (cardId: string | null) => {
          set({ selectedCard: cardId });
        },

        showVictory: (conditions: VictoryCondition[]) => {
          set({
            victoryConditions: conditions,
            showVictoryModal: true,
          });
        },

        hideVictory: () => {
          set({
            showVictoryModal: false,
            victoryConditions: [],
          });
        },

        showRescue: (result: RescueResult) => {
          set({
            lastRescueResult: result,
            showRescueModal: true,
          });
        },

        hideRescue: () => {
          set({
            showRescueModal: false,
            lastRescueResult: null,
          });
        },

        // Error handling
        setError: (error: string | null) => {
          set({ error, isLoading: false });
        },

        clearError: () => {
          set({ error: null });
        },

        // State updates
        updateSession: (session: GameSession) => {
          set({ currentSession: session });
        },

        updatePlayer: (player: Player) => {
          set({ currentPlayer: player });
        },

        setEnvironment: (environment: Environment) => {
          set({ currentEnvironment: environment });
        },
      }),
      {
        name: 'environmental-blackjack-game',
        partialize: (state) => ({
          // Only persist essential game state
          currentPlayer: state.currentPlayer,
          currentSession: state.currentSession,
          currentEnvironment: state.currentEnvironment,
        }),
      }
    ),
    {
      name: 'GameStore',
    }
  )
);

/**
 * Selector hooks for optimized component rendering
 */

/**
 * Get current game status
 */
export const useGameStatus = () => useGameStore((state) => ({
  isActive: state.isGameActive,
  isLoading: state.isLoading,
  error: state.error,
}));

/**
 * Get current hand information
 */
export const useCurrentHand = () => useGameStore((state) => {
  const session = state.currentSession;
  if (!session || session.hands.length === 0) return null;
  
  return session.hands[session.hands.length - 1];
});

/**
 * Get player statistics
 */
export const usePlayerStats = () => useGameStore((state) => {
  const { currentSession, currentPlayer } = state;
  if (!currentSession || !currentPlayer) return null;

  const totalHands = currentSession.hands.length;
  const completedHands = currentSession.hands.filter(h => h.endTime).length;
  const rescuedHands = currentSession.hands.filter(h => h.status === 'rescued').length;

  return {
    totalScore: currentSession.totalScore,
    totalHands,
    completedHands,
    rescuedHands,
    playTime: Date.now() - currentSession.startTime.getTime(),
  };
});
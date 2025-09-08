/**
 * Core game engine for Environmental Blackjack
 * @packageDocumentation
 */

import { 
  GameSession, 
  Player, 
  GameHand, 
  Card, 
  Hand, 
  GameEngineConfig,
  RescueResult,
  VictoryCondition,
  Environment,
  DeckState
} from '@environmental-blackjack/shared';
import { DeckManager } from '../cards/DeckManager.js';
import { ScoringEngine } from '../scoring/ScoringEngine.js';
import { RescueSystem } from '../environments/RescueSystem.js';
import { VictorySystem } from '../environments/VictorySystem.js';

/**
 * Core game engine managing all game logic and state
 * @example
 * ```typescript
 * const engine = new GameEngine();
 * const session = await engine.startGame('player1', 'washing-machine');
 * ```
 */
export class GameEngine {
  private deckManager: DeckManager;
  private scoringEngine: ScoringEngine;
  private rescueSystem: RescueSystem;
  private victorySystem: VictorySystem;
  private config: GameEngineConfig;

  /**
   * Initialize the game engine with configuration
   * @param config - Engine configuration options
   */
  constructor(config?: Partial<GameEngineConfig>) {
    this.config = {
      maxCardsBeforeShuffle: 15,
      enableModifiedRules: true,
      defaultRescueCooldownMs: 30000,
      performance: {
        gestureRecognitionThresholdMs: 100,
        maxConcurrentAnimations: 3,
      },
      ...config,
    };

    this.deckManager = new DeckManager();
    this.scoringEngine = new ScoringEngine(this.config.enableModifiedRules);
    this.rescueSystem = new RescueSystem(this.config.defaultRescueCooldownMs);
    this.victorySystem = new VictorySystem();
  }

  /**
   * Start a new game session for a player
   * @param playerId - Unique player identifier
   * @param environmentId - Environment to play in
   * @returns New game session
   * @throws Error if environment is invalid
   * @example
   * ```typescript
   * const session = await engine.startGame('player1', 'kitchen');
   * ```
   */
  async startGame(playerId: string, environmentId: string): Promise<GameSession> {
    const sessionId = `session-${playerId}-${Date.now()}`;
    const deckState = this.deckManager.initializeDeck();
    
    const session: GameSession = {
      id: sessionId,
      playerId,
      currentEnvironment: environmentId,
      startTime: new Date(),
      hands: [],
      totalScore: 0,
      isComplete: false,
      deckState,
    };

    return session;
  }

  /**
   * Start a new hand within an existing session
   * @param session - Current game session
   * @returns Updated session with new hand
   * @example
   * ```typescript
   * const updatedSession = engine.startNewHand(session);
   * ```
   */
  startNewHand(session: GameSession): GameSession {
    const handId = `hand-${session.id}-${session.hands.length + 1}`;
    
    // Deal initial cards
    const playerCards = [
      this.deckManager.dealCard(session.deckState),
      this.deckManager.dealCard(session.deckState),
    ];
    
    const dealerCards = [
      this.deckManager.dealCard(session.deckState),
      this.deckManager.dealCard(session.deckState),
    ];

    const playerHand: Hand = this.scoringEngine.calculateHand(playerCards);
    const dealerHand: Hand = this.scoringEngine.calculateHand(dealerCards);

    const newHand: GameHand = {
      id: handId,
      playerHand,
      dealerHand,
      status: 'active',
      startTime: new Date(),
    };

    return {
      ...session,
      hands: [...session.hands, newHand],
    };
  }

  /**
   * Process player action (hit, stand, etc.)
   * @param session - Current game session
   * @param handId - Hand being played
   * @param action - Player action
   * @returns Updated session
   * @throws Error if hand not found or action invalid
   * @example
   * ```typescript
   * const updatedSession = engine.processPlayerAction(session, 'hand-1', 'hit');
   * ```
   */
  processPlayerAction(session: GameSession, handId: string, action: 'hit' | 'stand'): GameSession {
    const handIndex = session.hands.findIndex(h => h.id === handId);
    if (handIndex === -1) {
      throw new Error(`Hand ${handId} not found`);
    }

    const hand = session.hands[handIndex];
    if (hand.status !== 'active') {
      throw new Error(`Hand ${handId} is not active`);
    }

    let updatedHand = { ...hand };

    if (action === 'hit') {
      // Deal new card to player
      const newCard = this.deckManager.dealCard(session.deckState);
      const newPlayerCards = [...hand.playerHand.cards, newCard];
      updatedHand.playerHand = this.scoringEngine.calculateHand(newPlayerCards);

      // Check for bust
      if (updatedHand.playerHand.isBusted && this.config.enableModifiedRules) {
        // Try rescue mechanic instead of ending game
        const rescueAttempt = this.rescueSystem.attemptRescue(
          session.currentEnvironment,
          updatedHand.playerHand
        );
        
        if (rescueAttempt.success) {
          updatedHand.playerHand = rescueAttempt.newHandState;
          updatedHand.status = 'rescued';
          updatedHand.rescueMechanic = rescueAttempt;
        } else {
          updatedHand.status = 'player-bust';
        }
      }
    } else if (action === 'stand') {
      // Player stands, dealer plays
      updatedHand = this.playDealerHand(updatedHand, session.deckState);
    }

    const updatedHands = [...session.hands];
    updatedHands[handIndex] = updatedHand;

    return {
      ...session,
      hands: updatedHands,
    };
  }

  /**
   * Evaluate current hand for victory conditions
   * @param session - Current game session
   * @param environment - Current environment configuration
   * @returns Victory conditions that are met
   * @example
   * ```typescript
   * const victories = engine.evaluateHand(session, environment);
   * ```
   */
  evaluateHand(session: GameSession, environment: Environment): VictoryCondition[] {
    const currentHand = session.hands[session.hands.length - 1];
    if (!currentHand) return [];

    return this.victorySystem.checkVictoryConditions(
      environment.victoryConditions,
      currentHand,
      session
    );
  }

  /**
   * Trigger environment-specific mechanic
   * @param session - Current game session
   * @param mechanicId - Mechanic to trigger
   * @param environment - Current environment
   * @returns Rescue result
   * @throws Error if mechanic not found or not available
   * @example
   * ```typescript
   * const result = engine.triggerEnvironmentMechanic(session, 'spin-cycle', environment);
   * ```
   */
  triggerEnvironmentMechanic(
    session: GameSession,
    mechanicId: string,
    environment: Environment
  ): RescueResult {
    const currentHand = session.hands[session.hands.length - 1];
    if (!currentHand) {
      throw new Error('No active hand to apply mechanic');
    }

    return this.rescueSystem.triggerMechanic(mechanicId, currentHand.playerHand, environment);
  }

  /**
   * Get current game statistics
   * @param session - Game session to analyze
   * @returns Game statistics
   * @example
   * ```typescript
   * const stats = engine.getGameStats(session);
   * ```
   */
  getGameStats(session: GameSession) {
    const totalHands = session.hands.length;
    const completedHands = session.hands.filter(h => h.status === 'complete').length;
    const rescuedHands = session.hands.filter(h => h.status === 'rescued').length;
    const bustHands = session.hands.filter(h => h.status === 'player-bust').length;

    return {
      totalHands,
      completedHands,
      rescuedHands,
      bustHands,
      totalScore: session.totalScore,
      playTime: Date.now() - session.startTime.getTime(),
    };
  }

  /**
   * Play dealer hand according to standard blackjack rules
   * @param hand - Current game hand
   * @param deckState - Current deck state
   * @returns Updated hand with dealer results
   * @private
   */
  private playDealerHand(hand: GameHand, deckState: DeckState): GameHand {
    let dealerCards = [...hand.dealerHand.cards];
    let dealerHand = this.scoringEngine.calculateHand(dealerCards);

    // Dealer hits on 16 and stands on 17
    while (dealerHand.value < 17) {
      const newCard = this.deckManager.dealCard(deckState);
      dealerCards.push(newCard);
      dealerHand = this.scoringEngine.calculateHand(dealerCards);
    }

    let status: GameHand['status'] = 'complete';
    if (dealerHand.isBusted) {
      status = 'dealer-bust';
    }

    return {
      ...hand,
      dealerHand,
      status,
      endTime: new Date(),
    };
  }
}
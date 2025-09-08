/**
 * Continuous game loop manager for Environmental Blackjack
 * @packageDocumentation
 */

import { GameEngine } from './GameEngine.js';
import { GameSessionManager } from './GameSessionManager.js';
import { GameSession, GameHand, Environment } from '@environmental-blackjack/shared';

/**
 * Game loop state
 */
export type GameLoopState = 'idle' | 'running' | 'paused' | 'error' | 'completed';

/**
 * Game loop event types
 */
export interface GameLoopEvents {
  'hand-start': (hand: GameHand) => void;
  'hand-complete': (hand: GameHand) => void;
  'session-complete': (session: GameSession) => void;
  'error': (error: Error) => void;
  'state-change': (newState: GameLoopState, oldState: GameLoopState) => void;
}

/**
 * Game loop configuration
 */
export interface GameLoopConfig {
  /** Automatic hand progression delay (ms) */
  autoProgressDelayMs: number;
  /** Maximum hands per session */
  maxHandsPerSession: number;
  /** Enable automatic hand completion */
  autoCompleteHands: boolean;
  /** Error recovery attempts */
  maxErrorRecoveryAttempts: number;
}

/**
 * Continuous game loop managing hand progression and session flow
 * @example
 * ```typescript
 * const gameLoop = new GameLoop(gameEngine, sessionManager, environment);
 * gameLoop.on('hand-complete', (hand) => console.log('Hand completed:', hand));
 * await gameLoop.startSession('player1');
 * ```
 */
export class GameLoop {
  private gameEngine: GameEngine;
  private sessionManager: GameSessionManager;
  private currentEnvironment: Environment;
  private config: GameLoopConfig;
  
  private state: GameLoopState = 'idle';
  private currentSession: GameSession | null = null;
  private errorRecoveryAttempts = 0;
  private eventListeners: Map<keyof GameLoopEvents, Function[]> = new Map();
  private loopTimer: NodeJS.Timeout | null = null;

  /**
   * Initialize game loop
   * @param gameEngine - Game engine instance
   * @param sessionManager - Session manager instance
   * @param environment - Current environment
   * @param config - Loop configuration
   */
  constructor(
    gameEngine: GameEngine,
    sessionManager: GameSessionManager,
    environment: Environment,
    config?: Partial<GameLoopConfig>
  ) {
    this.gameEngine = gameEngine;
    this.sessionManager = sessionManager;
    this.currentEnvironment = environment;
    
    this.config = {
      autoProgressDelayMs: 2000,
      maxHandsPerSession: 50,
      autoCompleteHands: true,
      maxErrorRecoveryAttempts: 3,
      ...config,
    };

    // Initialize event listener maps
    (['hand-start', 'hand-complete', 'session-complete', 'error', 'state-change'] as const)
      .forEach(event => this.eventListeners.set(event, []));
  }

  /**
   * Start a new game session with continuous play
   * @param playerId - Player identifier
   * @returns Promise that resolves when session is complete
   * @example
   * ```typescript
   * await gameLoop.startSession('player1');
   * ```
   */
  async startSession(playerId: string): Promise<GameSession> {
    if (this.state !== 'idle') {
      throw new Error(`Cannot start session: game loop is ${this.state}`);
    }

    try {
      this.setState('running');
      
      // Start new session
      this.currentSession = await this.gameEngine.startGame(playerId, this.currentEnvironment.id);
      this.sessionManager.storeSession(this.currentSession);

      // Start the game loop
      this.startLoop();

      return this.currentSession;
    } catch (error) {
      this.handleError(error as Error);
      throw error;
    }
  }

  /**
   * Pause the game loop
   * @example
   * ```typescript
   * gameLoop.pause();
   * ```
   */
  pause(): void {
    if (this.state === 'running') {
      this.setState('paused');
      this.stopLoop();
    }
  }

  /**
   * Resume a paused game loop
   * @example
   * ```typescript
   * gameLoop.resume();
   * ```
   */
  resume(): void {
    if (this.state === 'paused' && this.currentSession) {
      this.setState('running');
      this.startLoop();
    }
  }

  /**
   * Stop the game loop and complete session
   * @example
   * ```typescript
   * await gameLoop.stop();
   * ```
   */
  async stop(): Promise<void> {
    this.stopLoop();
    
    if (this.currentSession) {
      this.sessionManager.completeSession(this.currentSession.id);
      this.emit('session-complete', this.currentSession);
      this.currentSession = null;
    }

    this.setState('completed');
  }

  /**
   * Force start a new hand
   * @returns New hand that was started
   * @example
   * ```typescript
   * const hand = gameLoop.startNewHand();
   * ```
   */
  startNewHand(): GameHand {
    if (!this.currentSession) {
      throw new Error('No active session');
    }

    this.currentSession = this.gameEngine.startNewHand(this.currentSession);
    this.sessionManager.updateSession(this.currentSession.id, this.currentSession);
    
    const newHand = this.currentSession.hands[this.currentSession.hands.length - 1];
    this.emit('hand-start', newHand);
    
    return newHand;
  }

  /**
   * Process player action in current hand
   * @param action - Player action
   * @returns Updated hand
   * @example
   * ```typescript
   * const hand = gameLoop.processPlayerAction('hit');
   * ```
   */
  processPlayerAction(action: 'hit' | 'stand'): GameHand {
    if (!this.currentSession) {
      throw new Error('No active session');
    }

    const currentHand = this.getCurrentHand();
    if (!currentHand) {
      throw new Error('No active hand');
    }

    this.currentSession = this.gameEngine.processPlayerAction(
      this.currentSession,
      currentHand.id,
      action
    );
    
    this.sessionManager.updateSession(this.currentSession.id, this.currentSession);
    
    const updatedHand = this.getCurrentHand()!;
    
    // Check if hand is complete
    if (this.isHandComplete(updatedHand)) {
      this.completeCurrentHand();
    }

    return updatedHand;
  }

  /**
   * Get current game state
   * @returns Current game loop state
   * @example
   * ```typescript
   * const state = gameLoop.getState();
   * ```
   */
  getState(): GameLoopState {
    return this.state;
  }

  /**
   * Get current session
   * @returns Current game session or null
   * @example
   * ```typescript
   * const session = gameLoop.getCurrentSession();
   * ```
   */
  getCurrentSession(): GameSession | null {
    return this.currentSession;
  }

  /**
   * Get current hand
   * @returns Current active hand or null
   * @example
   * ```typescript
   * const hand = gameLoop.getCurrentHand();
   * ```
   */
  getCurrentHand(): GameHand | null {
    if (!this.currentSession || this.currentSession.hands.length === 0) {
      return null;
    }

    return this.currentSession.hands[this.currentSession.hands.length - 1];
  }

  /**
   * Add event listener
   * @param event - Event name
   * @param callback - Event callback
   * @example
   * ```typescript
   * gameLoop.on('hand-complete', (hand) => console.log('Hand done!'));
   * ```
   */
  on<T extends keyof GameLoopEvents>(event: T, callback: GameLoopEvents[T]): void {
    const listeners = this.eventListeners.get(event) || [];
    listeners.push(callback as Function);
    this.eventListeners.set(event, listeners);
  }

  /**
   * Remove event listener
   * @param event - Event name
   * @param callback - Event callback to remove
   * @example
   * ```typescript
   * gameLoop.off('hand-complete', callback);
   * ```
   */
  off<T extends keyof GameLoopEvents>(event: T, callback: GameLoopEvents[T]): void {
    const listeners = this.eventListeners.get(event) || [];
    const index = listeners.indexOf(callback as Function);
    if (index > -1) {
      listeners.splice(index, 1);
    }
  }

  /**
   * Get game loop statistics
   * @returns Game loop statistics
   * @example
   * ```typescript
   * const stats = gameLoop.getStats();
   * ```
   */
  getStats() {
    if (!this.currentSession) {
      return null;
    }

    const stats = this.gameEngine.getGameStats(this.currentSession);
    
    return {
      ...stats,
      loopState: this.state,
      autoProgressEnabled: this.config.autoCompleteHands,
      errorRecoveryAttempts: this.errorRecoveryAttempts,
      sessionDuration: Date.now() - this.currentSession.startTime.getTime(),
    };
  }

  /**
   * Start the internal game loop timer
   * @private
   */
  private startLoop(): void {
    if (this.loopTimer) return;

    this.loopTimer = setInterval(() => {
      this.processLoop();
    }, this.config.autoProgressDelayMs);
  }

  /**
   * Stop the internal game loop timer
   * @private
   */
  private stopLoop(): void {
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  /**
   * Process one iteration of the game loop
   * @private
   */
  private processLoop(): void {
    try {
      if (!this.currentSession || this.state !== 'running') {
        return;
      }

      // Check session limits
      if (this.currentSession.hands.length >= this.config.maxHandsPerSession) {
        this.stop();
        return;
      }

      const currentHand = this.getCurrentHand();
      
      // Start new hand if none active
      if (!currentHand || this.isHandComplete(currentHand)) {
        if (currentHand) {
          this.completeCurrentHand();
        }
        this.startNewHand();
        return;
      }

      // Auto-complete hands if enabled
      if (this.config.autoCompleteHands && this.shouldAutoCompleteHand(currentHand)) {
        this.processPlayerAction('stand');
      }

      // Check victory conditions
      this.checkVictoryConditions();

      // Reset error recovery counter on successful loop
      this.errorRecoveryAttempts = 0;

    } catch (error) {
      this.handleError(error as Error);
    }
  }

  /**
   * Check if a hand is complete
   * @param hand - Hand to check
   * @returns Whether hand is complete
   * @private
   */
  private isHandComplete(hand: GameHand): boolean {
    return hand.status !== 'active';
  }

  /**
   * Complete the current hand
   * @private
   */
  private completeCurrentHand(): void {
    const currentHand = this.getCurrentHand();
    if (currentHand) {
      this.emit('hand-complete', currentHand);
    }
  }

  /**
   * Check if hand should be auto-completed
   * @param hand - Hand to check
   * @returns Whether to auto-complete
   * @private
   */
  private shouldAutoCompleteHand(hand: GameHand): boolean {
    // Auto-complete if player has 21 or higher
    return hand.playerHand.value >= 21;
  }

  /**
   * Check victory conditions for current state
   * @private
   */
  private checkVictoryConditions(): void {
    if (!this.currentSession) return;

    const currentHand = this.getCurrentHand();
    if (!currentHand) return;

    const victories = this.gameEngine.evaluateHand(this.currentSession, this.currentEnvironment);
    
    if (victories.length > 0) {
      // Update session score
      const totalVictoryPoints = victories.reduce((sum, v) => sum + v.pointsAwarded, 0);
      this.currentSession.totalScore += totalVictoryPoints;
      this.sessionManager.updateSession(this.currentSession.id, this.currentSession);
    }
  }

  /**
   * Handle errors with recovery attempts
   * @param error - Error to handle
   * @private
   */
  private handleError(error: Error): void {
    console.error('GameLoop error:', error);
    
    this.errorRecoveryAttempts++;
    
    if (this.errorRecoveryAttempts <= this.config.maxErrorRecoveryAttempts) {
      // Try to recover by resetting current hand
      console.warn(`Attempting error recovery (${this.errorRecoveryAttempts}/${this.config.maxErrorRecoveryAttempts})`);
      
      if (this.currentSession && this.getCurrentHand()) {
        // Mark current hand as complete to force new hand
        const currentHand = this.getCurrentHand()!;
        currentHand.status = 'complete';
        currentHand.endTime = new Date();
      }
    } else {
      // Max recovery attempts reached
      this.setState('error');
      this.stopLoop();
    }

    this.emit('error', error);
  }

  /**
   * Set game loop state and emit state change event
   * @param newState - New state to set
   * @private
   */
  private setState(newState: GameLoopState): void {
    const oldState = this.state;
    this.state = newState;
    this.emit('state-change', newState, oldState);
  }

  /**
   * Emit event to listeners
   * @param event - Event name
   * @param args - Event arguments
   * @private
   */
  private emit<T extends keyof GameLoopEvents>(event: T, ...args: Parameters<GameLoopEvents[T]>): void {
    const listeners = this.eventListeners.get(event) || [];
    listeners.forEach(listener => {
      try {
        listener(...args);
      } catch (error) {
        console.error(`Error in ${event} event listener:`, error);
      }
    });
  }
}
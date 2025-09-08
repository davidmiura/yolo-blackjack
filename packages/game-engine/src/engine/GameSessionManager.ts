/**
 * Game session management for tracking player sessions
 * @packageDocumentation
 */

import { GameSession, Player, EnvironmentProgress } from '@environmental-blackjack/shared';

/**
 * Manages game sessions and player data
 * @example
 * ```typescript
 * const sessionManager = new GameSessionManager();
 * const player = await sessionManager.createPlayer();
 * ```
 */
export class GameSessionManager {
  private sessions: Map<string, GameSession> = new Map();
  private players: Map<string, Player> = new Map();

  /**
   * Create a new player with anonymous ID
   * @returns New player instance
   * @example
   * ```typescript
   * const player = sessionManager.createPlayer();
   * ```
   */
  createPlayer(): Player {
    const playerId = `anonymous-${Date.now()}`;
    
    const player: Player = {
      id: playerId,
      currentHand: [],
      score: 0,
      environmentProgress: {
        environmentId: 'default',
        metrics: {},
        timeSpent: 0,
        rescueMechanicsAvailable: 3,
        rescueMechanicsUsed: 0,
      },
      sessionStartTime: new Date(),
      isActive: true,
    };

    this.players.set(playerId, player);
    return player;
  }

  /**
   * Get player by ID
   * @param playerId - Player identifier
   * @returns Player instance or undefined
   * @example
   * ```typescript
   * const player = sessionManager.getPlayer('player1');
   * ```
   */
  getPlayer(playerId: string): Player | undefined {
    return this.players.get(playerId);
  }

  /**
   * Update player progress
   * @param playerId - Player identifier
   * @param progress - Updated environment progress
   * @throws Error if player not found
   * @example
   * ```typescript
   * sessionManager.updatePlayerProgress('player1', { 
   *   environmentId: 'kitchen', 
   *   metrics: { cookingTime: 120 } 
   * });
   * ```
   */
  updatePlayerProgress(playerId: string, progress: Partial<EnvironmentProgress>): void {
    const player = this.players.get(playerId);
    if (!player) {
      throw new Error(`Player ${playerId} not found`);
    }

    player.environmentProgress = {
      ...player.environmentProgress,
      ...progress,
    };

    this.players.set(playerId, player);
  }

  /**
   * Store game session
   * @param session - Game session to store
   * @example
   * ```typescript
   * sessionManager.storeSession(gameSession);
   * ```
   */
  storeSession(session: GameSession): void {
    this.sessions.set(session.id, session);
  }

  /**
   * Get game session by ID
   * @param sessionId - Session identifier
   * @returns Game session or undefined
   * @example
   * ```typescript
   * const session = sessionManager.getSession('session-123');
   * ```
   */
  getSession(sessionId: string): GameSession | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Get all sessions for a player
   * @param playerId - Player identifier
   * @returns Array of player's sessions
   * @example
   * ```typescript
   * const sessions = sessionManager.getPlayerSessions('player1');
   * ```
   */
  getPlayerSessions(playerId: string): GameSession[] {
    return Array.from(this.sessions.values()).filter(session => session.playerId === playerId);
  }

  /**
   * Update session
   * @param sessionId - Session identifier
   * @param updates - Partial session updates
   * @throws Error if session not found
   * @example
   * ```typescript
   * sessionManager.updateSession('session-123', { totalScore: 150 });
   * ```
   */
  updateSession(sessionId: string, updates: Partial<GameSession>): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    const updatedSession = { ...session, ...updates };
    this.sessions.set(sessionId, updatedSession);
  }

  /**
   * Complete a session
   * @param sessionId - Session identifier
   * @throws Error if session not found
   * @example
   * ```typescript
   * sessionManager.completeSession('session-123');
   * ```
   */
  completeSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    this.updateSession(sessionId, { 
      isComplete: true,
    });

    // Update player status
    const player = this.players.get(session.playerId);
    if (player) {
      player.isActive = false;
      this.players.set(session.playerId, player);
    }
  }

  /**
   * Get session statistics
   * @param sessionId - Session identifier
   * @returns Session statistics
   * @throws Error if session not found
   * @example
   * ```typescript
   * const stats = sessionManager.getSessionStats('session-123');
   * ```
   */
  getSessionStats(sessionId: string) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    const totalHands = session.hands.length;
    const completedHands = session.hands.filter(h => h.endTime).length;
    const activeHands = session.hands.filter(h => h.status === 'active').length;
    const rescuedHands = session.hands.filter(h => h.status === 'rescued').length;

    const playTime = session.isComplete 
      ? session.hands[session.hands.length - 1]?.endTime?.getTime() || Date.now() - session.startTime.getTime()
      : Date.now() - session.startTime.getTime();

    return {
      sessionId,
      totalHands,
      completedHands,
      activeHands,
      rescuedHands,
      totalScore: session.totalScore,
      playTime,
      isComplete: session.isComplete,
      environment: session.currentEnvironment,
    };
  }

  /**
   * Clear all stored data (useful for testing)
   * @example
   * ```typescript
   * sessionManager.clearAllData();
   * ```
   */
  clearAllData(): void {
    this.sessions.clear();
    this.players.clear();
  }
}
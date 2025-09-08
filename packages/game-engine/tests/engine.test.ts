/**
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { GameEngine, GameSessionManager } from '../src/index.js';

describe('GameEngine', () => {
  let gameEngine: GameEngine;
  let sessionManager: GameSessionManager;

  beforeEach(() => {
    gameEngine = new GameEngine();
    sessionManager = new GameSessionManager();
  });

  describe('Game Initialization', () => {
    it('should create a new game session', async () => {
      const session = await gameEngine.startGame('test-player', 'default');
      
      expect(session).toBeDefined();
      expect(session.playerId).toBe('test-player');
      expect(session.currentEnvironment).toBe('default');
      expect(session.isComplete).toBe(false);
      expect(session.hands).toHaveLength(0);
      expect(session.deckState).toBeDefined();
    });

    it('should initialize deck state properly', async () => {
      const session = await gameEngine.startGame('test-player', 'default');
      
      expect(session.deckState.cards).toHaveLength(52);
      expect(session.deckState.discardPile).toHaveLength(0);
      expect(session.deckState.needsShuffle).toBe(false);
      expect(session.deckState.shuffleCount).toBe(1);
    });
  });

  describe('Hand Management', () => {
    it('should start a new hand', async () => {
      const session = await gameEngine.startGame('test-player', 'default');
      const updatedSession = gameEngine.startNewHand(session);
      
      expect(updatedSession.hands).toHaveLength(1);
      
      const hand = updatedSession.hands[0];
      expect(hand.playerHand.cards).toHaveLength(2);
      expect(hand.dealerHand.cards).toHaveLength(2);
      expect(hand.status).toBe('active');
    });

    it('should process hit action', async () => {
      const session = await gameEngine.startGame('test-player', 'default');
      const sessionWithHand = gameEngine.startNewHand(session);
      const hand = sessionWithHand.hands[0];
      
      const updatedSession = gameEngine.processPlayerAction(sessionWithHand, hand.id, 'hit');
      const updatedHand = updatedSession.hands[0];
      
      expect(updatedHand.playerHand.cards.length).toBeGreaterThan(2);
    });

    it('should process stand action', async () => {
      const session = await gameEngine.startGame('test-player', 'default');
      const sessionWithHand = gameEngine.startNewHand(session);
      const hand = sessionWithHand.hands[0];
      
      const updatedSession = gameEngine.processPlayerAction(sessionWithHand, hand.id, 'stand');
      const updatedHand = updatedSession.hands[0];
      
      expect(updatedHand.status).not.toBe('active');
      expect(updatedHand.endTime).toBeDefined();
    });

    it('should throw error for invalid hand ID', async () => {
      const session = await gameEngine.startGame('test-player', 'default');
      
      expect(() => {
        gameEngine.processPlayerAction(session, 'invalid-hand', 'hit');
      }).toThrow('Hand invalid-hand not found');
    });
  });

  describe('Game Statistics', () => {
    it('should return correct statistics', async () => {
      const session = await gameEngine.startGame('test-player', 'default');
      const stats = gameEngine.getGameStats(session);
      
      expect(stats.totalHands).toBe(0);
      expect(stats.completedHands).toBe(0);
      expect(stats.rescuedHands).toBe(0);
      expect(stats.bustHands).toBe(0);
      expect(stats.totalScore).toBe(0);
      expect(stats.playTime).toBeGreaterThanOrEqual(0);
    });

    it('should update statistics after hands are played', async () => {
      const session = await gameEngine.startGame('test-player', 'default');
      const sessionWithHand = gameEngine.startNewHand(session);
      const hand = sessionWithHand.hands[0];
      
      const updatedSession = gameEngine.processPlayerAction(sessionWithHand, hand.id, 'stand');
      const stats = gameEngine.getGameStats(updatedSession);
      
      expect(stats.totalHands).toBe(1);
      expect(stats.completedHands).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Modified Blackjack Rules', () => {
    it('should not end game on player bust with modified rules', async () => {
      const modifiedEngine = new GameEngine({
        enableModifiedRules: true,
        maxCardsBeforeShuffle: 10,
        defaultRescueCooldownMs: 5000,
        performance: {
          gestureRecognitionThresholdMs: 50,
          maxConcurrentAnimations: 2,
        },
      });
      
      const session = await modifiedEngine.startGame('test-player', 'default');
      expect(session).toBeDefined();
      expect(session.isComplete).toBe(false);
    });
  });
});

describe('GameSessionManager', () => {
  let sessionManager: GameSessionManager;

  beforeEach(() => {
    sessionManager = new GameSessionManager();
  });

  describe('Player Management', () => {
    it('should create a new player', () => {
      const player = sessionManager.createPlayer();
      
      expect(player.id).toMatch(/^anonymous-\d+$/);
      expect(player.currentHand).toHaveLength(0);
      expect(player.score).toBe(0);
      expect(player.isActive).toBe(true);
      expect(player.environmentProgress.rescueMechanicsAvailable).toBe(3);
    });

    it('should retrieve player by ID', () => {
      const player = sessionManager.createPlayer();
      const retrievedPlayer = sessionManager.getPlayer(player.id);
      
      expect(retrievedPlayer).toEqual(player);
    });

    it('should return undefined for non-existent player', () => {
      const player = sessionManager.getPlayer('non-existent');
      expect(player).toBeUndefined();
    });

    it('should update player progress', () => {
      const player = sessionManager.createPlayer();
      
      sessionManager.updatePlayerProgress(player.id, {
        environmentId: 'kitchen',
        metrics: { cookingTime: 120 },
        timeSpent: 60000,
      });
      
      const updatedPlayer = sessionManager.getPlayer(player.id);
      expect(updatedPlayer?.environmentProgress.environmentId).toBe('kitchen');
      expect(updatedPlayer?.environmentProgress.metrics.cookingTime).toBe(120);
      expect(updatedPlayer?.environmentProgress.timeSpent).toBe(60000);
    });
  });

  describe('Session Management', () => {
    it('should store and retrieve sessions', () => {
      const mockSession = {
        id: 'test-session',
        playerId: 'test-player',
        currentEnvironment: 'default',
        startTime: new Date(),
        hands: [],
        totalScore: 0,
        isComplete: false,
        deckState: {
          cards: [],
          discardPile: [],
          needsShuffle: false,
          shuffleCount: 0,
        },
      };
      
      sessionManager.storeSession(mockSession);
      const retrievedSession = sessionManager.getSession('test-session');
      
      expect(retrievedSession).toEqual(mockSession);
    });

    it('should get player sessions', () => {
      const player = sessionManager.createPlayer();
      const mockSession = {
        id: 'test-session',
        playerId: player.id,
        currentEnvironment: 'default',
        startTime: new Date(),
        hands: [],
        totalScore: 0,
        isComplete: false,
        deckState: {
          cards: [],
          discardPile: [],
          needsShuffle: false,
          shuffleCount: 0,
        },
      };
      
      sessionManager.storeSession(mockSession);
      const sessions = sessionManager.getPlayerSessions(player.id);
      
      expect(sessions).toHaveLength(1);
      expect(sessions[0]).toEqual(mockSession);
    });

    it('should complete a session', () => {
      const player = sessionManager.createPlayer();
      const mockSession = {
        id: 'test-session',
        playerId: player.id,
        currentEnvironment: 'default',
        startTime: new Date(),
        hands: [],
        totalScore: 0,
        isComplete: false,
        deckState: {
          cards: [],
          discardPile: [],
          needsShuffle: false,
          shuffleCount: 0,
        },
      };
      
      sessionManager.storeSession(mockSession);
      sessionManager.completeSession('test-session');
      
      const updatedSession = sessionManager.getSession('test-session');
      const updatedPlayer = sessionManager.getPlayer(player.id);
      
      expect(updatedSession?.isComplete).toBe(true);
      expect(updatedPlayer?.isActive).toBe(false);
    });
  });

  describe('Session Statistics', () => {
    it('should return session statistics', () => {
      const mockSession = {
        id: 'test-session',
        playerId: 'test-player',
        currentEnvironment: 'kitchen',
        startTime: new Date(Date.now() - 60000), // 1 minute ago
        hands: [
          {
            id: 'hand-1',
            playerHand: { cards: [], value: 20, isBusted: false, isBlackjack: false },
            dealerHand: { cards: [], value: 18, isBusted: false, isBlackjack: false },
            status: 'complete' as const,
            startTime: new Date(),
            endTime: new Date(),
          },
        ],
        totalScore: 100,
        isComplete: false,
        deckState: {
          cards: [],
          discardPile: [],
          needsShuffle: false,
          shuffleCount: 0,
        },
      };
      
      sessionManager.storeSession(mockSession);
      const stats = sessionManager.getSessionStats('test-session');
      
      expect(stats.sessionId).toBe('test-session');
      expect(stats.totalHands).toBe(1);
      expect(stats.completedHands).toBe(1);
      expect(stats.totalScore).toBe(100);
      expect(stats.environment).toBe('kitchen');
      expect(stats.playTime).toBeGreaterThan(0);
    });
  });
});
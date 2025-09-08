/**
 * Core game engine placeholder
 * @packageDocumentation
 */

import { GameState } from '@environmental-blackjack/shared';

/**
 * Core game engine class
 */
export class GameEngine {
  /**
   * Initialize new game state
   * @returns Initial game state
   */
  initializeGame(): GameState {
    return {
      phase: 'betting',
      balance: 1000,
      currentBet: 0,
    };
  }
}
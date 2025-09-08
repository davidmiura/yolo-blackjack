/**
 * Shared types for Environmental Blackjack
 * @packageDocumentation
 */

export interface GameState {
  /** Current phase of the game */
  phase: 'betting' | 'dealing' | 'playing' | 'finished';
  /** Player's current balance */
  balance: number;
  /** Current bet amount */
  currentBet: number;
}

export interface Card {
  /** Card suit */
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades';
  /** Card rank */
  rank: 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';
  /** Numerical value for gameplay */
  value: number;
}

export interface Hand {
  /** Cards in the hand */
  cards: Card[];
  /** Current hand value */
  value: number;
  /** Whether hand is busted */
  isBusted: boolean;
  /** Whether hand is blackjack */
  isBlackjack: boolean;
}

export interface Environment {
  /** Unique environment identifier */
  id: string;
  /** Display name */
  name: string;
  /** Environment description */
  description: string;
  /** Audio configuration */
  audioConfig: {
    ambientUrl: string;
    volume: number;
  };
}
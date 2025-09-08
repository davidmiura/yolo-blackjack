/**
 * Card utility functions placeholder
 * @packageDocumentation
 */

import { Card } from '@environmental-blackjack/shared';

/**
 * Create a standard deck of 52 cards
 * @returns Array of cards
 */
export function createDeck(): Card[] {
  const suits: Card['suit'][] = ['hearts', 'diamonds', 'clubs', 'spades'];
  const ranks: Card['rank'][] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  
  const deck: Card[] = [];
  
  suits.forEach(suit => {
    ranks.forEach(rank => {
      let value = 0;
      if (rank === 'A') value = 11;
      else if (['J', 'Q', 'K'].includes(rank)) value = 10;
      else value = parseInt(rank);
      
      deck.push({ suit, rank, value });
    });
  });
  
  return deck;
}
/**
 * Card utility functions for Environmental Blackjack
 * @packageDocumentation
 */

import { Card } from '@environmental-blackjack/shared';

/**
 * Shuffle an array using Fisher-Yates algorithm
 * @param array - Array to shuffle
 * @returns New shuffled array
 * @example
 * ```typescript
 * const shuffledCards = shuffleCards(cards);
 * ```
 */
export function shuffleCards<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Get the display name for a card
 * @param card - Card to get name for
 * @returns Human-readable card name
 * @example
 * ```typescript
 * const name = getCardDisplayName({ suit: 'hearts', rank: 'A' });
 * // Returns "Ace of Hearts"
 * ```
 */
export function getCardDisplayName(card: Card): string {
  const rankNames: Record<Card['rank'], string> = {
    'A': 'Ace',
    '2': 'Two',
    '3': 'Three',
    '4': 'Four',
    '5': 'Five',
    '6': 'Six',
    '7': 'Seven',
    '8': 'Eight',
    '9': 'Nine',
    '10': 'Ten',
    'J': 'Jack',
    'Q': 'Queen',
    'K': 'King',
  };

  const suitNames: Record<Card['suit'], string> = {
    'hearts': 'Hearts',
    'diamonds': 'Diamonds',
    'clubs': 'Clubs',
    'spades': 'Spades',
  };

  return `${rankNames[card.rank]} of ${suitNames[card.suit]}`;
}

/**
 * Get the short name for a card (e.g., "AH", "10S")
 * @param card - Card to get short name for
 * @returns Short card name
 * @example
 * ```typescript
 * const short = getCardShortName({ suit: 'hearts', rank: 'A' });
 * // Returns "AH"
 * ```
 */
export function getCardShortName(card: Card): string {
  const suitSymbols: Record<Card['suit'], string> = {
    'hearts': 'H',
    'diamonds': 'D',
    'clubs': 'C',
    'spades': 'S',
  };

  return `${card.rank}${suitSymbols[card.suit]}`;
}

/**
 * Get Unicode symbol for card suit
 * @param suit - Card suit
 * @returns Unicode suit symbol
 * @example
 * ```typescript
 * const symbol = getSuitSymbol('hearts');
 * // Returns "♥"
 * ```
 */
export function getSuitSymbol(suit: Card['suit']): string {
  const symbols: Record<Card['suit'], string> = {
    'hearts': '♥',
    'diamonds': '♦',
    'clubs': '♣',
    'spades': '♠',
  };

  return symbols[suit];
}

/**
 * Get color for card suit
 * @param suit - Card suit
 * @returns Suit color ('red' or 'black')
 * @example
 * ```typescript
 * const color = getSuitColor('hearts');
 * // Returns "red"
 * ```
 */
export function getSuitColor(suit: Card['suit']): 'red' | 'black' {
  return suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black';
}

/**
 * Check if a card is a face card (J, Q, K)
 * @param card - Card to check
 * @returns Whether card is a face card
 * @example
 * ```typescript
 * const isFace = isFaceCard({ rank: 'Q', suit: 'hearts' });
 * // Returns true
 * ```
 */
export function isFaceCard(card: Card): boolean {
  return ['J', 'Q', 'K'].includes(card.rank);
}

/**
 * Check if a card is an Ace
 * @param card - Card to check
 * @returns Whether card is an Ace
 * @example
 * ```typescript
 * const isAce = isAceCard({ rank: 'A', suit: 'spades' });
 * // Returns true
 * ```
 */
export function isAceCard(card: Card): boolean {
  return card.rank === 'A';
}

/**
 * Get all possible blackjack values for a card (handles Aces)
 * @param card - Card to get values for
 * @returns Array of possible values
 * @example
 * ```typescript
 * const values = getCardPossibleValues({ rank: 'A', suit: 'hearts' });
 * // Returns [1, 11]
 * ```
 */
export function getCardPossibleValues(card: Card): number[] {
  if (card.rank === 'A') {
    return [1, 11];
  }
  return [card.blackjackValue];
}

/**
 * Sort cards by rank and suit
 * @param cards - Cards to sort
 * @returns Sorted cards array
 * @example
 * ```typescript
 * const sorted = sortCards(cards);
 * ```
 */
export function sortCards(cards: Card[]): Card[] {
  const rankOrder: Record<Card['rank'], number> = {
    'A': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13
  };

  const suitOrder: Record<Card['suit'], number> = {
    'spades': 1, 'hearts': 2, 'diamonds': 3, 'clubs': 4
  };

  return [...cards].sort((a, b) => {
    const rankDiff = rankOrder[a.rank] - rankOrder[b.rank];
    if (rankDiff !== 0) return rankDiff;
    return suitOrder[a.suit] - suitOrder[b.suit];
  });
}

/**
 * Create a standard 52-card deck
 * @returns Array of all 52 cards
 * @example
 * ```typescript
 * const deck = createStandardDeck();
 * ```
 */
export function createStandardDeck(): Card[] {
  const suits: Card['suit'][] = ['hearts', 'diamonds', 'clubs', 'spades'];
  const ranks: Card['rank'][] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const cards: Card[] = [];
  let cardId = 1;

  for (const suit of suits) {
    for (const rank of ranks) {
      const blackjackValue = rank === 'A' ? 11 : 
                           ['J', 'Q', 'K'].includes(rank) ? 10 : 
                           parseInt(rank);

      cards.push({
        id: `card-${cardId++}`,
        suit,
        rank,
        blackjackValue,
      });
    }
  }

  return cards;
}
/**
 * Deck management system for Environmental Blackjack
 * @packageDocumentation
 */

import { Card, DeckState } from '@environmental-blackjack/shared';

/**
 * Manages card deck operations including shuffle, deal, and reset
 * @example
 * ```typescript
 * const deckManager = new DeckManager();
 * const deckState = deckManager.initializeDeck();
 * const card = deckManager.dealCard(deckState);
 * ```
 */
export class DeckManager {
  private static readonly SUITS: Card['suit'][] = ['hearts', 'diamonds', 'clubs', 'spades'];
  private static readonly RANKS: Card['rank'][] = [
    'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'
  ];

  /**
   * Initialize a new shuffled deck
   * @returns Initial deck state with shuffled cards
   * @example
   * ```typescript
   * const deckState = deckManager.initializeDeck();
   * ```
   */
  initializeDeck(): DeckState {
    const cards = this.createFullDeck();
    this.shuffleCards(cards);

    return {
      cards,
      discardPile: [],
      needsShuffle: false,
      shuffleCount: 1,
    };
  }

  /**
   * Deal a single card from the deck
   * @param deckState - Current deck state
   * @returns Dealt card
   * @throws Error if deck is empty and cannot be reshuffled
   * @example
   * ```typescript
   * const card = deckManager.dealCard(deckState);
   * ```
   */
  dealCard(deckState: DeckState): Card {
    // Check if we need to shuffle
    if (deckState.cards.length === 0 || deckState.needsShuffle) {
      // Only reshuffle if there are cards available (in deck or discard pile)
      const totalCards = deckState.cards.length + deckState.discardPile.length;
      if (totalCards === 0) {
        throw new Error('Cannot deal card: deck is empty');
      }
      this.reshuffleDeck(deckState);
    }

    if (deckState.cards.length === 0) {
      throw new Error('Cannot deal card: deck is empty');
    }

    const card = deckState.cards.pop()!;
    
    return card;
  }

  /**
   * Deal multiple cards from the deck
   * @param deckState - Current deck state
   * @param count - Number of cards to deal
   * @returns Array of dealt cards
   * @throws Error if not enough cards available
   * @example
   * ```typescript
   * const cards = deckManager.dealCards(deckState, 5);
   * ```
   */
  dealCards(deckState: DeckState, count: number): Card[] {
    if (count <= 0) {
      throw new Error('Card count must be positive');
    }

    const cards: Card[] = [];
    for (let i = 0; i < count; i++) {
      cards.push(this.dealCard(deckState));
    }

    return cards;
  }

  /**
   * Add cards to the discard pile
   * @param deckState - Current deck state
   * @param cards - Cards to discard
   * @example
   * ```typescript
   * deckManager.discardCards(deckState, [card1, card2]);
   * ```
   */
  discardCards(deckState: DeckState, cards: Card[]): void {
    deckState.discardPile.push(...cards);

    // Check if we need to shuffle soon (when deck gets low)
    if (deckState.cards.length <= 15 && deckState.discardPile.length > 0) {
      deckState.needsShuffle = true;
    }
  }

  /**
   * Force a deck reshuffle
   * @param deckState - Current deck state
   * @example
   * ```typescript
   * deckManager.reshuffleDeck(deckState);
   * ```
   */
  reshuffleDeck(deckState: DeckState): void {
    // Combine remaining cards with discard pile
    const allCards = [...deckState.cards, ...deckState.discardPile];
    
    // If still no cards, create a new deck
    if (allCards.length === 0) {
      const newCards = this.createFullDeck();
      this.shuffleCards(newCards);
      deckState.cards = newCards;
    } else {
      this.shuffleCards(allCards);
      deckState.cards = allCards;
    }

    deckState.discardPile = [];
    deckState.needsShuffle = false;
    deckState.shuffleCount++;
  }

  /**
   * Get deck statistics
   * @param deckState - Current deck state
   * @returns Deck statistics
   * @example
   * ```typescript
   * const stats = deckManager.getDeckStats(deckState);
   * ```
   */
  getDeckStats(deckState: DeckState) {
    return {
      cardsRemaining: deckState.cards.length,
      cardsDiscarded: deckState.discardPile.length,
      totalCards: deckState.cards.length + deckState.discardPile.length,
      shuffleCount: deckState.shuffleCount,
      needsShuffle: deckState.needsShuffle,
    };
  }

  /**
   * Validate deck integrity (for testing and debugging)
   * @param deckState - Current deck state
   * @returns Validation result
   * @example
   * ```typescript
   * const isValid = deckManager.validateDeck(deckState);
   * ```
   */
  validateDeck(deckState: DeckState): { isValid: boolean; issues: string[] } {
    const issues: string[] = [];
    const totalCards = deckState.cards.length + deckState.discardPile.length;

    // Check total card count
    if (totalCards !== 52) {
      issues.push(`Invalid card count: ${totalCards}, expected 52`);
    }

    // Check for duplicate cards
    const allCards = [...deckState.cards, ...deckState.discardPile];
    const cardIds = new Set(allCards.map(card => card.id));
    if (cardIds.size !== allCards.length) {
      issues.push('Duplicate cards detected');
    }

    // Check card structure
    for (const card of allCards) {
      if (!this.isValidCard(card)) {
        issues.push(`Invalid card structure: ${JSON.stringify(card)}`);
      }
    }

    return {
      isValid: issues.length === 0,
      issues,
    };
  }

  /**
   * Create a full 52-card deck
   * @returns Array of all 52 cards
   * @private
   */
  private createFullDeck(): Card[] {
    const cards: Card[] = [];
    let cardId = 1;

    for (const suit of DeckManager.SUITS) {
      for (const rank of DeckManager.RANKS) {
        cards.push({
          id: `card-${cardId++}`,
          suit,
          rank,
          blackjackValue: this.calculateBlackjackValue(rank),
        });
      }
    }

    return cards;
  }

  /**
   * Calculate blackjack value for a card rank
   * @param rank - Card rank
   * @returns Blackjack value
   * @private
   */
  private calculateBlackjackValue(rank: Card['rank']): number {
    switch (rank) {
      case 'A':
        return 11; // Aces handled dynamically in scoring
      case 'J':
      case 'Q':
      case 'K':
        return 10;
      default:
        return parseInt(rank);
    }
  }

  /**
   * Shuffle an array of cards using Fisher-Yates algorithm
   * @param cards - Cards array to shuffle (modified in place)
   * @private
   */
  private shuffleCards(cards: Card[]): void {
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
  }

  /**
   * Validate card structure
   * @param card - Card to validate
   * @returns Whether card is valid
   * @private
   */
  private isValidCard(card: Card): boolean {
    return (
      typeof card.id === 'string' &&
      DeckManager.SUITS.includes(card.suit) &&
      DeckManager.RANKS.includes(card.rank) &&
      typeof card.blackjackValue === 'number' &&
      card.blackjackValue >= 1 &&
      card.blackjackValue <= 11
    );
  }
}
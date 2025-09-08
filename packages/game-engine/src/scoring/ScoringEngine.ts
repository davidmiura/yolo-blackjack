/**
 * Modified blackjack scoring engine for Environmental Blackjack
 * @packageDocumentation
 */

import { Card, Hand } from '@environmental-blackjack/shared';
import { getCardPossibleValues, isAceCard } from '../card-utils.js';

/**
 * Bust event information
 */
export interface BustEvent {
  /** Hand that busted */
  hand: Hand;
  /** Timestamp of bust */
  timestamp: Date;
  /** Final hand value */
  finalValue: number;
  /** Whether bust was handled by rescue mechanic */
  wasRescued: boolean;
}

/**
 * Scoring engine for modified blackjack rules
 * Tracks bust events without ending game and handles Ace calculations
 * @example
 * ```typescript
 * const scorer = new ScoringEngine(true);
 * const hand = scorer.calculateHand([card1, card2]);
 * ```
 */
export class ScoringEngine {
  private modifiedRulesEnabled: boolean;
  private bustEvents: BustEvent[] = [];

  /**
   * Initialize the scoring engine
   * @param enableModifiedRules - Whether to use modified blackjack rules
   */
  constructor(enableModifiedRules: boolean = true) {
    this.modifiedRulesEnabled = enableModifiedRules;
  }

  /**
   * Calculate hand value and properties
   * @param cards - Cards in the hand
   * @returns Complete hand information
   * @example
   * ```typescript
   * const hand = scorer.calculateHand([aceHearts, kingSpades]);
   * // Returns { cards: [...], value: 21, isBusted: false, isBlackjack: true }
   * ```
   */
  calculateHand(cards: Card[]): Hand {
    if (cards.length === 0) {
      return {
        cards: [],
        value: 0,
        isBusted: false,
        isBlackjack: false,
      };
    }

    const value = this.calculateOptimalValue(cards);
    const isBusted = value > 21;
    const isBlackjack = cards.length === 2 && value === 21;

    const hand: Hand = {
      cards: [...cards],
      value,
      isBusted,
      isBlackjack,
    };

    // Track bust events in modified rules mode
    if (isBusted && this.modifiedRulesEnabled) {
      this.recordBustEvent(hand);
    }

    return hand;
  }

  /**
   * Calculate optimal hand value handling Aces
   * @param cards - Cards to calculate
   * @returns Optimal hand value (closest to 21 without going over)
   * @example
   * ```typescript
   * const value = scorer.calculateOptimalValue([ace, king, five]);
   * // Returns 16 (Ace counts as 1)
   * ```
   */
  calculateOptimalValue(cards: Card[]): number {
    if (cards.length === 0) return 0;

    const aces = cards.filter(isAceCard);
    const nonAces = cards.filter(card => !isAceCard(card));
    
    // Start with all non-Aces
    let value = nonAces.reduce((sum, card) => sum + card.blackjackValue, 0);
    
    // Handle Aces optimally
    let acesAsEleven = aces.length;
    
    // Add Aces, starting with as many 11s as possible
    for (let i = 0; i < aces.length; i++) {
      if (value + 11 <= 21 && acesAsEleven > 0) {
        value += 11;
      } else {
        value += 1;
        acesAsEleven--;
      }
    }

    // Convert 11s to 1s if over 21
    while (value > 21 && acesAsEleven > 0) {
      value -= 10; // Convert an 11 to a 1
      acesAsEleven--;
    }

    return value;
  }

  /**
   * Get all possible hand values (for display/analysis)
   * @param cards - Cards to analyze
   * @returns Array of all valid hand values
   * @example
   * ```typescript
   * const values = scorer.getAllPossibleValues([ace, six]);
   * // Returns [7, 17]
   * ```
   */
  getAllPossibleValues(cards: Card[]): number[] {
    if (cards.length === 0) return [0];

    const aces = cards.filter(isAceCard);
    const nonAces = cards.filter(card => !isAceCard(card));
    
    const baseValue = nonAces.reduce((sum, card) => sum + card.blackjackValue, 0);
    const aceCount = aces.length;
    
    const values = new Set<number>();
    
    // Generate all combinations of Ace values
    for (let elevens = 0; elevens <= aceCount; elevens++) {
      const ones = aceCount - elevens;
      const totalValue = baseValue + (elevens * 11) + (ones * 1);
      
      if (totalValue <= 31) { // Reasonable upper bound
        values.add(totalValue);
      }
    }
    
    return Array.from(values).sort((a, b) => a - b);
  }

  /**
   * Check if a hand can be improved by hitting
   * @param cards - Current hand cards
   * @returns Whether hitting is mathematically beneficial
   * @example
   * ```typescript
   * const shouldHit = scorer.shouldHit([ten, six]);
   * // Returns true (value is 16)
   * ```
   */
  shouldHit(cards: Card[]): boolean {
    const value = this.calculateOptimalValue(cards);
    
    // For soft hands (hands with Aces counting as 11)
    const hasUsableAce = this.hasUsableAce(cards);
    if (hasUsableAce) {
      return value <= 17; // Hit soft 17 and below (including soft 17)
    }
    
    // Basic strategy for hard hands
    if (value < 12) return true;
    if (value >= 17) return false;
    
    return value < 17; // Hit hard 16 and below
  }

  /**
   * Check if hand has an Ace counting as 11
   * @param cards - Cards to check
   * @returns Whether hand has a usable Ace
   * @example
   * ```typescript
   * const hasAce = scorer.hasUsableAce([ace, six]);
   * // Returns true (Ace counts as 11, total is 17)
   * ```
   */
  hasUsableAce(cards: Card[]): boolean {
    const aces = cards.filter(isAceCard);
    if (aces.length === 0) return false;
    
    const nonAces = cards.filter(card => !isAceCard(card));
    const nonAceValue = nonAces.reduce((sum, card) => sum + card.blackjackValue, 0);
    
    // Check if we can use at least one Ace as 11 without busting
    return nonAceValue + 11 + (aces.length - 1) <= 21;
  }

  /**
   * Compare two hands for winner determination
   * @param playerHand - Player's hand
   * @param dealerHand - Dealer's hand
   * @returns Game result
   * @example
   * ```typescript
   * const result = scorer.compareHands(playerHand, dealerHand);
   * // Returns 'player-wins', 'dealer-wins', 'push', or 'both-bust'
   * ```
   */
  compareHands(playerHand: Hand, dealerHand: Hand): 'player-wins' | 'dealer-wins' | 'push' | 'both-bust' {
    const playerBust = playerHand.isBusted;
    const dealerBust = dealerHand.isBusted;
    
    // Both bust
    if (playerBust && dealerBust) {
      return 'both-bust';
    }
    
    // Player bust, dealer doesn't
    if (playerBust && !dealerBust) {
      return this.modifiedRulesEnabled ? 'push' : 'dealer-wins'; // Modified rule: bust doesn't auto-lose
    }
    
    // Dealer bust, player doesn't
    if (!playerBust && dealerBust) {
      return 'player-wins';
    }
    
    // Neither bust, compare values
    if (playerHand.value > dealerHand.value) {
      return 'player-wins';
    } else if (dealerHand.value > playerHand.value) {
      return 'dealer-wins';
    } else {
      return 'push';
    }
  }

  /**
   * Get bust events for analysis
   * @returns Array of recorded bust events
   * @example
   * ```typescript
   * const busts = scorer.getBustEvents();
   * ```
   */
  getBustEvents(): BustEvent[] {
    return [...this.bustEvents];
  }

  /**
   * Clear bust event history
   * @example
   * ```typescript
   * scorer.clearBustEvents();
   * ```
   */
  clearBustEvents(): void {
    this.bustEvents = [];
  }

  /**
   * Get scoring statistics
   * @returns Scoring statistics
   * @example
   * ```typescript
   * const stats = scorer.getStats();
   * ```
   */
  getStats() {
    const totalBusts = this.bustEvents.length;
    const rescuedBusts = this.bustEvents.filter(event => event.wasRescued).length;
    const unrescuedBusts = totalBusts - rescuedBusts;

    return {
      totalBusts,
      rescuedBusts,
      unrescuedBusts,
      rescueRate: totalBusts > 0 ? rescuedBusts / totalBusts : 0,
      modifiedRulesEnabled: this.modifiedRulesEnabled,
    };
  }

  /**
   * Update bust event as rescued
   * @param bustEventIndex - Index of bust event to update
   * @example
   * ```typescript
   * scorer.markBustAsRescued(0);
   * ```
   */
  markBustAsRescued(bustEventIndex: number): void {
    if (bustEventIndex >= 0 && bustEventIndex < this.bustEvents.length) {
      this.bustEvents[bustEventIndex].wasRescued = true;
    }
  }

  /**
   * Record a bust event
   * @param hand - Hand that busted
   * @private
   */
  private recordBustEvent(hand: Hand): void {
    const bustEvent: BustEvent = {
      hand: { ...hand },
      timestamp: new Date(),
      finalValue: hand.value,
      wasRescued: false,
    };
    
    this.bustEvents.push(bustEvent);
  }
}
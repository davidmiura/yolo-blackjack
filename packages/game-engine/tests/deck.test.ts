/**
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { DeckManager } from '../src/cards/DeckManager.js';
import type { DeckState } from '@environmental-blackjack/shared';

describe('DeckManager', () => {
  let deckManager: DeckManager;

  beforeEach(() => {
    deckManager = new DeckManager();
  });

  describe('Deck Initialization', () => {
    it('should initialize a full 52-card deck', () => {
      const deckState = deckManager.initializeDeck();
      
      expect(deckState.cards).toHaveLength(52);
      expect(deckState.discardPile).toHaveLength(0);
      expect(deckState.needsShuffle).toBe(false);
      expect(deckState.shuffleCount).toBe(1);
    });

    it('should have all unique cards', () => {
      const deckState = deckManager.initializeDeck();
      const cardIds = deckState.cards.map(card => card.id);
      const uniqueIds = new Set(cardIds);
      
      expect(uniqueIds.size).toBe(52);
    });

    it('should have correct card distribution', () => {
      const deckState = deckManager.initializeDeck();
      const suits = new Set(deckState.cards.map(card => card.suit));
      const ranks = new Set(deckState.cards.map(card => card.rank));
      
      expect(suits.size).toBe(4); // 4 suits
      expect(ranks.size).toBe(13); // 13 ranks
      
      // Check exact count per suit/rank
      const suitCounts = new Map<string, number>();
      const rankCounts = new Map<string, number>();
      
      deckState.cards.forEach(card => {
        suitCounts.set(card.suit, (suitCounts.get(card.suit) || 0) + 1);
        rankCounts.set(card.rank, (rankCounts.get(card.rank) || 0) + 1);
      });
      
      // Each suit should have 13 cards
      suitCounts.forEach(count => expect(count).toBe(13));
      // Each rank should have 4 cards  
      rankCounts.forEach(count => expect(count).toBe(4));
    });
  });

  describe('Card Dealing', () => {
    it('should deal a single card', () => {
      const deckState = deckManager.initializeDeck();
      const initialCount = deckState.cards.length;
      
      const card = deckManager.dealCard(deckState);
      
      expect(card).toBeDefined();
      expect(card.id).toBeDefined();
      expect(card.suit).toMatch(/^(hearts|diamonds|clubs|spades)$/);
      expect(card.rank).toMatch(/^(A|2|3|4|5|6|7|8|9|10|J|Q|K)$/);
      expect(deckState.cards).toHaveLength(initialCount - 1);
    });

    it('should deal multiple cards', () => {
      const deckState = deckManager.initializeDeck();
      const cards = deckManager.dealCards(deckState, 5);
      
      expect(cards).toHaveLength(5);
      expect(deckState.cards).toHaveLength(47); // 52 - 5
      
      // All dealt cards should be unique
      const cardIds = cards.map(card => card.id);
      const uniqueIds = new Set(cardIds);
      expect(uniqueIds.size).toBe(5);
    });

    it('should throw error when dealing from empty deck', () => {
      const deckState = deckManager.initializeDeck();
      // Empty the deck
      deckState.cards = [];
      deckState.discardPile = [];
      
      expect(() => {
        deckManager.dealCard(deckState);
      }).toThrow('Cannot deal card: deck is empty');
    });

    it('should throw error for invalid card count', () => {
      const deckState = deckManager.initializeDeck();
      
      expect(() => {
        deckManager.dealCards(deckState, 0);
      }).toThrow('Card count must be positive');
      
      expect(() => {
        deckManager.dealCards(deckState, -1);
      }).toThrow('Card count must be positive');
    });
  });

  describe('Deck Shuffling', () => {
    it('should auto-shuffle when deck gets low', () => {
      const deckState = deckManager.initializeDeck();
      
      // Deal cards until deck is low (keep dealing until shuffle is needed)
      while (deckState.cards.length > 15) {
        const card = deckManager.dealCard(deckState);
        deckManager.discardCards(deckState, [card]);
      }
      
      expect(deckState.needsShuffle).toBe(true);
      
      // Next deal should trigger reshuffle
      const card = deckManager.dealCard(deckState);
      expect(card).toBeDefined();
    });

    it('should manually reshuffle deck', () => {
      const deckState = deckManager.initializeDeck();
      const initialShuffleCount = deckState.shuffleCount;
      
      // Move some cards to discard pile
      const cards = deckManager.dealCards(deckState, 10);
      deckManager.discardCards(deckState, cards);
      
      expect(deckState.discardPile).toHaveLength(10);
      expect(deckState.cards).toHaveLength(42);
      
      deckManager.reshuffleDeck(deckState);
      
      expect(deckState.cards).toHaveLength(52);
      expect(deckState.discardPile).toHaveLength(0);
      expect(deckState.shuffleCount).toBe(initialShuffleCount + 1);
      expect(deckState.needsShuffle).toBe(false);
    });

    it('should create new deck when completely empty', () => {
      const deckState = deckManager.initializeDeck();
      deckState.cards = [];
      deckState.discardPile = [];
      
      deckManager.reshuffleDeck(deckState);
      
      expect(deckState.cards).toHaveLength(52);
      expect(deckState.shuffleCount).toBe(2); // Initial + reshuffle
    });
  });

  describe('Discard Management', () => {
    it('should add cards to discard pile', () => {
      const deckState = deckManager.initializeDeck();
      const cards = deckManager.dealCards(deckState, 3);
      
      deckManager.discardCards(deckState, cards);
      
      expect(deckState.discardPile).toHaveLength(3);
      expect(deckState.discardPile).toEqual(cards);
    });

    it('should trigger shuffle flag when deck gets low', () => {
      const deckState = deckManager.initializeDeck();
      
      // Deal most of the deck
      const cards = deckManager.dealCards(deckState, 40);
      deckManager.discardCards(deckState, cards);
      
      expect(deckState.needsShuffle).toBe(true);
    });
  });

  describe('Deck Statistics', () => {
    it('should return correct deck statistics', () => {
      const deckState = deckManager.initializeDeck();
      const stats = deckManager.getDeckStats(deckState);
      
      expect(stats.cardsRemaining).toBe(52);
      expect(stats.cardsDiscarded).toBe(0);
      expect(stats.totalCards).toBe(52);
      expect(stats.shuffleCount).toBe(1);
      expect(stats.needsShuffle).toBe(false);
    });

    it('should update statistics after dealing', () => {
      const deckState = deckManager.initializeDeck();
      const cards = deckManager.dealCards(deckState, 5);
      deckManager.discardCards(deckState, cards);
      
      const stats = deckManager.getDeckStats(deckState);
      
      expect(stats.cardsRemaining).toBe(47);
      expect(stats.cardsDiscarded).toBe(5);
      expect(stats.totalCards).toBe(52);
    });
  });

  describe('Deck Validation', () => {
    it('should validate a correct deck', () => {
      const deckState = deckManager.initializeDeck();
      const validation = deckManager.validateDeck(deckState);
      
      expect(validation.isValid).toBe(true);
      expect(validation.issues).toHaveLength(0);
    });

    it('should detect invalid card count', () => {
      const deckState = deckManager.initializeDeck();
      deckState.cards.pop(); // Remove one card
      
      const validation = deckManager.validateDeck(deckState);
      
      expect(validation.isValid).toBe(false);
      expect(validation.issues).toContain('Invalid card count: 51, expected 52');
    });

    it('should detect duplicate cards', () => {
      const deckState = deckManager.initializeDeck();
      const duplicateCard = { ...deckState.cards[0] }; // Clone first card
      deckState.cards.push(duplicateCard);
      
      const validation = deckManager.validateDeck(deckState);
      
      expect(validation.isValid).toBe(false);
      expect(validation.issues.some(issue => issue.includes('Duplicate cards detected'))).toBe(true);
    });

    it('should detect invalid card structure', () => {
      const deckState = deckManager.initializeDeck();
      // @ts-ignore - Intentionally create invalid card for testing
      deckState.cards[0] = { id: 'bad', suit: 'invalid', rank: 'X', blackjackValue: -1 };
      
      const validation = deckManager.validateDeck(deckState);
      
      expect(validation.isValid).toBe(false);
      expect(validation.issues.some(issue => issue.includes('Invalid card structure'))).toBe(true);
    });
  });

  describe('Blackjack Values', () => {
    it('should assign correct blackjack values', () => {
      const deckState = deckManager.initializeDeck();
      
      const ace = deckState.cards.find(card => card.rank === 'A');
      const king = deckState.cards.find(card => card.rank === 'K');
      const queen = deckState.cards.find(card => card.rank === 'Q');
      const jack = deckState.cards.find(card => card.rank === 'J');
      const ten = deckState.cards.find(card => card.rank === '10');
      const two = deckState.cards.find(card => card.rank === '2');
      
      expect(ace?.blackjackValue).toBe(11);
      expect(king?.blackjackValue).toBe(10);
      expect(queen?.blackjackValue).toBe(10);
      expect(jack?.blackjackValue).toBe(10);
      expect(ten?.blackjackValue).toBe(10);
      expect(two?.blackjackValue).toBe(2);
    });
  });
});
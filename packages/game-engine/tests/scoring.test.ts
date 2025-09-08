/**
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ScoringEngine } from '../src/scoring/ScoringEngine.js';
import type { Card } from '@environmental-blackjack/shared';

describe('ScoringEngine', () => {
  let scoringEngine: ScoringEngine;

  beforeEach(() => {
    scoringEngine = new ScoringEngine(true);
  });

  const createCard = (rank: Card['rank'], suit: Card['suit'] = 'hearts'): Card => ({
    id: `card-${rank}-${suit}`,
    suit,
    rank,
    blackjackValue: rank === 'A' ? 11 : ['J', 'Q', 'K'].includes(rank) ? 10 : parseInt(rank),
  });

  describe('Hand Calculation', () => {
    it('should calculate basic hand values correctly', () => {
      const cards = [createCard('10'), createCard('5')];
      const hand = scoringEngine.calculateHand(cards);
      
      expect(hand.value).toBe(15);
      expect(hand.isBusted).toBe(false);
      expect(hand.isBlackjack).toBe(false);
    });

    it('should detect blackjack', () => {
      const cards = [createCard('A'), createCard('K')];
      const hand = scoringEngine.calculateHand(cards);
      
      expect(hand.value).toBe(21);
      expect(hand.isBusted).toBe(false);
      expect(hand.isBlackjack).toBe(true);
    });

    it('should detect bust', () => {
      const cards = [createCard('10'), createCard('7'), createCard('8')];
      const hand = scoringEngine.calculateHand(cards);
      
      expect(hand.value).toBe(25);
      expect(hand.isBusted).toBe(true);
      expect(hand.isBlackjack).toBe(false);
    });

    it('should return empty hand for no cards', () => {
      const hand = scoringEngine.calculateHand([]);
      
      expect(hand.value).toBe(0);
      expect(hand.isBusted).toBe(false);
      expect(hand.isBlackjack).toBe(false);
      expect(hand.cards).toHaveLength(0);
    });
  });

  describe('Ace Handling', () => {
    it('should use Ace as 11 when beneficial', () => {
      const cards = [createCard('A'), createCard('9')];
      const hand = scoringEngine.calculateHand(cards);
      
      expect(hand.value).toBe(20);
      expect(hand.isBusted).toBe(false);
    });

    it('should convert Ace to 1 to avoid bust', () => {
      const cards = [createCard('A'), createCard('6'), createCard('7')];
      const hand = scoringEngine.calculateHand(cards);
      
      expect(hand.value).toBe(14); // A(1) + 6 + 7
      expect(hand.isBusted).toBe(false);
    });

    it('should handle multiple Aces optimally', () => {
      const cards = [createCard('A'), createCard('A'), createCard('9')];
      const hand = scoringEngine.calculateHand(cards);
      
      expect(hand.value).toBe(21); // A(11) + A(1) + 9
      expect(hand.isBusted).toBe(false);
    });

    it('should handle multiple Aces with bust scenario', () => {
      const cards = [createCard('A'), createCard('A'), createCard('A'), createCard('9')];
      const hand = scoringEngine.calculateHand(cards);
      
      expect(hand.value).toBe(12); // A(1) + A(1) + A(1) + 9
      expect(hand.isBusted).toBe(false);
    });

    it('should detect usable Ace correctly', () => {
      const softHand = [createCard('A'), createCard('6')]; // A(11) + 6 = 17
      const hardHand = [createCard('A'), createCard('6'), createCard('7')]; // A(1) + 6 + 7 = 14
      
      expect(scoringEngine.hasUsableAce(softHand)).toBe(true);
      expect(scoringEngine.hasUsableAce(hardHand)).toBe(false);
    });
  });

  describe('Hand Comparison', () => {
    it('should determine player wins', () => {
      const playerHand = scoringEngine.calculateHand([createCard('10'), createCard('9')]);
      const dealerHand = scoringEngine.calculateHand([createCard('10'), createCard('7')]);
      
      const result = scoringEngine.compareHands(playerHand, dealerHand);
      expect(result).toBe('player-wins');
    });

    it('should determine dealer wins', () => {
      const playerHand = scoringEngine.calculateHand([createCard('10'), createCard('7')]);
      const dealerHand = scoringEngine.calculateHand([createCard('10'), createCard('9')]);
      
      const result = scoringEngine.compareHands(playerHand, dealerHand);
      expect(result).toBe('dealer-wins');
    });

    it('should determine push', () => {
      const playerHand = scoringEngine.calculateHand([createCard('10'), createCard('8')]);
      const dealerHand = scoringEngine.calculateHand([createCard('9'), createCard('9')]);
      
      const result = scoringEngine.compareHands(playerHand, dealerHand);
      expect(result).toBe('push');
    });

    it('should handle player bust in modified rules', () => {
      const playerHand = scoringEngine.calculateHand([createCard('10'), createCard('7'), createCard('8')]);
      const dealerHand = scoringEngine.calculateHand([createCard('10'), createCard('9')]);
      
      const result = scoringEngine.compareHands(playerHand, dealerHand);
      expect(result).toBe('push'); // Modified rule: bust doesn't auto-lose
    });

    it('should handle both bust scenario', () => {
      const playerHand = scoringEngine.calculateHand([createCard('10'), createCard('7'), createCard('8')]);
      const dealerHand = scoringEngine.calculateHand([createCard('10'), createCard('6'), createCard('9')]);
      
      const result = scoringEngine.compareHands(playerHand, dealerHand);
      expect(result).toBe('both-bust');
    });
  });

  describe('Strategy Recommendations', () => {
    it('should recommend hit for low values', () => {
      const cards = [createCard('5'), createCard('4')];
      expect(scoringEngine.shouldHit(cards)).toBe(true);
    });

    it('should recommend stand for high values', () => {
      const cards = [createCard('10'), createCard('8')];
      expect(scoringEngine.shouldHit(cards)).toBe(false);
    });

    it('should handle soft hands differently', () => {
      const softSeventeen = [createCard('A'), createCard('6')]; // A(11) + 6 = 17
      const hardSeventeen = [createCard('10'), createCard('7')]; // 10 + 7 = 17
      
      expect(scoringEngine.shouldHit(softSeventeen)).toBe(true); // Hit soft 17
      expect(scoringEngine.shouldHit(hardSeventeen)).toBe(false); // Stand on hard 17
    });
  });

  describe('All Possible Values', () => {
    it('should return all possible values for Ace combinations', () => {
      const cards = [createCard('A'), createCard('6')];
      const values = scoringEngine.getAllPossibleValues(cards);
      
      expect(values).toEqual([7, 17]); // A(1) + 6, A(11) + 6
    });

    it('should return single value for non-Ace hands', () => {
      const cards = [createCard('10'), createCard('5')];
      const values = scoringEngine.getAllPossibleValues(cards);
      
      expect(values).toEqual([15]);
    });

    it('should handle multiple Aces', () => {
      const cards = [createCard('A'), createCard('A')];
      const values = scoringEngine.getAllPossibleValues(cards);
      
      expect(values).toEqual([2, 12, 22]); // A(1)+A(1), A(1)+A(11), A(11)+A(11)
    });
  });

  describe('Bust Event Tracking', () => {
    it('should record bust events', () => {
      const cards = [createCard('10'), createCard('7'), createCard('8')];
      scoringEngine.calculateHand(cards);
      
      const bustEvents = scoringEngine.getBustEvents();
      expect(bustEvents).toHaveLength(1);
      expect(bustEvents[0].finalValue).toBe(25);
      expect(bustEvents[0].wasRescued).toBe(false);
    });

    it('should mark bust as rescued', () => {
      const cards = [createCard('10'), createCard('7'), createCard('8')];
      scoringEngine.calculateHand(cards);
      
      scoringEngine.markBustAsRescued(0);
      const bustEvents = scoringEngine.getBustEvents();
      
      expect(bustEvents[0].wasRescued).toBe(true);
    });

    it('should provide scoring statistics', () => {
      const cards1 = [createCard('10'), createCard('7'), createCard('8')];
      const cards2 = [createCard('K'), createCard('Q'), createCard('2')];
      
      scoringEngine.calculateHand(cards1);
      scoringEngine.calculateHand(cards2);
      scoringEngine.markBustAsRescued(0);
      
      const stats = scoringEngine.getStats();
      expect(stats.totalBusts).toBe(2);
      expect(stats.rescuedBusts).toBe(1);
      expect(stats.unrescuedBusts).toBe(1);
      expect(stats.rescueRate).toBe(0.5);
      expect(stats.modifiedRulesEnabled).toBe(true);
    });

    it('should clear bust events', () => {
      const cards = [createCard('10'), createCard('7'), createCard('8')];
      scoringEngine.calculateHand(cards);
      
      expect(scoringEngine.getBustEvents()).toHaveLength(1);
      
      scoringEngine.clearBustEvents();
      expect(scoringEngine.getBustEvents()).toHaveLength(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle five-card charlie scenario', () => {
      const cards = [
        createCard('2'), 
        createCard('2'), 
        createCard('2'), 
        createCard('2'), 
        createCard('2')
      ];
      const hand = scoringEngine.calculateHand(cards);
      
      expect(hand.value).toBe(10);
      expect(hand.isBusted).toBe(false);
    });

    it('should handle face card combinations', () => {
      const cards = [createCard('J'), createCard('Q'), createCard('K')];
      const hand = scoringEngine.calculateHand(cards);
      
      expect(hand.value).toBe(30);
      expect(hand.isBusted).toBe(true);
    });
  });
});
/**
 * Victory condition system for Environmental Blackjack
 * @packageDocumentation
 */

import { 
  VictoryCondition, 
  GameHand, 
  GameSession 
} from '@environmental-blackjack/shared';

/**
 * Victory evaluation context
 */
export interface VictoryContext {
  /** Current game hand */
  currentHand: GameHand;
  /** Complete game session */
  session: GameSession;
  /** Environment-specific metrics */
  environmentMetrics: Record<string, number>;
  /** Evaluation timestamp */
  timestamp: Date;
}

/**
 * Victory condition result
 */
export interface VictoryResult {
  /** Victory condition that was met */
  condition: VictoryCondition;
  /** Calculated points awarded */
  pointsAwarded: number;
  /** Victory message */
  message: string;
  /** Additional context */
  context: Record<string, any>;
}

/**
 * Victory condition management system
 * @example
 * ```typescript
 * const victorySystem = new VictorySystem();
 * const victories = victorySystem.checkVictoryConditions(conditions, hand, session);
 * ```
 */
export class VictorySystem {
  private completedVictories: VictoryResult[] = [];

  /**
   * Check all victory conditions for current state
   * @param conditions - Victory conditions to check
   * @param currentHand - Current game hand
   * @param session - Current game session
   * @returns Array of met victory conditions
   * @example
   * ```typescript
   * const victories = victorySystem.checkVictoryConditions(
   *   environment.victoryConditions, 
   *   currentHand, 
   *   session
   * );
   * ```
   */
  checkVictoryConditions(
    conditions: VictoryCondition[], 
    currentHand: GameHand, 
    session: GameSession
  ): VictoryCondition[] {
    const context: VictoryContext = {
      currentHand,
      session,
      environmentMetrics: this.calculateEnvironmentMetrics(session),
      timestamp: new Date(),
    };

    const metConditions: VictoryCondition[] = [];

    for (const condition of conditions) {
      if (this.evaluateCondition(condition, context)) {
        metConditions.push({ ...condition, isMet: true });
        
        // Create victory result
        const result = this.createVictoryResult(condition, context);
        this.completedVictories.push(result);
      }
    }

    return metConditions;
  }

  /**
   * Create environment-specific victory conditions
   * @param environmentId - Environment identifier
   * @returns Array of victory conditions for the environment
   * @example
   * ```typescript
   * const conditions = victorySystem.createEnvironmentConditions('washing-machine');
   * ```
   */
  createEnvironmentConditions(environmentId: string): VictoryCondition[] {
    switch (environmentId) {
      case 'washing-machine':
        return this.createWashingMachineConditions();
      
      case 'kitchen':
        return this.createKitchenConditions();
      
      default:
        return this.createDefaultConditions();
    }
  }

  /**
   * Get completed victory results
   * @returns Array of completed victories
   * @example
   * ```typescript
   * const victories = victorySystem.getCompletedVictories();
   * ```
   */
  getCompletedVictories(): VictoryResult[] {
    return [...this.completedVictories];
  }

  /**
   * Calculate total points from victories
   * @returns Total victory points
   * @example
   * ```typescript
   * const totalPoints = victorySystem.getTotalVictoryPoints();
   * ```
   */
  getTotalVictoryPoints(): number {
    return this.completedVictories.reduce((total, victory) => 
      total + victory.pointsAwarded, 0
    );
  }

  /**
   * Get victory statistics
   * @returns Victory system statistics
   * @example
   * ```typescript
   * const stats = victorySystem.getStats();
   * ```
   */
  getStats() {
    const totalVictories = this.completedVictories.length;
    const totalPoints = this.getTotalVictoryPoints();
    
    const victoryTypes = new Map<string, number>();
    this.completedVictories.forEach(victory => {
      const type = victory.condition.type;
      victoryTypes.set(type, (victoryTypes.get(type) || 0) + 1);
    });

    return {
      totalVictories,
      totalPoints,
      averagePointsPerVictory: totalVictories > 0 ? totalPoints / totalVictories : 0,
      victoryTypes: Object.fromEntries(victoryTypes),
    };
  }

  /**
   * Reset victory system (for testing)
   * @example
   * ```typescript
   * victorySystem.reset();
   * ```
   */
  reset(): void {
    this.completedVictories = [];
  }

  /**
   * Evaluate a single victory condition
   * @param condition - Victory condition to evaluate
   * @param context - Current game context
   * @returns Whether condition is met
   * @private
   */
  private evaluateCondition(condition: VictoryCondition, context: VictoryContext): boolean {
    switch (condition.type) {
      case 'timer-based':
        return this.evaluateTimerCondition(condition, context);
      
      case 'threshold-based':
        return this.evaluateThresholdCondition(condition, context);
      
      case 'streak-based':
        return this.evaluateStreakCondition(condition, context);
      
      default:
        return false;
    }
  }

  /**
   * Evaluate timer-based victory condition
   * @param condition - Victory condition
   * @param context - Game context
   * @returns Whether condition is met
   * @private
   */
  private evaluateTimerCondition(condition: VictoryCondition, context: VictoryContext): boolean {
    const targetTimeMs = condition.parameters.targetTimeMs as number;
    const currentTime = Date.now() - context.session.startTime.getTime();
    
    const tolerance = condition.parameters.toleranceMs as number || 5000; // 5 second tolerance
    
    return Math.abs(currentTime - targetTimeMs) <= tolerance;
  }

  /**
   * Evaluate threshold-based victory condition
   * @param condition - Victory condition
   * @param context - Game context
   * @returns Whether condition is met
   * @private
   */
  private evaluateThresholdCondition(condition: VictoryCondition, context: VictoryContext): boolean {
    const thresholdType = condition.parameters.thresholdType as string;
    const targetValue = condition.parameters.targetValue as number;
    
    switch (thresholdType) {
      case 'session-score':
        return context.session.totalScore >= targetValue;
      
      case 'hand-value':
        return context.currentHand.playerHand.value >= targetValue;
      
      case 'hands-played':
        return context.session.hands.length >= targetValue;
      
      case 'rescues-used':
        const rescuedHands = context.session.hands.filter(h => h.status === 'rescued').length;
        return rescuedHands >= targetValue;
      
      default:
        return false;
    }
  }

  /**
   * Evaluate streak-based victory condition
   * @param condition - Victory condition
   * @param context - Game context
   * @returns Whether condition is met
   * @private
   */
  private evaluateStreakCondition(condition: VictoryCondition, context: VictoryContext): boolean {
    const streakType = condition.parameters.streakType as string;
    const targetStreak = condition.parameters.targetStreak as number;
    
    switch (streakType) {
      case 'no-bust-streak':
        return this.calculateNoBustStreak(context.session.hands) >= targetStreak;
      
      case 'blackjack-streak':
        return this.calculateBlackjackStreak(context.session.hands) >= targetStreak;
      
      case 'victory-streak':
        return this.calculateVictoryStreak(context.session.hands) >= targetStreak;
      
      default:
        return false;
    }
  }

  /**
   * Create victory result for a met condition
   * @param condition - Victory condition that was met
   * @param context - Game context
   * @returns Victory result
   * @private
   */
  private createVictoryResult(condition: VictoryCondition, context: VictoryContext): VictoryResult {
    let pointsMultiplier = 1;
    let message = `Victory condition "${condition.id}" achieved!`;
    const resultContext: Record<string, any> = {};

    // Calculate bonus multipliers based on context
    if (context.currentHand.playerHand.isBlackjack) {
      pointsMultiplier *= 1.5;
      message += ' Blackjack bonus applied!';
    }

    if (context.currentHand.status === 'rescued') {
      pointsMultiplier *= 1.2;
      message += ' Rescue bonus applied!';
      resultContext.rescueUsed = true;
    }

    const finalPoints = Math.floor(condition.pointsAwarded * pointsMultiplier);

    return {
      condition: { ...condition, isMet: true },
      pointsAwarded: finalPoints,
      message,
      context: resultContext,
    };
  }

  /**
   * Calculate environment-specific metrics
   * @param session - Game session
   * @returns Environment metrics
   * @private
   */
  private calculateEnvironmentMetrics(session: GameSession): Record<string, number> {
    const metrics: Record<string, number> = {};
    
    metrics.totalHands = session.hands.length;
    metrics.completedHands = session.hands.filter(h => h.endTime).length;
    metrics.rescuedHands = session.hands.filter(h => h.status === 'rescued').length;
    metrics.playerBusts = session.hands.filter(h => h.status === 'player-bust').length;
    metrics.dealerBusts = session.hands.filter(h => h.status === 'dealer-bust').length;
    
    metrics.averageHandValue = session.hands.length > 0 
      ? session.hands.reduce((sum, hand) => sum + hand.playerHand.value, 0) / session.hands.length
      : 0;
    
    metrics.playTimeMinutes = (Date.now() - session.startTime.getTime()) / 60000;
    
    return metrics;
  }

  /**
   * Create washing machine environment victory conditions
   * @returns Array of victory conditions
   * @private
   */
  private createWashingMachineConditions(): VictoryCondition[] {
    return [
      {
        id: 'spin-cycle-master',
        type: 'timer-based',
        parameters: {
          targetTimeMs: 120000, // 2 minutes
          toleranceMs: 10000,
        },
        isMet: false,
        pointsAwarded: 100,
      },
      {
        id: 'rinse-repeat-champion',
        type: 'streak-based',
        parameters: {
          streakType: 'no-bust-streak',
          targetStreak: 5,
        },
        isMet: false,
        pointsAwarded: 150,
      },
      {
        id: 'washing-machine-perfectionist',
        type: 'threshold-based',
        parameters: {
          thresholdType: 'rescues-used',
          targetValue: 3,
        },
        isMet: false,
        pointsAwarded: 200,
      },
    ];
  }

  /**
   * Create kitchen environment victory conditions
   * @returns Array of victory conditions
   * @private
   */
  private createKitchenConditions(): VictoryCondition[] {
    return [
      {
        id: 'master-chef',
        type: 'threshold-based',
        parameters: {
          thresholdType: 'session-score',
          targetValue: 500,
        },
        isMet: false,
        pointsAwarded: 250,
      },
      {
        id: 'recipe-perfectionist',
        type: 'streak-based',
        parameters: {
          streakType: 'blackjack-streak',
          targetStreak: 3,
        },
        isMet: false,
        pointsAwarded: 300,
      },
      {
        id: 'ingredient-master',
        type: 'timer-based',
        parameters: {
          targetTimeMs: 180000, // 3 minutes
          toleranceMs: 15000,
        },
        isMet: false,
        pointsAwarded: 175,
      },
    ];
  }

  /**
   * Create default victory conditions
   * @returns Array of default victory conditions
   * @private
   */
  private createDefaultConditions(): VictoryCondition[] {
    return [
      {
        id: 'steady-player',
        type: 'threshold-based',
        parameters: {
          thresholdType: 'hands-played',
          targetValue: 10,
        },
        isMet: false,
        pointsAwarded: 50,
      },
      {
        id: 'lucky-streak',
        type: 'streak-based',
        parameters: {
          streakType: 'victory-streak',
          targetStreak: 3,
        },
        isMet: false,
        pointsAwarded: 100,
      },
    ];
  }

  /**
   * Calculate no-bust streak
   * @param hands - Game hands to analyze
   * @returns Length of current no-bust streak
   * @private
   */
  private calculateNoBustStreak(hands: GameHand[]): number {
    let streak = 0;
    for (let i = hands.length - 1; i >= 0; i--) {
      if (hands[i].status === 'player-bust') {
        break;
      }
      streak++;
    }
    return streak;
  }

  /**
   * Calculate blackjack streak
   * @param hands - Game hands to analyze
   * @returns Length of current blackjack streak
   * @private
   */
  private calculateBlackjackStreak(hands: GameHand[]): number {
    let streak = 0;
    for (let i = hands.length - 1; i >= 0; i--) {
      if (!hands[i].playerHand.isBlackjack) {
        break;
      }
      streak++;
    }
    return streak;
  }

  /**
   * Calculate victory streak (simplified as non-bust hands)
   * @param hands - Game hands to analyze
   * @returns Length of current victory streak
   * @private
   */
  private calculateVictoryStreak(hands: GameHand[]): number {
    let streak = 0;
    for (let i = hands.length - 1; i >= 0; i--) {
      if (hands[i].status === 'player-bust' || hands[i].status === 'active') {
        break;
      }
      streak++;
    }
    return streak;
  }
}
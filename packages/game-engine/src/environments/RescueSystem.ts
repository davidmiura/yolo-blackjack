/**
 * Environmental rescue system for Environmental Blackjack
 * @packageDocumentation
 */

import { 
  RescueMechanic, 
  RescueResult, 
  Hand, 
  Environment,
  ActivationCondition 
} from '@environmental-blackjack/shared';

/**
 * Rescue attempt context
 */
export interface RescueContext {
  /** Current hand state */
  currentHand: Hand;
  /** Environment being played */
  environment: Environment;
  /** Time of rescue attempt */
  timestamp: Date;
  /** Player's gesture or action */
  triggerAction?: string;
}

/**
 * Environmental rescue system managing rescue mechanics
 * @example
 * ```typescript
 * const rescueSystem = new RescueSystem(30000);
 * const result = rescueSystem.attemptRescue('kitchen', playerHand);
 * ```
 */
export class RescueSystem {
  private activeMechanics: Map<string, RescueMechanic> = new Map();
  private cooldownTimers: Map<string, number> = new Map();
  private defaultCooldownMs: number;
  private rescueAttempts: RescueContext[] = [];

  /**
   * Initialize rescue system
   * @param defaultCooldownMs - Default cooldown period for rescue mechanics
   */
  constructor(defaultCooldownMs: number = 30000) {
    this.defaultCooldownMs = defaultCooldownMs;
  }

  /**
   * Attempt automatic rescue based on environment
   * @param environmentId - Current environment identifier
   * @param hand - Hand that needs rescue
   * @returns Rescue result
   * @example
   * ```typescript
   * const result = rescueSystem.attemptRescue('washing-machine', bustHand);
   * ```
   */
  attemptRescue(environmentId: string, hand: Hand): RescueResult {
    const context: RescueContext = {
      currentHand: hand,
      environment: { id: environmentId } as Environment, // Simplified for now
      timestamp: new Date(),
    };

    this.rescueAttempts.push(context);

    // Try available rescue mechanics for this environment
    const availableMechanics = this.getAvailableMechanics(environmentId);
    
    for (const mechanic of availableMechanics) {
      if (this.canActivateMechanic(mechanic, context)) {
        return this.executeMechanic(mechanic, hand);
      }
    }

    // No rescue available
    return {
      mechanicId: 'none',
      success: false,
      newHandState: hand,
      message: 'No rescue mechanics available',
      pointsAwarded: 0,
    };
  }

  /**
   * Trigger specific rescue mechanic
   * @param mechanicId - Mechanic to trigger
   * @param hand - Current hand state
   * @param environment - Current environment
   * @returns Rescue result
   * @throws Error if mechanic not found or unavailable
   * @example
   * ```typescript
   * const result = rescueSystem.triggerMechanic('spin-cycle', hand, environment);
   * ```
   */
  triggerMechanic(mechanicId: string, hand: Hand, environment: Environment): RescueResult {
    const mechanic = this.activeMechanics.get(mechanicId);
    if (!mechanic) {
      throw new Error(`Rescue mechanic ${mechanicId} not found`);
    }

    const context: RescueContext = {
      currentHand: hand,
      environment,
      timestamp: new Date(),
      triggerAction: 'manual',
    };

    if (!this.canActivateMechanic(mechanic, context)) {
      throw new Error(`Rescue mechanic ${mechanicId} cannot be activated`);
    }

    return this.executeMechanic(mechanic, hand);
  }

  /**
   * Register a rescue mechanic for an environment
   * @param environmentId - Environment identifier
   * @param mechanic - Rescue mechanic to register
   * @example
   * ```typescript
   * rescueSystem.registerMechanic('kitchen', {
   *   id: 'ingredient-swap',
   *   name: 'Ingredient Swap',
   *   type: 'gesture-based',
   *   // ... other properties
   * });
   * ```
   */
  registerMechanic(environmentId: string, mechanic: RescueMechanic): void {
    const key = `${environmentId}-${mechanic.id}`;
    this.activeMechanics.set(key, { ...mechanic });
  }

  /**
   * Get available mechanics for an environment
   * @param environmentId - Environment identifier
   * @returns Array of available rescue mechanics
   * @example
   * ```typescript
   * const mechanics = rescueSystem.getAvailableMechanics('washing-machine');
   * ```
   */
  getAvailableMechanics(environmentId: string): RescueMechanic[] {
    const mechanics: RescueMechanic[] = [];
    
    this.activeMechanics.forEach((mechanic, key) => {
      if (key.startsWith(environmentId + '-')) {
        mechanics.push(mechanic);
      }
    });

    return mechanics;
  }

  /**
   * Check if a mechanic can be activated
   * @param mechanic - Rescue mechanic to check
   * @param context - Current rescue context
   * @returns Whether mechanic can be activated
   * @example
   * ```typescript
   * const canActivate = rescueSystem.canActivateMechanic(mechanic, context);
   * ```
   */
  canActivateMechanic(mechanic: RescueMechanic, context: RescueContext): boolean {
    // Check cooldown
    const cooldownKey = mechanic.id;
    const lastUsed = this.cooldownTimers.get(cooldownKey);
    const now = Date.now();
    
    if (lastUsed && (now - lastUsed) < mechanic.cooldownMs) {
      return false;
    }

    // Check usage limits
    if (mechanic.currentUses >= mechanic.maxUses) {
      return false;
    }

    // Check activation conditions
    return mechanic.activationConditions.every(condition => 
      this.checkActivationCondition(condition, context)
    );
  }

  /**
   * Get rescue system statistics
   * @returns Rescue system statistics
   * @example
   * ```typescript
   * const stats = rescueSystem.getStats();
   * ```
   */
  getStats() {
    const totalAttempts = this.rescueAttempts.length;
    const successfulRescues = this.rescueAttempts.filter(attempt => 
      attempt.environment.id !== 'none'
    ).length;

    const mechanicUsage = new Map<string, number>();
    this.activeMechanics.forEach((mechanic, key) => {
      mechanicUsage.set(key, mechanic.currentUses);
    });

    return {
      totalAttempts,
      successfulRescues,
      successRate: totalAttempts > 0 ? successfulRescues / totalAttempts : 0,
      activeMechanicsCount: this.activeMechanics.size,
      mechanicUsage: Object.fromEntries(mechanicUsage),
    };
  }

  /**
   * Reset rescue system state (for testing)
   * @example
   * ```typescript
   * rescueSystem.reset();
   * ```
   */
  reset(): void {
    this.activeMechanics.clear();
    this.cooldownTimers.clear();
    this.rescueAttempts = [];
  }

  /**
   * Initialize default rescue mechanics for environments
   * @example
   * ```typescript
   * rescueSystem.initializeDefaultMechanics();
   * ```
   */
  initializeDefaultMechanics(): void {
    // Washing Machine Environment Mechanics
    this.registerMechanic('washing-machine', {
      id: 'spin-cycle',
      name: 'Spin Cycle Rescue',
      type: 'timer-based',
      activationConditions: [{
        type: 'bust-event',
        parameters: { minValue: 22 },
        isMet: false,
      }],
      cooldownMs: this.defaultCooldownMs,
      maxUses: 3,
      currentUses: 0,
    });

    this.registerMechanic('washing-machine', {
      id: 'rinse-repeat',
      name: 'Rinse and Repeat',
      type: 'gesture-based',
      activationConditions: [{
        type: 'gesture-detected',
        parameters: { gestureType: 'swipe-left' },
        isMet: false,
      }],
      cooldownMs: this.defaultCooldownMs * 1.5,
      maxUses: 2,
      currentUses: 0,
    });

    // Kitchen Environment Mechanics
    this.registerMechanic('kitchen', {
      id: 'ingredient-swap',
      name: 'Ingredient Substitution',
      type: 'threshold-based',
      activationConditions: [{
        type: 'score-threshold',
        parameters: { minScore: 50 },
        isMet: false,
      }],
      cooldownMs: this.defaultCooldownMs,
      maxUses: 3,
      currentUses: 0,
    });

    this.registerMechanic('kitchen', {
      id: 'recipe-remix',
      name: 'Recipe Remix',
      type: 'gesture-based',
      activationConditions: [{
        type: 'gesture-detected',
        parameters: { gestureType: 'double-tap' },
        isMet: false,
      }],
      cooldownMs: this.defaultCooldownMs * 2,
      maxUses: 1,
      currentUses: 0,
    });
  }

  /**
   * Execute a rescue mechanic
   * @param mechanic - Mechanic to execute
   * @param hand - Current hand state
   * @returns Rescue result
   * @private
   */
  private executeMechanic(mechanic: RescueMechanic, hand: Hand): RescueResult {
    // Update usage tracking
    mechanic.currentUses++;
    this.cooldownTimers.set(mechanic.id, Date.now());

    // Execute rescue based on mechanic type
    let newHandState: Hand;
    let pointsAwarded: number;
    let message: string;

    switch (mechanic.type) {
      case 'timer-based':
        ({ newHandState, pointsAwarded, message } = this.executeTimerRescue(hand, mechanic));
        break;
      
      case 'gesture-based':
        ({ newHandState, pointsAwarded, message } = this.executeGestureRescue(hand, mechanic));
        break;
      
      case 'threshold-based':
        ({ newHandState, pointsAwarded, message } = this.executeThresholdRescue(hand, mechanic));
        break;
      
      default:
        newHandState = hand;
        pointsAwarded = 0;
        message = 'Unknown rescue type';
    }

    return {
      mechanicId: mechanic.id,
      success: !newHandState.isBusted,
      newHandState,
      message,
      pointsAwarded,
    };
  }

  /**
   * Execute timer-based rescue
   * @param hand - Current hand
   * @param mechanic - Rescue mechanic
   * @returns Rescue execution result
   * @private
   */
  private executeTimerRescue(hand: Hand, mechanic: RescueMechanic) {
    // Timer-based rescues reduce hand value to safe threshold
    const targetValue = Math.min(hand.value - 2, 20);
    
    const newHandState: Hand = {
      ...hand,
      value: targetValue,
      isBusted: false,
    };

    return {
      newHandState,
      pointsAwarded: 10,
      message: `${mechanic.name} activated! Hand value reduced to ${targetValue}.`,
    };
  }

  /**
   * Execute gesture-based rescue
   * @param hand - Current hand
   * @param mechanic - Rescue mechanic
   * @returns Rescue execution result
   * @private
   */
  private executeGestureRescue(hand: Hand, mechanic: RescueMechanic) {
    // Gesture-based rescues remove the last card
    if (hand.cards.length > 1) {
      const newCards = hand.cards.slice(0, -1);
      const newValue = newCards.reduce((sum, card) => sum + card.blackjackValue, 0);
      
      const newHandState: Hand = {
        cards: newCards,
        value: newValue,
        isBusted: newValue > 21,
        isBlackjack: newCards.length === 2 && newValue === 21,
      };

      return {
        newHandState,
        pointsAwarded: 15,
        message: `${mechanic.name} activated! Last card removed.`,
      };
    }

    return {
      newHandState: hand,
      pointsAwarded: 0,
      message: `${mechanic.name} failed - cannot remove cards.`,
    };
  }

  /**
   * Execute threshold-based rescue
   * @param hand - Current hand
   * @param mechanic - Rescue mechanic
   * @returns Rescue execution result
   * @private
   */
  private executeThresholdRescue(hand: Hand, mechanic: RescueMechanic) {
    // Threshold-based rescues convert to soft hand if possible
    const hasAces = hand.cards.some(card => card.rank === 'A');
    
    if (hasAces && hand.value > 21) {
      const newValue = hand.value - 10; // Convert an Ace from 11 to 1
      
      const newHandState: Hand = {
        ...hand,
        value: newValue,
        isBusted: newValue > 21,
      };

      return {
        newHandState,
        pointsAwarded: 5,
        message: `${mechanic.name} activated! Ace converted to soft value.`,
      };
    }

    return {
      newHandState: hand,
      pointsAwarded: 0,
      message: `${mechanic.name} failed - no convertible Aces.`,
    };
  }

  /**
   * Check if an activation condition is met
   * @param condition - Condition to check
   * @param context - Current context
   * @returns Whether condition is met
   * @private
   */
  private checkActivationCondition(condition: ActivationCondition, context: RescueContext): boolean {
    switch (condition.type) {
      case 'bust-event':
        return context.currentHand.isBusted && 
               context.currentHand.value >= (condition.parameters.minValue || 22);
      
      case 'score-threshold':
        // Would check session score, simplified for now
        return true;
      
      case 'time-threshold':
        // Would check time-based conditions, simplified for now
        return true;
      
      case 'gesture-detected':
        return context.triggerAction === 'manual'; // Simplified gesture detection
      
      default:
        return false;
    }
  }
}
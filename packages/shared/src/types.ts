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
  /** Unique card identifier */
  id: string;
  /** Card suit */
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades';
  /** Card rank */
  rank: 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';
  /** Blackjack value for scoring */
  blackjackValue: number;
  /** Environment theme data */
  environmentTheme?: EnvironmentThemeData;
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

export interface GameHand {
  /** Unique hand identifier */
  id: string;
  /** Player hand */
  playerHand: Hand;
  /** Dealer hand */
  dealerHand: Hand;
  /** Hand status */
  status: 'active' | 'player-bust' | 'dealer-bust' | 'complete' | 'rescued';
  /** Hand start time */
  startTime: Date;
  /** Hand end time */
  endTime?: Date;
  /** Rescue mechanism used */
  rescueMechanic?: RescueResult;
}

export interface Player {
  /** Unique player identifier */
  id: string;
  /** Current hand */
  currentHand: Card[];
  /** Current score */
  score: number;
  /** Environment progress */
  environmentProgress: EnvironmentProgress;
  /** Session start time */
  sessionStartTime: Date;
  /** Whether player is active */
  isActive: boolean;
}

export interface GameSession {
  /** Unique session identifier */
  id: string;
  /** Player identifier */
  playerId: string;
  /** Current environment */
  currentEnvironment: string;
  /** Session start time */
  startTime: Date;
  /** Game hands played */
  hands: GameHand[];
  /** Total session score */
  totalScore: number;
  /** Whether session is complete */
  isComplete: boolean;
  /** Current deck state */
  deckState: DeckState;
}

export interface DeckState {
  /** Remaining cards in deck */
  cards: Card[];
  /** Cards already dealt */
  discardPile: Card[];
  /** Whether deck needs shuffle */
  needsShuffle: boolean;
  /** Shuffle count for session */
  shuffleCount: number;
}

export interface Environment {
  /** Unique environment identifier */
  id: string;
  /** Display name */
  name: string;
  /** Environment type */
  type: EnvironmentType;
  /** Environment mechanics */
  mechanics: EnvironmentMechanics;
  /** Victory conditions */
  victoryConditions: VictoryCondition[];
  /** Theme configuration */
  theme: ThemeConfig;
}

export interface EnvironmentProgress {
  /** Current environment being played */
  environmentId: string;
  /** Progress metrics specific to environment */
  metrics: Record<string, number>;
  /** Time spent in environment */
  timeSpent: number;
  /** Rescue mechanics available */
  rescueMechanicsAvailable: number;
  /** Rescue mechanics used */
  rescueMechanicsUsed: number;
}

export interface EnvironmentMechanics {
  /** Rescue mechanics available */
  rescueMechanics: RescueMechanic[];
  /** Special victory conditions */
  specialVictoryConditions: VictoryCondition[];
  /** Environmental effects */
  effects: EnvironmentEffect[];
}

export interface RescueMechanic {
  /** Unique rescue mechanic identifier */
  id: string;
  /** Display name */
  name: string;
  /** Rescue mechanic type */
  type: 'timer-based' | 'gesture-based' | 'threshold-based';
  /** Activation conditions */
  activationConditions: ActivationCondition[];
  /** Cooldown period in milliseconds */
  cooldownMs: number;
  /** Maximum uses per session */
  maxUses: number;
  /** Current uses count */
  currentUses: number;
}

export interface ActivationCondition {
  /** Condition type */
  type: 'bust-event' | 'score-threshold' | 'time-threshold' | 'gesture-detected';
  /** Condition parameters */
  parameters: Record<string, any>;
  /** Whether condition is currently met */
  isMet: boolean;
}

export interface RescueResult {
  /** Rescue mechanic that was triggered */
  mechanicId: string;
  /** Whether rescue was successful */
  success: boolean;
  /** New hand state after rescue */
  newHandState: Hand;
  /** Message to display to player */
  message: string;
  /** Points awarded for rescue */
  pointsAwarded: number;
}

export interface VictoryCondition {
  /** Unique victory condition identifier */
  id: string;
  /** Victory condition type */
  type: 'timer-based' | 'threshold-based' | 'streak-based';
  /** Condition parameters */
  parameters: Record<string, any>;
  /** Whether condition is currently met */
  isMet: boolean;
  /** Points awarded when condition is met */
  pointsAwarded: number;
}

export interface EnvironmentEffect {
  /** Effect identifier */
  id: string;
  /** Effect type */
  type: 'visual' | 'audio' | 'gameplay';
  /** Effect parameters */
  parameters: Record<string, any>;
  /** Whether effect is currently active */
  isActive: boolean;
}

export interface ThemeConfig {
  /** Primary color scheme */
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
  };
  /** Audio configuration */
  audioConfig: {
    ambientUrl: string;
    effectUrls: Record<string, string>;
    volume: number;
  };
  /** Visual assets */
  visualAssets: {
    backgroundUrl: string;
    cardBackUrl: string;
    particleEffects: Record<string, string>;
  };
}

export interface EnvironmentThemeData {
  /** Background pattern for card */
  backgroundPattern?: string;
  /** Color overlay */
  colorOverlay?: string;
  /** Special effects */
  effects?: string[];
}

export type EnvironmentType = 'washing-machine' | 'kitchen' | 'default';

export interface GameEngineConfig {
  /** Maximum cards before auto-shuffle */
  maxCardsBeforeShuffle: number;
  /** Enable modified blackjack rules */
  enableModifiedRules: boolean;
  /** Default rescue mechanic cooldown */
  defaultRescueCooldownMs: number;
  /** Performance optimization settings */
  performance: {
    gestureRecognitionThresholdMs: number;
    maxConcurrentAnimations: number;
  };
}

// Gesture System Types

export interface GestureEvent {
  /** Unique gesture event identifier */
  id: string;
  /** Type of gesture detected */
  type: GestureType;
  /** Gesture data payload */
  data: GestureData;
  /** Timestamp when gesture occurred */
  timestamp: Date;
  /** Target element that triggered gesture */
  target?: string;
  /** Device type that generated gesture */
  deviceType: DeviceType;
}

export interface GestureData {
  /** Starting position coordinates */
  startPosition: Position;
  /** Ending position coordinates */
  endPosition: Position;
  /** Gesture velocity in pixels/ms */
  velocity: number;
  /** Gesture direction in degrees */
  direction: number;
  /** Gesture distance in pixels */
  distance: number;
  /** Time duration of gesture in ms */
  duration: number;
}

export interface Position {
  /** X coordinate */
  x: number;
  /** Y coordinate */
  y: number;
}

export interface SwipeGesture {
  /** Direction of swipe */
  direction: SwipeDirection;
  /** Gesture data */
  data: GestureData;
  /** Whether gesture meets threshold requirements */
  isValid: boolean;
}

export interface GestureConfig {
  /** Minimum swipe distance threshold */
  minSwipeDistance: number;
  /** Maximum gesture recognition time */
  maxGestureTime: number;
  /** Minimum swipe velocity */
  minSwipeVelocity: number;
  /** Device-specific calibration */
  deviceCalibration: Record<DeviceType, DeviceCalibration>;
}

export interface DeviceCalibration {
  /** Sensitivity multiplier for device */
  sensitivityMultiplier: number;
  /** Distance threshold adjustment */
  distanceThreshold: number;
  /** Velocity threshold adjustment */
  velocityThreshold: number;
}

export interface GestureCallbacks {
  /** Callback for swipe down (draw card) */
  onSwipeDown?: (gesture: SwipeGesture) => void;
  /** Callback for swipe up (discard card) */
  onSwipeUp?: (gesture: SwipeGesture) => void;
  /** Callback for gesture start */
  onGestureStart?: (position: Position) => void;
  /** Callback for gesture move */
  onGestureMove?: (position: Position) => void;
  /** Callback for gesture end */
  onGestureEnd?: (gesture: SwipeGesture) => void;
}

export interface TouchHandlerConfig {
  /** Enable keyboard controls */
  enableKeyboard: boolean;
  /** Enable mouse controls */
  enableMouse: boolean;
  /** ARIA labels for accessibility */
  ariaLabels: Record<string, string>;
  /** Control preference settings */
  preferences: ControlPreferences;
}

export interface ControlPreferences {
  /** Primary input method */
  primaryInput: 'touch' | 'mouse' | 'trackpad' | 'keyboard';
  /** Gesture sensitivity level */
  gestureSensitivity: 'low' | 'medium' | 'high';
  /** Enable haptic feedback */
  enableHaptics: boolean;
  /** Enable sound feedback */
  enableSoundFeedback: boolean;
}

export type GestureType = 'swipe-up' | 'swipe-down' | 'swipe-left' | 'swipe-right' | 'tap' | 'long-press';

export type SwipeDirection = 'up' | 'down' | 'left' | 'right';

export type DeviceType = 'touch' | 'mouse' | 'trackpad' | 'keyboard';
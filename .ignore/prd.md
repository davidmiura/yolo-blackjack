# Environmental Blackjack Product Requirements Document (PRD)

## Goals and Background Context

### Goals
- Create a revolutionary, family-friendly card game that transforms traditional blackjack into an immersive, environment-driven experience
- Eliminate the stress and gambling associations of traditional blackjack while maintaining strategic depth
- Achieve 10,000 monthly active users within 6 months with 40% week-1 retention
- Deliver continuous gameplay where players master unique environments through innovative swipe-based card management
- Establish foundation for a comprehensive ecosystem of 15+ unique environments post-MVP
- Provide stress-free gaming experiences that combine strategy with creativity for ages 8-45

### Background Context

The casual gaming market lacks accessible, family-friendly card games that combine strategy with creativity and continuous engagement. Traditional digital blackjack games suffer from gambling associations and harsh "bust = game over" mechanics that create stress rather than fun, making them inappropriate for all-ages audiences and alienating casual players who seek mental stimulation without pressure.

Environmental Blackjack addresses this gap by reimagining blackjack as a continuous, environment-driven adventure where environmental mechanics can rescue players from "bust" situations. This creates a stress-free experience that maintains engagement through unique settings like washing machines and kitchen environments, each with distinct mechanics, victory conditions, and animated rewards. The timing is optimal given the rise of casual mobile gaming and increased demand for family-friendly content.

### Change Log
| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-09-08 | v1.0 | Initial PRD creation from Project Brief | John (PM) |

## Requirements

### Functional

**FR1:** The system shall provide a modified blackjack game engine that allows continuous gameplay beyond traditional "bust" scenarios through environmental rescue mechanics.

**FR2:** The system shall implement swipe-based gesture controls where users swipe down to draw cards and swipe up on specific cards to discard them with <100ms response time.

**FR3:** The washing machine environment shall provide card re-sequencing mechanics, spin cycle timer functionality, and soap bubble visual animations.

**FR4:** The kitchen environment shall implement ingredient collection mechanics and "heaping servings" functionality that provides extra cards to players.

**FR5:** The system shall implement timer-based victory mechanics where players race against environment completion cycles rather than traditional blackjack wins.

**FR6:** The system shall provide animated, non-monetary reward celebrations specific to each environment when players achieve victory conditions.

**FR7:** The system shall display dual-purpose cards that serve both traditional blackjack numerical values and environment-specific thematic functions (ingredients, cleaning items, etc.).

**FR8:** The system shall implement responsive web design that functions across desktop, tablet, and mobile browsers without native app requirements.

**FR9:** The system shall provide environment-appropriate background sounds and audio effects using Web Audio API integration.

**FR10:** The system shall maintain game state in browser localStorage for MVP session persistence without requiring user accounts.

### Non Functional

**NFR1:** The system shall maintain 60fps animation performance across all environmental effects and card interactions.

**NFR2:** The system shall achieve initial page load times of less than 3 seconds on standard broadband connections.

**NFR3:** The system shall support modern browsers including Chrome 90+, Safari 14+, Firefox 88+, and Edge 90+ with touch/gesture capabilities.

**NFR4:** The system shall comply with COPPA requirements for users under 13, collecting no personal data during MVP phase.

**NFR5:** The system shall implement accessibility features supporting users with motor impairments through alternative input methods beyond gesture controls.

**NFR6:** The system shall maintain responsive performance on devices with minimum 2GB RAM and modern mobile processors from the last 3 years.

**NFR7:** The system shall provide graceful degradation of visual effects on lower-performance devices while maintaining core gameplay functionality.

## User Interface Design Goals

### Overall UX Vision
Environmental Blackjack creates an immersive, whimsical experience where traditional card game interfaces dissolve into living, breathing environments. The UI becomes part of the environment itself—cards don't just sit on green felt, they swirl in washing machine bubbles or transform into ingredients on kitchen counters. The interface prioritizes intuitive gesture-based interactions that feel natural and playful, eliminating complex menus and buttons in favor of direct manipulation that delights users of all ages.

### Key Interaction Paradigms
- **Environment-First Navigation:** Users navigate by interacting directly with environmental elements rather than traditional UI chrome
- **Gesture-Based Card Management:** Swipe down to draw, swipe up to discard, with visual feedback showing card trajectories and environmental integration
- **Contextual Information Display:** Game state, scores, and timers integrated organically into environmental elements (washing machine timer, kitchen recipe progress)
- **Progressive Disclosure:** Complex mechanics revealed through environmental interaction rather than upfront tutorial dumps
- **Haptic-Like Visual Feedback:** Rich animations that simulate physical interaction with cards and environmental elements

### Core Screens and Views
- **Environment Selection Hub:** Central lobby where users choose their environment experience
- **Washing Machine Play Area:** Cards swirl and re-sequence within the drum visualization with timer and bubble effects
- **Kitchen Play Area:** Cards serve as ingredients on countertops with recipe completion progress and "heaping serving" mechanics
- **Victory Celebration Screen:** Environment-specific animated rewards and achievement recognition
- **Pause/Settings Overlay:** Minimal, non-intrusive controls for audio, accessibility options, and game restart

### Accessibility: WCAG AA
- Alternative input methods for users unable to perform gesture controls (keyboard/mouse equivalents)
- High contrast mode for visual accessibility
- Screen reader compatibility with card values and game state announcements
- Reduced motion options for users sensitive to animations
- Scalable text and UI elements for various vision needs

### Branding
Clean, playful visual design inspired by modern casual gaming with a family-friendly aesthetic. Environments should feel inviting and slightly whimsical without being childish—appealing to both 8-year-olds and 45-year-old parents. Color palettes adapt to each environment (cool blues/whites for washing machine, warm yellows/browns for kitchen) while maintaining consistent card design and interaction patterns. Visual effects should feel polished but not overwhelming, supporting the "stress-free gaming" goal.

### Target Device and Platforms: Web Responsive
Optimized for touch-first interaction on mobile devices while maintaining full functionality on desktop with mouse/trackpad gestures. Progressive enhancement ensures core gameplay works across device capabilities, with advanced visual effects scaling based on device performance. Interface adapts fluidly from phone portrait (320px) to desktop landscape (1920px+) without losing environmental immersion or gesture control precision.

## Technical Assumptions

### Repository Structure: Monorepo
Single repository containing all game environments, shared components, and utilities with clear separation between environments, game engine, and UI components as specified in the Project Brief.

### Service Architecture
**Serverless Functions within Next.js:** Leveraging Next.js API routes for backend logic, static site generation for performance, and serverless functions for any server-side processing. This aligns with the solo developer constraint and Vercel deployment target.

### Testing Requirements
**Unit + Integration Testing:** Essential for game logic validation, environment mechanics testing, and gesture interaction reliability. Given the innovative mechanics, comprehensive testing prevents regression as new environments are added post-MVP.

### Additional Technical Assumptions and Requests
- **Frontend Framework:** Next.js 13+ with TypeScript for robust development, SEO optimization, and maintainable codebase
- **Styling:** Tailwind CSS for rapid UI development and consistent responsive design across environments
- **Animation Library:** Framer Motion for smooth 60fps animations and gesture handling
- **State Management:** Zustand for lightweight, performant game state management
- **Database:** PostgreSQL via Vercel Postgres for post-MVP user data, localStorage for MVP session persistence
- **Audio:** Web Audio API integration for environmental sounds and effects
- **Hosting:** Vercel for seamless Next.js deployment, global CDN, and serverless function support
- **Performance Monitoring:** Vercel Analytics for load time tracking and user behavior insights
- **Gesture Library:** React Spring or custom implementation for swipe detection and visual feedback
- **Canvas Rendering:** HTML5 Canvas or SVG for complex environmental animations and card effects

## Epic List

**Epic 1: Foundation & Core Game Engine** - Establish Next.js project infrastructure, implement modified blackjack logic with continuous gameplay mechanics, and create the gesture-based card interaction system.

**Epic 2: Washing Machine Environment** - Build the first complete environment with card re-sequencing mechanics, spin cycle timer functionality, soap bubble animations, and victory conditions.

**Epic 3: Kitchen Environment & Dual-Environment System** - Create the kitchen environment with ingredient collection mechanics, implement environment switching capabilities, and establish the framework for adding future environments.

**Epic 4: Polish & Launch Preparation** - Implement responsive design optimization, audio system integration, performance optimization, and final testing across devices and browsers.

## Epic 1: Foundation & Core Game Engine
**Goal:** Establish the technical foundation and core game mechanics that enable continuous blackjack gameplay with environmental rescue mechanics, providing the engine that all future environments will build upon.

### Story 1.1: Project Setup and Infrastructure
As a developer, I want a properly configured Next.js project with TypeScript, Tailwind CSS, and essential dependencies, so that I have a solid foundation for building the Environmental Blackjack game.

**Acceptance Criteria:**
1. Next.js 13+ project initialized with TypeScript configuration
2. Tailwind CSS integrated with responsive design utilities
3. Essential dependencies installed (Framer Motion, Zustand, testing frameworks)
4. Basic project structure established (/components, /environments, /engine, /utils)
5. Vercel deployment configuration completed
6. Basic health check route functional at /api/health

### Story 1.2: Core Blackjack Engine
As a player, I want the game to use modified blackjack rules that prevent traditional "game over" scenarios, so that I can enjoy continuous gameplay without the stress of sudden elimination.

**Acceptance Criteria:**
1. Card deck management system with shuffle, draw, and reset capabilities
2. Modified blackjack scoring that tracks "bust" events without ending game
3. Game state management tracking player hand, dealer hand, and current total
4. Environmental rescue flag system for environments to override bust conditions
5. Victory condition framework supporting timer-based and threshold-based wins
6. Game loop supporting continuous play across multiple hands

### Story 1.3: Gesture-Based Card Interaction System
As a player, I want to control cards through intuitive swipe gestures, so that I can manage my hand naturally and focus on environmental strategy rather than complex controls.

**Acceptance Criteria:**
1. Swipe down gesture detection for drawing new cards
2. Swipe up gesture detection on specific cards for discard functionality
3. Visual feedback showing card movement trajectories during gestures
4. <100ms response time between gesture detection and card action
5. Fallback keyboard/mouse controls for accessibility
6. Gesture recognition working across touch and non-touch devices

## Epic 2: Washing Machine Environment
**Goal:** Create the first complete environmental experience that demonstrates how environmental mechanics can rescue players from bust scenarios while providing engaging, thematic gameplay that differentiates from traditional blackjack.

### Story 2.1: Washing Machine Visual Environment
As a player, I want to see my cards displayed within a washing machine drum interface, so that I feel immersed in the environmental theme rather than playing traditional card game.

**Acceptance Criteria:**
1. Circular washing machine drum visualization containing player cards
2. Soap bubble animations floating throughout the interface
3. Cards display with both blackjack values and washing-themed icons
4. Washing machine control panel UI showing timer and cycle progress
5. Responsive design scaling from mobile to desktop
6. 60fps animation performance maintained during all visual effects

### Story 2.2: Card Re-sequencing Mechanics
As a player, I want the washing machine to occasionally re-arrange my cards during the spin cycle, so that I experience environmental rescue mechanics when facing potential bust scenarios.

**Acceptance Criteria:**
1. Periodic card re-sequencing triggered during spin cycle phases
2. Visual animation showing cards tumbling and reorganizing
3. Re-sequencing logic that can improve player position when approaching bust
4. Player notification system explaining when environmental rescue occurs
5. Balanced re-sequencing frequency preventing exploitation
6. Card order changes reflect in both visual display and game logic

### Story 2.3: Spin Cycle Timer Victory Conditions
As a player, I want to race against the washing machine's completion timer to achieve victory, so that I experience unique win conditions beyond traditional blackjack scoring.

**Acceptance Criteria:**
1. Visual countdown timer integrated into washing machine control panel
2. Victory achieved by reaching target card threshold before timer expires
3. Environmental celebration animations when player beats the timer
4. Failure condition when timer expires, triggering new cycle start
5. Timer duration balanced for engaging but achievable gameplay
6. Audio feedback for timer warnings and victory/restart events

## Epic 3: Kitchen Environment & Dual-Environment System
**Goal:** Implement the second environment with distinct mechanics while building the framework for environment switching and future expansion, proving the scalability of the environmental concept.

### Story 3.1: Kitchen Environment Setup
As a player, I want to play blackjack in a kitchen setting where cards represent ingredients, so that I experience variety and can compare different environmental approaches to the same core game.

**Acceptance Criteria:**
1. Kitchen counter and cooking area visual interface
2. Cards display as ingredient items with dual blackjack/cooking values
3. Recipe progress tracking system showing cooking completion
4. Kitchen-themed UI elements (measuring cups, recipe cards, cooking timer)
5. Warm color palette distinct from washing machine's cool tones
6. Environmental audio appropriate to kitchen setting

### Story 3.2: Ingredient Collection and Heaping Servings
As a player, I want to collect ingredient cards to complete recipes and receive "heaping servings" of extra cards, so that I experience the kitchen environment's unique rescue mechanics.

**Acceptance Criteria:**
1. Recipe completion system requiring specific ingredient combinations
2. "Heaping servings" mechanic providing extra cards when recipes completed
3. Visual feedback showing ingredient collection progress
4. Recipe card display showing required vs. collected ingredients
5. Bonus card distribution maintaining game balance
6. Recipe variety supporting multiple completion strategies

### Story 3.3: Environment Selection and Switching
As a player, I want to choose between washing machine and kitchen environments at game start, so that I can experience variety and replay value through different environmental approaches.

**Acceptance Criteria:**
1. Environment selection screen with visual previews
2. Smooth transitions between environment interfaces
3. Game state preservation when switching environments (if supported)
4. Environment-specific tutorial hints and onboarding
5. Framework supporting addition of future environments without major refactoring
6. User preference storage for default environment selection

## Epic 4: Polish & Launch Preparation
**Goal:** Optimize performance, implement responsive design across all device types, integrate audio systems, and ensure production readiness with comprehensive testing and deployment preparation.

### Story 4.1: Responsive Design Optimization
As a player, I want the game to work flawlessly on my phone, tablet, and desktop, so that I can enjoy Environmental Blackjack regardless of my device choice.

**Acceptance Criteria:**
1. Mobile-first responsive design working from 320px to 1920px+ widths
2. Touch gesture optimization for mobile devices
3. Desktop mouse/trackpad gesture adaptation
4. Tablet-specific layout optimizations
5. Cross-browser compatibility (Chrome, Safari, Firefox, Edge)
6. Performance scaling based on device capabilities

### Story 4.2: Audio System Integration
As a player, I want appropriate environmental sounds and audio feedback, so that the immersive experience includes audio elements that enhance each environment's theme.

**Acceptance Criteria:**
1. Environmental background sounds (washing machine hum, kitchen ambiance)
2. Card interaction sound effects (draw, discard, shuffle)
3. Victory/celebration audio unique to each environment
4. Audio on/off toggle controls
5. Web Audio API implementation for optimal performance
6. Audio accessibility considerations for hearing-impaired users

### Story 4.3: Performance Optimization and Launch Testing
As a player, I want fast loading times and smooth performance, so that I can start playing immediately without technical frustrations affecting my gaming experience.

**Acceptance Criteria:**
1. <3 second initial page load time on standard broadband
2. 60fps animation performance maintained across target devices
3. Memory usage optimization preventing performance degradation during extended play
4. Error handling and graceful degradation for unsupported browsers
5. Cross-device testing completion for all target platforms
6. Production deployment to Vercel with monitoring and analytics integration

## Checklist Results Report

### PRD & EPIC VALIDATION SUMMARY

**Executive Summary:**
- **Overall PRD Completeness:** 95%
- **MVP Scope Appropriateness:** Just Right
- **Readiness for Architecture Phase:** Ready  
- **Most Critical Gaps:** Minor technical constraint clarifications needed

### Category Analysis Table

| Category                         | Status  | Critical Issues |
| -------------------------------- | ------- | --------------- |
| 1. Problem Definition & Context  | PASS    | None |
| 2. MVP Scope Definition          | PASS    | None |
| 3. User Experience Requirements  | PASS    | None |
| 4. Functional Requirements       | PASS    | None |
| 5. Non-Functional Requirements   | PARTIAL | Performance metrics could be more specific |
| 6. Epic & Story Structure        | PASS    | None |
| 7. Technical Guidance            | PASS    | None |
| 8. Cross-Functional Requirements | PARTIAL | Data requirements minimal for MVP scope |
| 9. Clarity & Communication       | PASS    | None |

### Top Issues by Priority

**HIGH:**
- Performance requirements could specify target devices more precisely
- Audio system integration complexity may need architectural pre-planning

**MEDIUM:**
- localStorage strategy for game state could be more detailed
- Gesture library selection criteria could be more specific

**LOW:**
- Post-MVP environment framework could use more technical detail

### MVP Scope Assessment
**Appropriate Scope:** The 2-environment MVP (washing machine, kitchen) provides sufficient complexity to validate core mechanics while remaining achievable within 3-4 month timeline. Epic structure ensures incremental value delivery.

**Timeline Realism:** 4 epics with 3-4 stories each aligns well with solo development constraints and 3-4 month target.

### Technical Readiness
**Clear Constraints:** Next.js/TypeScript/Vercel stack well-defined with rationale. Performance targets (60fps, <3s load) provide clear benchmarks.

**Identified Risks:** Gesture recognition complexity and cross-browser animation performance flagged appropriately.

### Final Decision: **READY FOR ARCHITECT**

The PRD and epics are comprehensive, properly structured, and ready for architectural design. The requirements provide clear guidance while allowing architectural flexibility.

## Next Steps

### UX Expert Prompt
"Please review the attached Environmental Blackjack PRD and create detailed UX/UI specifications for the washing machine and kitchen environments. Focus on gesture-based interactions, environmental animations, and responsive design patterns that support the 'stress-free gaming' goal while maintaining strategic depth. Prioritize accessibility and cross-device compatibility."

### Architect Prompt
"Please review the attached Environmental Blackjack PRD and create the technical architecture for this Next.js-based card game. Focus on: 1) Scalable environment framework for easy addition of new environments post-MVP, 2) Performant gesture recognition and animation systems, 3) Game state management supporting continuous gameplay mechanics, 4) Audio integration architecture. Target deployment is Vercel with 60fps performance requirements."
# Coding Standards

## Critical Fullstack Rules

- **Type Sharing:** Always define shared types in `packages/shared/src/types` and import from there - never duplicate interface definitions between frontend and backend
- **API Calls:** Never make direct fetch calls - use the tRPC client through the service layer for type safety and error handling
- **Environment Variables:** Access only through config objects in `lib/config.ts`, never `process.env` directly in components or business logic
- **Error Handling:** All API routes must use the standard error handler middleware for consistent error responses and logging
- **State Updates:** Never mutate Zustand state directly - use the actions object to ensure proper subscriptions and debugging
- **Environment Loading:** Environment components must be lazy-loaded with React.Suspense to prevent bundle bloat as more environments are added
- **Audio Management:** All audio calls go through the AudioManager singleton - never create Web Audio contexts directly in components
- **Documentation:** All public functions, classes, interfaces, and types must include JSDoc comments with @param, @returns, @throws, and @example tags as appropriate

## Naming Conventions
| Element | Frontend | Backend | Example |
|---------|----------|---------|---------|
| Components | PascalCase | - | `GameBoard.tsx`, `WashingMachineTimer.tsx` |
| Hooks | camelCase with 'use' | - | `useGameEngine.ts`, `useEnvironmentAudio.ts` |
| API Routes | - | kebab-case | `/api/game/start`, `/api/environments/washing-machine` |
| Database Tables | - | snake_case | `game_sessions`, `environment_configs` |
| tRPC Procedures | camelCase | camelCase | `game.startGame`, `environments.getById` |
| Store Actions | camelCase | - | `startGame`, `processGesture`, `switchEnvironment` |

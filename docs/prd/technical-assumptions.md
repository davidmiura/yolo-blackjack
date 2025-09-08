# Technical Assumptions

## Repository Structure: Monorepo
Single repository containing all game environments, shared components, and utilities with clear separation between environments, game engine, and UI components as specified in the Project Brief.

## Service Architecture
**Serverless Functions within Next.js:** Leveraging Next.js API routes for backend logic, static site generation for performance, and serverless functions for any server-side processing. This aligns with the solo developer constraint and Vercel deployment target.

## Testing Requirements
**Unit + Integration Testing:** Essential for game logic validation, environment mechanics testing, and gesture interaction reliability. Given the innovative mechanics, comprehensive testing prevents regression as new environments are added post-MVP.

## Additional Technical Assumptions and Requests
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

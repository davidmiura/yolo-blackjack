# High Level Architecture

## Technical Summary

Environmental Blackjack employs a modern Jamstack architecture with Next.js App Router providing both static site generation and serverless API routes. The frontend utilizes React with TypeScript for type-safe component development, while the backend leverages tRPC for type-safe API communication. The game engine runs entirely client-side for optimal performance, with serverless functions handling session persistence and future user management. Deployment on Vercel ensures global edge distribution and seamless CI/CD integration, perfectly aligned with the solo developer constraint while supporting the goal of 10,000 MAU.

## Platform and Infrastructure Choice

**Platform:** Vercel + Vercel Postgres
**Key Services:** Next.js hosting, Serverless Functions, Vercel Postgres, Edge CDN, Analytics
**Deployment Host and Regions:** Global Edge Network with primary regions in US-East, US-West, EU-West

**Rationale:** Vercel provides optimal Next.js performance with zero-config deployment, built-in analytics for tracking the 10,000 MAU goal, and seamless scaling from MVP to full ecosystem. The serverless approach aligns with the solo developer constraint while supporting future growth.

## Repository Structure

**Structure:** Monorepo with workspace organization
**Monorepo Tool:** npm workspaces (built into Next.js 14+)
**Package Organization:** Feature-based packages with shared utilities

```
environmental-blackjack/
├── apps/
│   └── web/                    # Next.js application
├── packages/
│   ├── game-engine/           # Core game logic
│   ├── ui/                    # Shared UI components
│   ├── environments/          # Environment-specific logic
│   └── shared/               # Shared types and utilities
```

## High Level Architecture Diagram

```mermaid
graph TB
    User[👤 Player] --> Web[🌐 Next.js Web App]
    Web --> Engine[🎮 Game Engine]
    Web --> API[📡 tRPC API Routes]
    
    Engine --> Washing[🧺 Washing Machine Env]
    Engine --> Kitchen[🍳 Kitchen Environment]
    Engine --> Future[➕ Future Environments]
    
    API --> Storage[💾 Local Storage MVP]
    API --> Database[(🗃️ Vercel Postgres Future)]
    API --> Analytics[📊 Vercel Analytics]
    
    Web --> CDN[🌍 Vercel Edge CDN]
    CDN --> Mobile[📱 Mobile Browser]
    CDN --> Desktop[💻 Desktop Browser]
    CDN --> Tablet[📲 Tablet Browser]
    
    Engine --> Audio[🔊 Web Audio API]
    Engine --> Gestures[👆 Gesture Recognition]
    
    subgraph "Vercel Platform"
        Web
        API
        CDN
        Analytics
    end
```

## Architectural Patterns

- **Jamstack Architecture:** Static site generation with serverless APIs - _Rationale:_ Optimal performance and global distribution for the 60fps requirement while supporting continuous gameplay
- **Component-Based UI:** Reusable React components with TypeScript - _Rationale:_ Maintainability across 15+ planned environments with consistent UX patterns
- **Environment Plugin Pattern:** Modular environment system with standardized interfaces - _Rationale:_ Enables rapid addition of new environments post-MVP without core system changes
- **Client-Side Game Engine:** Browser-based game logic with server sync - _Rationale:_ <100ms gesture response time requirement demands local processing
- **Progressive Enhancement:** Core gameplay works without JS, enhanced with interactions - _Rationale:_ Accessibility compliance and performance on lower-end devices

# Tech Stack

## Technology Stack Table

| Category | Technology | Version | Purpose | Rationale |
|----------|------------|---------|---------|-----------|
| Frontend Language | TypeScript | 5.2+ | Type-safe development | Prevents runtime errors in complex game logic, enables better IDE support for solo development |
| Frontend Framework | Next.js | 14+ | React meta-framework | App Router for optimal performance, built-in optimizations, Vercel integration |
| UI Component Library | Radix UI + Shadcn/ui | Latest | Accessible component primitives | WCAG AA compliance requirement, customizable with Tailwind |
| State Management | Zustand | 4.4+ | Lightweight state management | Minimal boilerplate, perfect for game state, easy testing |
| Backend Language | TypeScript | 5.2+ | Full-stack type safety | Shared types between frontend/backend, single language expertise |
| Backend Framework | Next.js API Routes | 14+ | Serverless functions | Integrated with frontend, automatic deployment, cost-effective scaling |
| API Style | tRPC | 10.45+ | End-to-end type safety | Eliminates API contract mismatches, excellent DX for solo development |
| Database | Vercel Postgres | Latest | Relational database | Future user data, game statistics, environment configurations |
| Cache | Browser Cache + SWR | - | Client-side caching | Local storage for MVP, SWR for future API caching |
| File Storage | Vercel Blob | Latest | Audio/asset storage | Game audio files, future user-generated content |
| Authentication | NextAuth.js | 4.24+ | Authentication framework | Future user accounts, social login support |
| Frontend Testing | Vitest + Testing Library | Latest | Unit/integration testing | Fast execution, React component testing |
| Backend Testing | Vitest | Latest | API testing | Same tooling as frontend, TypeScript support |
| E2E Testing | Playwright | Latest | Cross-browser testing | Essential for gesture recognition across devices |
| Build Tool | Next.js | 14+ | Integrated build system | Zero-config builds, optimization, deployment integration |
| Bundler | Webpack (via Next.js) | - | Module bundling | Built-in with Next.js, optimized for React |
| CSS Framework | Tailwind CSS | 3.4+ | Utility-first styling | Rapid development, consistent design system |
| Animation Library | Framer Motion | 10.16+ | 60fps animations | Gesture-based interactions, environmental effects |
| IaC Tool | Vercel CLI | Latest | Deployment automation | Infrastructure as code through vercel.json |
| CI/CD | GitHub Actions | - | Automated deployment | Vercel integration, automated testing pipeline |
| Monitoring | Vercel Analytics | Latest | Performance monitoring | Load time tracking, user behavior insights |
| Logging | Console + Vercel Logs | - | Application logging | Development debugging, production monitoring |

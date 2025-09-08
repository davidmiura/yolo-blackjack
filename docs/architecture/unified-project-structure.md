# Unified Project Structure

```
environmental-blackjack/
├── .github/                    # CI/CD workflows
│   └── workflows/
│       ├── ci.yaml            # Test and lint on PR
│       ├── deploy-preview.yaml # Preview deployments
│       └── deploy-prod.yaml   # Production deployment
├── apps/
│   └── web/                    # Next.js application
│       ├── src/
│       │   ├── app/           # App Router pages
│       │   │   ├── page.tsx   # Environment selection
│       │   │   ├── game/      # Game routes
│       │   │   ├── settings/  # Settings page
│       │   │   ├── api/       # API routes
│       │   │   └── layout.tsx # Root layout
│       │   ├── components/    # React components
│       │   │   ├── game/      # Game-specific components
│       │   │   ├── environments/ # Environment components
│       │   │   ├── ui/        # Reusable UI components
│       │   │   └── layout/    # Layout components
│       │   ├── lib/           # Utility libraries
│       │   │   ├── game/      # Game engine
│       │   │   ├── trpc/      # tRPC configuration
│       │   │   ├── audio/     # Audio management
│       │   │   └── utils/     # General utilities
│       │   ├── stores/        # Zustand stores
│       │   ├── styles/        # Global styles
│       │   └── types/         # TypeScript types
│       ├── public/            # Static assets
│       │   ├── audio/         # Game sound effects
│       │   ├── images/        # Game images
│       │   └── icons/         # UI icons
│       ├── tests/             # Frontend tests
│       │   ├── components/    # Component tests
│       │   ├── game/          # Game logic tests
│       │   ├── e2e/           # E2E tests
│       │   └── utils/         # Test utilities
│       ├── next.config.js     # Next.js configuration
│       ├── tailwind.config.js # Tailwind configuration
│       ├── tsconfig.json      # TypeScript configuration
│       └── package.json       # Dependencies
├── packages/                  # Shared packages
│   ├── shared/                # Shared types/utilities
│   │   ├── src/
│   │   │   ├── types/         # Shared TypeScript interfaces
│   │   │   ├── constants/     # Game constants
│   │   │   ├── utils/         # Shared utilities
│   │   │   └── validators/    # Zod schemas
│   │   ├── tests/             # Shared code tests
│   │   ├── tsconfig.json
│   │   └── package.json
│   ├── game-engine/           # Core game logic
│   │   ├── src/
│   │   │   ├── engine/        # Main game engine
│   │   │   ├── environments/  # Environment logic
│   │   │   ├── cards/         # Card management
│   │   │   └── scoring/       # Scoring system
│   │   ├── tests/             # Engine tests
│   │   └── package.json
│   └── ui/                    # Shared UI components
│       ├── src/
│       │   ├── components/    # Base components
│       │   ├── themes/        # Theme definitions
│       │   └── animations/    # Animation utilities
│       ├── stories/           # Storybook stories
│       └── package.json
├── docs/                      # Documentation
│   ├── prd.md                 # Product requirements
│   ├── architecture.md        # This document
│   ├── api/                   # API documentation
│   └── development/           # Development guides
├── scripts/                   # Build/deploy scripts
│   ├── build.sh              # Build script
│   ├── test.sh               # Test runner
│   ├── deploy.sh             # Deployment
│   └── setup.sh              # Initial setup
├── .env.example               # Environment template
├── .env.local                 # Local environment
├── .gitignore                 # Git ignore rules
├── package.json               # Root package.json
├── package-lock.json          # Lock file
├── turbo.json                 # Turborepo configuration
├── vercel.json                # Vercel configuration
└── README.md                  # Project documentation
```

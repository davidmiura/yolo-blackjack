# Development Workflow

## Local Development Setup

### Prerequisites
```bash
# Required tools
node --version  # v18.17.0 or higher
npm --version   # v9.0.0 or higher
git --version   # v2.30.0 or higher

# Optional but recommended
code --version  # VS Code with TypeScript extensions
```

### Initial Setup
```bash
# Clone and setup project
git clone <repository-url> environmental-blackjack
cd environmental-blackjack

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# Initialize database (future)
npm run db:push
npm run db:seed

# Start development server
npm run dev
```

### Development Commands
```bash
# Start all services
npm run dev          # Starts Next.js dev server on :3000

# Start frontend only  
npm run dev:web      # Same as above for single-app setup

# Start backend only (for future microservices)
npm run dev:api      # Not needed for MVP

# Run tests
npm run test         # Unit tests with Vitest
npm run test:watch   # Watch mode
npm run test:e2e     # E2E tests with Playwright
npm run test:coverage # Coverage report

# Build and deployment
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint check
npm run type-check   # TypeScript check
```

## Environment Configuration

### Required Environment Variables
```bash
# Frontend (.env.local)
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_VERCEL_URL=${VERCEL_URL}
NEXT_PUBLIC_AUDIO_ENABLED=true
NEXT_PUBLIC_ANALYTICS_ENABLED=false

# Backend (.env)
DATABASE_URL="postgresql://user:pass@localhost:5432/envblackjack"
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Shared
NODE_ENV=development
VERCEL_ENV=${VERCEL_ENV}
LOG_LEVEL=info
```

# Events Back-Office

Internal admin interface for managing events. Built with Next.js 16, React 19, and TypeScript.

## Quick Start

```bash
npm install
cp .env.example .env.local  # Set up environment variables
npm run dev
# Open http://localhost:3000/events
```

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

| Variable | Description |
|----------|-------------|
| `EVENTS_API_URL` | API endpoint for fetching events |

```bash
npm test        # Run tests
npm run build   # Production build
```

## Tech Stack

| Choice | Why |
|--------|-----|
| **Next.js 16 App Router** | |
| **TanStack Table** | Standard for complex tables. |
| **Zod** | Runtime validation that generates TypeScript types. |
| **Shadcn UI** | Accessible components. Easy to customize without fighting abstractions. |
| **Tailwind v4** | Utility CSS |
| **Vitest** | Fast, ESM-native, compatible with our tooling.|
# CRM-LC Project

Learning Center CRM (`crm-lc`).

## Tech Stack
- Next.js 16 (App Router, `src/proxy.ts`)
- React 19, TypeScript 5
- Tailwind CSS v4, tw-animate-css
- shadcn/ui (`base-nova`, `@base-ui/react`), `lucide-react` icons
- TanStack Query v5 (`@tanstack/react-query`)
- React Hook Form + Zod v4 validation
- Prisma 6 (`@prisma/client`) with PostgreSQL (`prisma.config.ts`)
- Redis (`redis` v6 client with in-memory dev fallback when `REDIS_URL` is unset)
- JWT (`jsonwebtoken`) + `bcryptjs` for auth
- Axios with interceptor for auto token refresh
- `date-fns`

## Path Alias
`@/*` → `./src/*`

## Project Structure (FIXED — do not reorganize)
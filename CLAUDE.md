# Hoffee — Project Rules for Claude

## Tech Stack

- **Framework**: Next.js 16 (App Router) with React 19
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4
- **ORM**: Prisma v6 with PostgreSQL
- **Path alias**: `@/*` → `./src/*`

> ⚠️ **Important**: Always read `node_modules/next/dist/docs/` before using any Next.js API. This version may differ significantly from your training data. Heed all deprecation notices.

---

## Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run lint     # Run ESLint
npx prisma migrate dev   # Create and apply a new migration
npx prisma generate      # Re-generate Prisma client after schema changes
npx prisma studio        # Open Prisma Studio GUI
```

---

## Frontend Architecture

### Module Structure

All feature code lives under `src/modules/<module>/`. Each module is self-contained.

```
src/modules/<module>/
├── components/     # UI components — internal, NOT re-exported from module root
├── constants/      # Module-specific constants
├── enums/          # Module-specific enums
├── hooks/          # Custom hooks — filename: use-<name>.ts, always "use client"
├── pages/          # Page components — filename: <name>.page.tsx
├── types/          # Module-specific TypeScript types/interfaces
└── utils/          # Module-specific utility functions
```

### Shared Code

Reusable cross-module code lives under `src/shared/`:

```
src/shared/
├── components/     # Generic UI components (Button, Input, Modal, etc.)
├── constants/      # App-wide constants
├── enums/          # App-wide enums
├── hooks/          # Reusable hooks used across modules
├── types/          # Shared TypeScript types/interfaces
└── utils/          # Generic utility functions
```

### Module Rules

- **No barrel re-exports for components**: `components/` inside a module must NOT be exported from the module's `index.ts`. Import them with direct relative paths within the same module.
- **Hooks are always client-side**: Every file under `hooks/` must have `"use client"` at the top.
- **Page files**: Must be named `<name>.page.tsx` and placed inside `pages/`. The Next.js App Router route file (`page.tsx`) should import and re-export from here.
- **Naming conventions**:
  - Hooks: `use-<name>.ts` (kebab-case)
  - Components: `PascalCase.tsx`
  - Pages: `kebab-case.page.tsx`
  - Utilities/constants/enums: `kebab-case.ts`
- **Avoid circular imports**: Never import from a sibling module's `components/`. Only import from `shared/` or a module's explicitly exported public API.

### Next.js App Router Conventions

```
src/app/
├── layout.tsx          # Root layout
├── page.tsx            # Root route — imports from modules/<module>/pages/
├── (group)/            # Route groups (no URL segment)
│   └── <route>/
│       └── page.tsx    # Route file — thin, only imports module page
└── api/
    └── <route>/
        └── route.ts    # API route handler
```

- Route files (`page.tsx`) are thin wrappers — all real logic lives in module page components.
- Server Components by default. Add `"use client"` only when necessary (event handlers, hooks, browser APIs).
- Use `loading.tsx` and `error.tsx` alongside `page.tsx` when needed.

---

## Backend / Server Architecture

### Prisma Setup

- **Schema**: `prisma/schema.prisma`
- **Config**: `prisma.config.ts`
- **Client singleton**: `src/lib/prisma.ts` — always import from here, never instantiate `PrismaClient` directly elsewhere.
- **Generated client**: `src/generated/prisma/` — do NOT manually edit files here.
- **Migrations**: `prisma/migrations/` — always use `prisma migrate dev` (never edit migration SQL files manually).

After any schema change, always run `npx prisma generate` before starting the server.

### Server Layer Pattern (Repository → Service → Controller)

Organize server-side logic by feature/domain, mirroring the frontend module structure:

```
src/server/<domain>/
├── <domain>.repository.ts   # Data access — only layer that uses prisma
├── <domain>.service.ts      # Business logic — calls repository
├── <domain>.schema.ts       # Zod schemas for validation (request/response shapes)
└── <domain>.types.ts        # Server-side TypeScript types for this domain
```

#### Repository Rules

- The repository is the **only** place that imports and calls `prisma`.
- Each method maps to one primary DB operation (find, create, update, delete).
- Never put business logic here — only raw data queries.
- Return plain objects; do not throw HTTP errors from repositories.

```ts
// src/server/user/user.repository.ts
import { prisma } from "@/lib/prisma";

export async function findUserById(id: string) {
  return prisma.user.findUnique({ where: { id } });
}

export async function createUser(data: { email: string; name: string }) {
  return prisma.user.create({ data });
}
```

#### Service Rules

- Services contain **all business logic**: validation, authorization checks, orchestration between multiple repositories, side effects (emails, events, etc.).
- Services import from repositories — never from `prisma` directly.
- Services should throw typed errors (e.g., custom `AppError` class) that the API layer can catch and map to HTTP responses.
- Keep services pure and testable — avoid depending on `Request`/`Response` objects.

```ts
// src/server/user/user.service.ts
import { findUserById, createUser } from "./user.repository";

export async function getUserOrThrow(id: string) {
  const user = await findUserById(id);
  if (!user) throw new Error("User not found");
  return user;
}
```

#### Schema / Validation Rules

- Use **Zod** for all input validation.
- Define schemas in `<domain>.schema.ts`.
- Validate at the API route handler boundary (before calling services).
- Export inferred types from schemas for reuse.

```ts
// src/server/user/user.schema.ts
import { z } from "zod";

export const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
```

#### API Route Handler Rules

- Live in `src/app/api/<route>/route.ts`.
- Are thin: parse request → validate with Zod schema → call service → return response.
- Catch errors from services and map to appropriate HTTP status codes.
- Never import from `prisma` directly — go through service/repository layers.

```ts
// src/app/api/users/route.ts
import { createUserSchema } from "@/server/user/user.schema";
import { createUserService } from "@/server/user/user.service";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const user = await createUserService(parsed.data);
  return Response.json(user, { status: 201 });
}
```

### Error Handling

- Define a shared `AppError` class in `src/lib/errors.ts` with a `statusCode` field.
- Services throw `AppError`; route handlers catch it and return the correct HTTP status.
- Never expose raw Prisma errors or stack traces to clients.

### General Server Rules

- All server-side code (repositories, services) must NOT be imported in Client Components.
- Use Next.js Server Actions or API Route Handlers as the bridge between client and server.
- Keep secrets and environment variables server-only — never expose in client bundles.
- Log errors server-side before returning sanitized messages to clients.

---

## TypeScript Rules

- **Strict mode is on** — never use `any`; use `unknown` and narrow with type guards.
- Prefer `type` over `interface` for object shapes unless you need declaration merging.
- Co-locate types close to where they are used; only move to `types/` when shared.
- Always type function return values explicitly for public/exported functions.

---

## Code Quality

- Run `npm run lint` before committing and fix all errors.
- No unused imports or variables.
- Prefer named exports over default exports (except for Next.js page/layout files which require default exports).
- Keep files small and focused — if a file exceeds ~200 lines, consider splitting.

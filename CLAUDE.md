# Hoffee — Project Rules for Claude

## Tech Stack

- **Framework**: Next.js 16 (App Router) with React 19
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4
- **ORM**: Prisma v6 with PostgreSQL
- **Auth**: JWT sessions via `jose` + `bcryptjs` for password hashing
- **Forms**: `react-hook-form` v7 + `@hookform/resolvers` (Zod)
- **Utilities**: `clsx` + `tailwind-merge` (via `cn()` helper), `server-only`
- **Path alias**: `@/*` → `./src/*`

> ⚠️ **Important**: Always read `node_modules/next/dist/docs/` before using any Next.js API. This version may differ significantly from your training data. Heed all deprecation notices.

---

## Commands

```bash
npm run dev              # Start development server
npm run build            # Production build
npm run lint             # Run ESLint
npx prisma migrate dev   # Create and apply a new migration
npx prisma generate      # Re-generate Prisma client after schema changes
npx prisma studio        # Open Prisma Studio GUI
npx prisma db seed       # Seed the database (admin + staff accounts)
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
├── components/
│   ├── ui/               # Generic UI components (Button, Input, Typography, etc.)
│   └── react-hook-form/  # RHF wrappers: FormProvider, RHFInput
├── constants/      # App-wide constants
├── enums/          # App-wide enums
├── hooks/          # Reusable hooks used across modules
├── types/          # Shared TypeScript types/interfaces
└── utils/          # Generic utility functions (cn, etc.)
```

#### Shared React Hook Form Components

- **`FormProvider`** (`src/shared/components/react-hook-form/FormProvider.tsx`): Wraps `react-hook-form`'s `FormProvider` with a `<form>` element. Accepts `formMethods`, `onSubmit`, and `className`.
- **`RHFInput`** (`src/shared/components/react-hook-form/RHFInput.tsx`): Controlled `Input` wrapper using `Controller`. Accepts `control`, `name`, `label`, and all standard `<input>` HTML attributes.

Both are exported from `src/shared/components/react-hook-form/index.ts` and re-exported from `src/shared/components/index.ts`.

#### `cn()` Utility

Always use `cn()` from `@/shared/utils` to merge Tailwind classes:

```ts
import { cn } from "@/shared/utils";

cn("base-class", condition && "conditional-class", className)
```

#### `Typography` Component

Use `<Typography>` from `@/shared/components/ui` for all text rendering. It supports:

- `variant`: `h1`–`h6`, `lead`, `body`, `small`, `caption`, `overline`, `code`
- `color`: `default`, `muted`, `primary`, `accent`, `error`, `success`, `warning`
- `as`: override the rendered HTML element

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

### Hook Pattern with react-hook-form + Server Actions

Hooks that submit forms use `react-hook-form` with `zodResolver` and call Server Actions via `useTransition`:

```ts
"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { mySchema } from "@/server/<domain>/<domain>.schema";
import type { MyInput } from "@/server/<domain>/<domain>.schema";
import { myAction } from "@/app/actions/<domain>";

export const useMyForm = () => {
  const [isPending, startTransition] = useTransition();

  const methods = useForm<MyInput>({
    resolver: zodResolver(mySchema),
    defaultValues: { field: "" },
  });
  const { handleSubmit, setError } = methods;

  const onSubmit = handleSubmit((data: MyInput) => {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("field", data.field);

      const result = await myAction(undefined, formData);

      if (result?.errors) {
        // map field errors back via setError
        return;
      }
      if (result?.message) {
        setError("root", { message: result.message });
      }
    });
  });

  return { methods, onSubmit, isPending };
};
```

### Next.js App Router Conventions

```
src/app/
├── layout.tsx            # Root layout
├── page.tsx              # Root route — imports from modules/<module>/pages/
├── actions/              # Server Actions — "use server" files per domain
│   └── auth.ts           # signup, login, logout actions
├── (group)/              # Route groups (no URL segment)
│   └── <route>/
│       └── page.tsx      # Route file — thin, only imports module page
└── api/
    └── <route>/
        └── route.ts      # API route handler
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
- **Seed**: `prisma/seed.ts` — run with `npx prisma db seed`. Seeds admin (`admin@hoffee.com`) and staff (`staff@hoffee.com`) accounts.

After any schema change, always run `npx prisma generate` before starting the server.

#### User Model & Roles

The `User` model has a `role` field using the `UserRole` enum:

```prisma
enum UserRole {
  CUSTOMER
  STAFF
  ADMIN
}

model User {
  id        String   @id @default(cuid())
  name      String
  email     String   @unique
  password  String
  phone     String?
  role      UserRole @default(CUSTOMER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Session Management

Session handling lives in `src/lib/session.ts` (marked `server-only`). It uses JWT signed with `HS256` via `jose` and stores the token in an `httpOnly` cookie named `session`.

- **`createSession(userId, role)`**: Creates and sets the session cookie (7-day expiry).
- **`getSession()`**: Reads and decrypts the current session cookie. Returns `SessionPayload | null`.
- **`deleteSession()`**: Clears the session cookie.
- **`SessionPayload`**: `{ userId: string; role: string; expiresAt: Date }`

Environment variable required: `SESSION_SECRET`.

### Route Protection & RBAC

`src/proxy.ts` handles route guarding and role-based redirects. It is called from `src/middleware.ts`.

- **Public routes** (`/login`, `/signup`, `/`, `/shop`): Authenticated users are redirected to their role's home page.
- **Protected routes**: Unauthenticated users are redirected to `/login?from=<pathname>`. Users with an unauthorized role are redirected to their role's home page.

Role home pages:
- `ADMIN` → `/admin`
- `STAFF` → `/pos`
- `CUSTOMER` → `/dashboard`

### Server Actions Pattern

Server Actions live in `src/app/actions/<domain>.ts` with `"use server"` at the top. They act as the bridge between Client Components and server-side services.

```ts
"use server";

import { redirect } from "next/navigation";
import { mySchema } from "@/server/<domain>/<domain>.schema";
import { myService } from "@/server/<domain>/<domain>.service";
import { AppError } from "@/lib/errors";
import type { AuthFormState } from "@/server/<domain>/<domain>.schema";

export async function myAction(
  state: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = mySchema.safeParse({
    field: formData.get("field"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await myService(parsed.data);
  } catch (err) {
    if (err instanceof AppError) {
      return { message: err.message };
    }
    return { message: "Something went wrong. Please try again." };
  }

  redirect("/destination");
}
```

`AuthFormState` type (defined in the schema file):
```ts
export type AuthFormState =
  | { errors?: Record<string, string[] | undefined>; message?: string }
  | undefined;
```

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
- Validate at the Server Action or API route handler boundary (before calling services).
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
- Services throw `AppError`; route handlers and Server Actions catch it and return the correct HTTP status or form error state.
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

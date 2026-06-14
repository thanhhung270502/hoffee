---
name: Phase 0 Foundation
overview: Mở rộng User model với UserRole enum, cập nhật JWT session để lưu role, tạo middleware route guard theo role, và seed dữ liệu ADMIN/STAFF mẫu.
todos:
  - id: schema
    content: "Cập nhật prisma/schema.prisma: thêm enum UserRole, field role + phone vào User"
    status: completed
  - id: migrate
    content: Chạy prisma migrate dev + prisma generate
    status: completed
  - id: session
    content: "Cập nhật src/lib/session.ts: thêm role vào SessionPayload và createSession signature"
    status: completed
  - id: service
    content: "Cập nhật user.service.ts: truyền user.role vào createSession, trả role từ loginService"
    status: completed
  - id: actions
    content: "Cập nhật src/app/actions/auth.ts: redirect theo role sau login"
    status: completed
  - id: middleware
    content: Tạo src/middleware.ts với Edge route guard theo role
    status: completed
  - id: seed
    content: Tạo prisma/seed.ts + cài tsx + thêm prisma.seed vào package.json, chạy npx prisma db seed
    status: completed
isProject: false
---

# Phase 0 — Foundation & Role System

## Tổng quan thay đổi

```mermaid
flowchart LR
    subgraph DB [prisma/schema.prisma]
        E[UserRole enum\nCUSTOMER STAFF ADMIN]
        U[User model\n+ role + phone]
    end

    subgraph Session [src/lib/session.ts]
        P[SessionPayload\n+ role: string]
        C["createSession(userId, role)"]
    end

    subgraph Middleware [src/middleware.ts]
        M[Edge route guard\ndecrypt JWT → check role]
    end

    subgraph Services [user.service.ts / auth.ts]
        S[Pass user.role to\ncreateSession]
        R[Role-based redirect\nafter login]
    end

    subgraph Seed [prisma/seed.ts]
        SD[Upsert ADMIN + STAFF users]
    end

    DB --> Session --> Services --> R
    Session --> Middleware
    DB --> Seed
```

## Route Guard Logic

| Route prefix | Cho phép |
|---|---|
| `/admin/*` | ADMIN only |
| `/pos/*` | STAFF, ADMIN |
| `/orders/*`, `/cart`, `/checkout`, `/account`, `/dashboard` | Bất kỳ authenticated user |
| `/`, `/shop/*`, `/login`, `/signup` | Public |

Redirect rule: chưa đăng nhập → `/login` | sai role → `/` (hoặc `/dashboard`)

## Files thay đổi

### 1. [`prisma/schema.prisma`](prisma/schema.prisma) — thêm enum + 2 field

```prisma
enum UserRole {
  CUSTOMER
  STAFF
  ADMIN
}

model User {
  // ... existing fields ...
  phone String?
  role  UserRole @default(CUSTOMER)
}
```

Sau đó chạy: `npx prisma migrate dev --name add_user_role_and_phone` + `npx prisma generate`

### 2. [`src/lib/session.ts`](src/lib/session.ts) — thêm `role` vào payload

- `SessionPayload` thêm `role: string`
- `createSession(userId, role)` nhận thêm tham số `role`
- `encrypt({ userId, role, expiresAt })`

### 3. [`src/server/user/user.service.ts`](src/server/user/user.service.ts) — truyền role

- `signupService`: `await createSession(user.id, user.role)`
- `loginService`: trả về `user.role` về caller để action redirect đúng route
- (Cả hai hàm hiện tại không truyền role cho `createSession`)

### 4. [`src/app/actions/auth.ts`](src/app/actions/auth.ts) — redirect theo role

- `login` action: nhận `role` từ `loginService`, sau đó:
  - ADMIN → `redirect("/admin")`
  - STAFF → `redirect("/pos")`
  - CUSTOMER → `redirect("/dashboard")`
- `signup` action: luôn là CUSTOMER → giữ `redirect("/dashboard")`

### 5. [`src/middleware.ts`](src/middleware.ts) — tạo mới (Edge runtime)

Dùng `jose` (đã có trong deps) để decrypt JWT cookie trực tiếp — **không import** `session.ts` vì nó có `server-only`.

```ts
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(request: NextRequest) { ... }

export const config = {
  matcher: ["/admin/:path*", "/pos/:path*", "/dashboard/:path*",
            "/orders/:path*", "/cart/:path*", "/checkout/:path*", "/account/:path*"],
};
```

Logic:
1. Đọc cookie `session`
2. `jwtVerify` với `SESSION_SECRET`
3. Lấy `role` từ payload
4. So sánh với route prefix → allow/deny
5. Deny → redirect `/login` (unauthenticated) hoặc `/` (sai role)

### 6. [`prisma/seed.ts`](prisma/seed.ts) — tạo mới

- Dùng `prisma.user.upsert` để idempotent
- Tạo user ADMIN: `admin@hoffee.com` / `Admin1234`
- Tạo user STAFF: `staff@hoffee.com` / `Staff1234`
- Import Prisma client từ `"../src/generated/prisma"` (relative path)
- Cần thêm `tsx` vào devDependencies

### 7. [`package.json`](package.json) — thêm seed config

```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
},
"devDependencies": {
  "tsx": "..."
}
```

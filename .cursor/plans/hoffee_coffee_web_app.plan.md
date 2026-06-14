---
name: Hoffee Coffee Web App
overview: "Xây dựng hệ thống web bán cà phê đa nền tảng gồm 3 phần: Online Store (khách hàng), POS System (nhân viên quán), và Admin Panel (chủ quán). Dự án đã có nền tảng auth và User model — sẽ mở rộng từ đó qua 6 phase."
todos:
  - id: phase0
    content: "Phase 0: Thêm UserRole enum vào Prisma schema, cập nhật session.ts, viết middleware route guard, seed admin/staff"
    status: pending
  - id: phase1
    content: "Phase 1: Tạo Category + Product + ProductVariant models, admin CRUD products/categories, public store listing + detail pages"
    status: pending
  - id: phase2
    content: "Phase 2: Tạo Order + Payment + Shipping + Address models, luồng Cart → Checkout → Order confirmation, customer order history"
    status: pending
  - id: phase3
    content: "Phase 3: Admin online order management — xem đơn, confirm payment, cập nhật shipping tracking"
    status: pending
  - id: phase4
    content: "Phase 4: Tạo PosOrder + PosPayment models, xây dựng POS interface (product grid + order panel + payment)"
    status: pending
  - id: phase5
    content: "Phase 5: Admin dashboard với revenue analytics (online + POS), staff management, charts"
    status: pending
  - id: phase6
    content: "Phase 6: Email notifications, product reviews, promo codes, responsive POS polish"
    status: pending
isProject: false
---

# Hoffee — Coffee Web App Plan

## Tổng quan kiến trúc

```mermaid
flowchart TD
    subgraph client [3 Client Interfaces]
        A[Online Store\n/shop, /cart, /checkout]
        B[POS System\n/pos]
        C[Admin Panel\n/admin]
    end

    subgraph server [Server Layer]
        D[Server Actions / API Routes]
        E[Services]
        F[Repositories]
    end

    subgraph db [Database]
        G[(PostgreSQL\nvia Prisma)]
    end

    A --> D
    B --> D
    C --> D
    D --> E --> F --> G
```

## User Roles

- `CUSTOMER` — khách hàng mua online (mặc định khi đăng ký)
- `STAFF` — nhân viên quán, dùng POS
- `ADMIN` — chủ quán, dùng Admin Panel

## Route Structure

| Interface | Routes |
|---|---|
| **Online Store** | `/`, `/shop`, `/shop/[slug]`, `/cart`, `/checkout`, `/orders`, `/account` |
| **POS** | `/pos`, `/pos/orders` |
| **Admin** | `/admin`, `/admin/products`, `/admin/categories`, `/admin/online-orders`, `/admin/pos-orders`, `/admin/revenue`, `/admin/staff`, `/admin/inventory` |

## Module Structure (mới thêm vào `src/modules/`)

```
src/modules/
├── auth/           (existing)
├── store/          # online store — product listing, detail
├── cart/           # giỏ hàng
├── checkout/       # checkout + payment
├── orders/         # customer order history & tracking
├── account/        # customer profile + addresses
├── pos/            # POS interface for staff
└── admin/          # admin panel
```

---

## Phase 0 — Foundation & Role System

**Mục tiêu:** Mở rộng User model, thêm role-based access control, middleware route guard.

**DB changes** ([`prisma/schema.prisma`](prisma/schema.prisma)):
- Thêm `enum UserRole { CUSTOMER STAFF ADMIN }`
- Thêm `role UserRole @default(CUSTOMER)` vào `User`
- Thêm `phone String?` vào `User`

**Server:**
- [`src/lib/session.ts`](src/lib/session.ts) — thêm `role` vào JWT payload
- Tạo [`src/middleware.ts`](src/middleware.ts) — bảo vệ `/pos/*` (STAFF+ADMIN), `/admin/*` (ADMIN), `/orders/*` (CUSTOMER+)

**Tasks:**
- Migrate schema + regenerate Prisma client
- Cập nhật `session.ts` để lưu role
- Viết middleware với route guard theo role
- Seed script tạo ADMIN và STAFF mẫu

---

## Phase 1 — Product Catalog

**Mục tiêu:** Admin quản lý sản phẩm; khách hàng xem sản phẩm trên store.

**DB changes:**
```prisma
model Category { id, name, slug, description, imageUrl, products[] }
model Product   { id, name, slug, description, price, imageUrl, stock, isActive, categoryId, variants[] }
model ProductVariant { id, productId, name (e.g. "250g"), price, stock }
```

**Server domains:**
- `src/server/category/` — repository, service, schema
- `src/server/product/` — repository, service, schema

**Modules:**
- `src/modules/store/` — trang `/shop` (listing + filter), `/shop/[slug]` (detail)
- `src/modules/admin/` — `/admin/products` (CRUD), `/admin/categories` (CRUD)

**Shared UI cần thêm:** `ProductCard`, `Badge`, `Select`, `Pagination`, `ImageUpload`

---

## Phase 2 — Online Store: Cart → Checkout → Order

**Mục tiêu:** Luồng hoàn chỉnh để khách đặt hàng online.

**DB changes:**
```prisma
model Address  { id, userId, fullName, phone, street, district, city, isDefault }
model Order    { id, customerId, status(PENDING→CONFIRMED→PROCESSING→SHIPPED→DELIVERED→CANCELLED), total, items[], payment?, shipping? }
model OrderItem { id, orderId, productId, variantId?, quantity, price }
model Payment  { id, orderId, method(BANK_TRANSFER|COD), status, amount, transactionId?, paidAt? }
model Shipping { id, orderId, carrier?, trackingNum?, status, shippedAt?, deliveredAt? }
```

**Server domains:** `src/server/order/`, `src/server/payment/`, `src/server/cart/`

**Modules:**
- `src/modules/cart/` — `/cart` (thêm/xóa/sửa số lượng, dùng localStorage hoặc DB)
- `src/modules/checkout/` — `/checkout` (chọn địa chỉ, chọn payment method, xác nhận)
- `src/modules/orders/` — `/orders` (lịch sử), `/orders/[id]` (tracking + trạng thái)
- `src/modules/account/` — `/account` (profile, địa chỉ)

**Payment:**
- Bank transfer: hiển thị QR code + thông tin tài khoản, admin confirm thủ công
- COD: xác nhận ngay, thu tiền khi giao

---

## Phase 3 — Admin: Online Order Management

**Mục tiêu:** Admin xem + xử lý đơn hàng online, cập nhật trạng thái, quản lý tồn kho.

**Modules admin (mở rộng):**
- `/admin/online-orders` — danh sách đơn + filter (trạng thái, ngày)
- `/admin/online-orders/[id]` — xem chi tiết, confirm payment, cập nhật shipping (nhập tracking number)
- `/admin/inventory` — xem + điều chỉnh stock từng sản phẩm

**Shared UI cần thêm:** `DataTable`, `StatusBadge`, `Modal`, `DateRangePicker`

---

## Phase 4 — POS System

**Mục tiêu:** Giao diện POS cho nhân viên tạo order tại quán, nhận thanh toán.

**DB changes:**
```prisma
model PosOrder     { id, staffId, tableNum?, status(OPEN|PAID|CANCELLED), total, note?, items[], payment? }
model PosOrderItem { id, posOrderId, productId, quantity, price, note? }
model PosPayment   { id, posOrderId, method(CASH|BANK_TRANSFER), amount, change?, paidAt }
```

**Server domain:** `src/server/pos-order/`

**Modules:**
- `src/modules/pos/` — `/pos` (main interface), `/pos/orders` (lịch sử ca)

**POS UI layout:**
```
┌─────────────────┬──────────────────┐
│  Product Grid   │   Current Order  │
│  (search, tap   │   (items, qty,   │
│   to add)       │    subtotal)     │
│                 ├──────────────────┤
│                 │  Payment Panel   │
│                 │  (Cash / QR)     │
└─────────────────┴──────────────────┘
```

---

## Phase 5 — Admin Dashboard & Revenue Analytics

**Mục tiêu:** Tổng hợp doanh thu online + POS, báo cáo cho chủ quán.

**Modules admin (mở rộng):**
- `/admin` — dashboard: tổng doanh thu hôm nay/tháng, số đơn, top sản phẩm
- `/admin/revenue` — chart doanh thu theo ngày/tuần/tháng (online vs POS), export
- `/admin/staff` — danh sách staff, tạo/deactivate tài khoản staff
- `/admin/pos-orders` — lịch sử tất cả POS orders

**Charts:** dùng thư viện như `recharts` hoặc `chart.js`

---

## Phase 6 — Polish & Advanced Features

- Email notifications (xác nhận đơn, cập nhật shipping) — dùng `nodemailer` hoặc Resend
- Customer product reviews & ratings
- Discount/promo codes (`model PromoCode`)
- Responsive POS (iPad-friendly)
- Low-stock alerts cho admin

---

## Dependency mới cần cài

| Package | Dùng cho |
|---|---|
| `recharts` | Revenue charts |
| `@tanstack/react-table` | DataTable |
| `react-hot-toast` | Notifications |
| `nodemailer` / `resend` | Email |
| `qrcode.react` | QR code payment |
| `date-fns` | Date formatting |
| `uploadthing` / `next-cloudinary` | Image upload |

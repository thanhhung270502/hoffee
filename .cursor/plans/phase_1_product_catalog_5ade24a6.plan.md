---
name: Phase 1 Product Catalog
overview: "Implement Phase 1 (Product Catalog): thêm Category/Product/ProductVariant vào DB, xây dựng admin CRUD pages và public store listing/detail. Bao gồm hoàn thiện Phase 0 gap (middleware.ts chưa được wire)."
todos:
  - id: task0-middleware
    content: "Task 0: Tạo src/middleware.ts — wire proxy vào Next.js middleware"
    status: completed
  - id: task1-schema
    content: "Task 1: Thêm Category, Product, ProductVariant vào prisma/schema.prisma — chạy migrate + generate"
    status: completed
  - id: task2-category-server
    content: "Task 2: Tạo src/server/category/ (repository, service, schema)"
    status: completed
  - id: task3-product-server
    content: "Task 3: Tạo src/server/product/ (repository, service, schema)"
    status: completed
  - id: task4-actions
    content: "Task 4: Tạo src/app/actions/category.ts và product.ts (Server Actions)"
    status: completed
  - id: task5-shared-ui
    content: "Task 5: Thêm Badge, Select, Pagination vào src/shared/components/ui/"
    status: completed
  - id: task6-admin-category
    content: "Task 6: Admin Category CRUD — AdminLayout, CategoryTable, CategoryForm, app routes"
    status: completed
  - id: task7-admin-product
    content: "Task 7: Admin Product CRUD — ProductTable, ProductForm, VariantFields, app routes"
    status: completed
  - id: task8-store
    content: "Task 8: Store module — ProductCard, ProductGrid, CategoryFilter, shop pages + app routes"
    status: completed
isProject: false
---

# Phase 1 — Product Catalog: Detailed Implementation Plan

## Trạng thái hiện tại

Phase 0 gần hoàn tất nhưng còn 1 gap quan trọng:
- `UserRole`, `role`, `phone` trong schema — done
- `session.ts` với `role` trong JWT — done
- `proxy.ts` với route guards — done
- `prisma/seed.ts` — done
- **`src/middleware.ts` — THIẾU** (proxy.ts chưa được wire vào Next.js)

---

## Task 0 — Hoàn thiện Phase 0: Wire middleware

**File tạo mới:** [`src/middleware.ts`](src/middleware.ts)

```ts
export { proxy as middleware, config } from "@/proxy";
```

Re-export `proxy` function và `config` (matcher) từ `src/proxy.ts` — không cần viết lại logic.

---

## Task 1 — DB Schema: Category + Product + ProductVariant

**File chỉnh sửa:** [`prisma/schema.prisma`](prisma/schema.prisma)

Thêm 3 models vào cuối file:

```prisma
model Category {
  id          String    @id @default(cuid())
  name        String
  slug        String    @unique
  description String?
  imageUrl    String?
  isActive    Boolean   @default(true)
  products    Product[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  @@map("categories")
}

model Product {
  id          String           @id @default(cuid())
  name        String
  slug        String           @unique
  description String?
  price       Decimal          @db.Decimal(10, 2)
  imageUrl    String?
  stock       Int              @default(0)
  isActive    Boolean          @default(true)
  categoryId  String
  category    Category         @relation(fields: [categoryId], references: [id])
  variants    ProductVariant[]
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt
  @@map("products")
}

model ProductVariant {
  id        String   @id @default(cuid())
  productId String
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  name      String   -- e.g. "Nhỏ", "Vừa", "Lớn", "250g"
  price     Decimal  @db.Decimal(10, 2)
  stock     Int      @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  @@map("product_variants")
}
```

Sau khi sửa: `npx prisma migrate dev --name add-product-catalog` rồi `npx prisma generate`.

---

## Task 2 — Server Layer: Category Domain

```
src/server/category/
├── category.repository.ts   # findAll, findById, findBySlug, create, update, delete
├── category.service.ts      # getCategories, getCategoryBySlug, createCategory, updateCategory, deleteCategory
└── category.schema.ts       # createCategorySchema, updateCategorySchema + AuthFormState type
```

**`category.schema.ts`** — Zod schemas:
- `createCategorySchema`: `{ name, slug, description?, imageUrl? }`
- `updateCategorySchema`: partial của create + `id`
- Export `CategoryFormState = AuthFormState`

**`category.repository.ts`** — raw Prisma queries:
- `findAllCategories()` — lấy tất cả, include `_count.products`
- `findCategoryById(id)`, `findCategoryBySlug(slug)`
- `createCategory(data)`, `updateCategory(id, data)`, `deleteCategory(id)`

**`category.service.ts`** — business logic:
- Slug uniqueness check trước khi create/update
- Không cho delete category khi còn products liên kết (throw `AppError`)

---

## Task 3 — Server Layer: Product Domain

```
src/server/product/
├── product.repository.ts   # findAll (với filter + pagination), findById, findBySlug, create, update, delete
├── product.service.ts      # getProducts, getProductBySlug, createProduct, updateProduct, deleteProduct
└── product.schema.ts       # createProductSchema, updateProductSchema, productVariantSchema
```

**`product.schema.ts`** — Zod schemas:
- `productVariantSchema`: `{ name, price, stock }`
- `createProductSchema`: `{ name, slug, description?, price, imageUrl?, stock, categoryId, variants: productVariantSchema[] }`
- `updateProductSchema`: partial của create + `id`

**`product.repository.ts`**:
- `findAllProducts({ categoryId?, isActive?, page, limit })` — include `category`, `variants`
- `findProductById(id)`, `findProductBySlug(slug)` — include `category`, `variants`
- `createProduct(data)` — create với nested `variants`
- `updateProduct(id, data)` — upsert variants (deleteMany + createMany)
- `deleteProduct(id)`

**`product.service.ts`**:
- Slug uniqueness check
- Price validation (> 0)
- `getActiveProducts()` cho public store (chỉ `isActive: true`)

---

## Task 4 — Server Actions

**`src/app/actions/category.ts`** — `createCategoryAction`, `updateCategoryAction`, `deleteCategoryAction`

**`src/app/actions/product.ts`** — `createProductAction`, `updateProductAction`, `deleteProductAction`

Tất cả theo pattern trong CLAUDE.md: parse FormData → safeParse → try/catch service → redirect hoặc return errors.

---

## Task 5 — Shared UI Components

Thêm vào `src/shared/components/ui/`:

- **`Badge.tsx`** — `variant`: `default | success | warning | error | outline`; dùng cho trạng thái active/inactive
- **`Select.tsx`** — controlled `<select>` wrapper với label, error state; tương tự `Input.tsx`
- **`Pagination.tsx`** — nhận `page`, `totalPages`, `onPageChange`; render prev/next + page numbers

Cập nhật `src/shared/components/ui/index.ts` để export thêm 3 components mới.

---

## Task 6 — Admin Module: Category CRUD

```
src/modules/admin/
├── components/
│   ├── AdminLayout.tsx          # sidebar nav + header wrapper
│   ├── CategoryTable.tsx        # table với columns: name, slug, products count, isActive, actions
│   └── CategoryForm.tsx         # form create/edit (react-hook-form + RHFInput + Select)
└── pages/
    ├── categories.page.tsx      # list + delete inline
    └── categories-form.page.tsx # shared create/edit page (nhận optional initialData)
```

**App routes cần tạo:**
- `src/app/admin/layout.tsx` — wrap với `AdminLayout`
- `src/app/admin/categories/page.tsx` — import `categories.page`
- `src/app/admin/categories/new/page.tsx` — import `categories-form.page` (no initialData)
- `src/app/admin/categories/[id]/edit/page.tsx` — fetch category by id, import `categories-form.page`

---

## Task 7 — Admin Module: Product CRUD

```
src/modules/admin/
├── components/
│   ├── ProductTable.tsx   # table: name, category, price, stock, isActive, actions
│   ├── ProductForm.tsx    # form với variant array (thêm/xóa variant rows)
│   └── VariantFields.tsx  # sub-component cho variant array trong ProductForm
└── pages/
    ├── products.page.tsx
    └── products-form.page.tsx
```

**App routes:**
- `src/app/admin/products/page.tsx`
- `src/app/admin/products/new/page.tsx`
- `src/app/admin/products/[id]/edit/page.tsx`
- `src/app/admin/page.tsx` — redirect sang `/admin/products`

---

## Task 8 — Store Module: Public Shop

```
src/modules/store/
├── components/
│   ├── ProductCard.tsx      # card: image, name, category badge, price, "Xem chi tiết" link
│   ├── ProductGrid.tsx      # responsive grid của ProductCard
│   └── CategoryFilter.tsx   # filter pills/tabs theo category
└── pages/
    ├── shop.page.tsx        # listing + filter + pagination (Server Component)
    └── product-detail.page.tsx  # detail + variant selector + "Thêm vào giỏ" placeholder
```

**App routes:**
- `src/app/shop/page.tsx` — searchParams: `{ category?, page? }`
- `src/app/shop/[slug]/page.tsx` — fetch product by slug, 404 nếu không tìm thấy

**Lưu ý:** Shop pages là Server Components (fetch data trực tiếp qua service, không qua action). `"add to cart"` button là placeholder — sẽ implement ở Phase 2.

---

## Data Flow

```mermaid
flowchart TD
    AdminPage["Admin Page\n(Server Component)"] -->|"direct service call"| ProductService
    ShopPage["Shop Page\n(Server Component)"] -->|"direct service call"| ProductService
    AdminForm["Admin Form\n(Client Component)"] -->|"Server Action"| ActionLayer
    ActionLayer["src/app/actions/\ncategory.ts / product.ts"] --> ProductService
    ProductService["product.service.ts\ncategory.service.ts"] --> Repository
    Repository["product.repository.ts\ncategory.repository.ts"] --> Prisma[(PostgreSQL)]
```

---

## File Summary

| # | File | Action |
|---|------|--------|
| 0 | `src/middleware.ts` | Tạo mới |
| 1 | `prisma/schema.prisma` | Sửa (thêm 3 models) |
| 2 | `src/server/category/*` | Tạo mới (3 files) |
| 3 | `src/server/product/*` | Tạo mới (3 files) |
| 4 | `src/app/actions/category.ts` | Tạo mới |
| 4 | `src/app/actions/product.ts` | Tạo mới |
| 5 | `src/shared/components/ui/Badge.tsx` | Tạo mới |
| 5 | `src/shared/components/ui/Select.tsx` | Tạo mới |
| 5 | `src/shared/components/ui/Pagination.tsx` | Tạo mới |
| 5 | `src/shared/components/ui/index.ts` | Sửa (thêm exports) |
| 6 | `src/modules/admin/components/AdminLayout.tsx` | Tạo mới |
| 6 | `src/modules/admin/components/CategoryTable.tsx` | Tạo mới |
| 6 | `src/modules/admin/components/CategoryForm.tsx` | Tạo mới |
| 6 | `src/modules/admin/pages/categories.page.tsx` | Tạo mới |
| 6 | `src/modules/admin/pages/categories-form.page.tsx` | Tạo mới |
| 6 | `src/app/admin/layout.tsx` | Tạo mới |
| 6 | `src/app/admin/categories/page.tsx` | Tạo mới |
| 6 | `src/app/admin/categories/new/page.tsx` | Tạo mới |
| 6 | `src/app/admin/categories/[id]/edit/page.tsx` | Tạo mới |
| 7 | `src/modules/admin/components/ProductTable.tsx` | Tạo mới |
| 7 | `src/modules/admin/components/ProductForm.tsx` | Tạo mới |
| 7 | `src/modules/admin/components/VariantFields.tsx` | Tạo mới |
| 7 | `src/modules/admin/pages/products.page.tsx` | Tạo mới |
| 7 | `src/modules/admin/pages/products-form.page.tsx` | Tạo mới |
| 7 | `src/app/admin/page.tsx` | Tạo mới |
| 7 | `src/app/admin/products/page.tsx` | Tạo mới |
| 7 | `src/app/admin/products/new/page.tsx` | Tạo mới |
| 7 | `src/app/admin/products/[id]/edit/page.tsx` | Tạo mới |
| 8 | `src/modules/store/components/ProductCard.tsx` | Tạo mới |
| 8 | `src/modules/store/components/ProductGrid.tsx` | Tạo mới |
| 8 | `src/modules/store/components/CategoryFilter.tsx` | Tạo mới |
| 8 | `src/modules/store/pages/shop.page.tsx` | Tạo mới |
| 8 | `src/modules/store/pages/product-detail.page.tsx` | Tạo mới |
| 8 | `src/app/shop/page.tsx` | Tạo mới |
| 8 | `src/app/shop/[slug]/page.tsx` | Tạo mới |

**Tổng:** ~35 files (3 sửa, 32 tạo mới)

---

## Lưu ý quan trọng

- **Image upload**: Phase 1 dùng URL string thủ công. Upload thực sự (`uploadthing`/`next-cloudinary`) defer sang Phase 6.
- **Admin layout**: `/admin` route được bảo vệ bởi middleware (ADMIN only) — không cần check thêm trong component.
- **Shop pages**: Server Components fetch data trực tiếp, không qua API routes.
- **ImageUpload** component trong plan gốc — skip Phase 1, implement Phase 6.
- **`/admin`** root redirect sang `/admin/products` (hoặc dashboard placeholder).

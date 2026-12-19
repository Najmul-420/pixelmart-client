# AGENTS.md — PixelMart Digital Product Marketplace

## 1. Project Overview & Workspace Structure
- **Project Name:** PixelMart – Multi-Vendor Digital Product Marketplace
- **Workspace Root:** `D:\Assingment-10`
  - `./pixelmart-client` — Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4 + Framer Motion + Better Auth Client
  - `./pixelmart-server` — Express.js + TypeScript + MongoDB Native Driver + Better Auth Server + Stripe + Gemini AI

## 2. Critical Environment & Directory Guardrails (DO NOT VIOLATE)
1. **Strict Directory Isolation:** NEVER rename, move, merge, or delete `pixelmart-client` or `pixelmart-server`. Both folders have separate `.git` repositories.
2. **Windows SWC / Next.js 16 Rules (`pixelmart-client`):**
   - Windows Smart App Control blocks native `@next/swc-win32-x64-msvc`.
   - Always keep `.babelrc` (`{"presets": ["next/babel"]}`) and `--webpack` flags (`next dev --webpack`, `next build --webpack`) intact.
   - Do **NOT** import `next/font` (causes Babel conflict). Use standard CSS font rules in `globals.css`.
   - In Next.js 16, `params` and `searchParams` are Promises—always unwrap them properly and wrap client components using `useSearchParams()` inside `<Suspense>`.
3. **ESM / NodeNext Rules (`pixelmart-server`):**
   - Maintain `"type": "module"` and `"moduleResolution": "NodeNext"`.
   - Never overwrite existing `.env` or `.env.local` credentials; only append missing variable keys if needed.

---

## 3. Database Architecture (Strict 6-Collection Schema)
Use MongoDB Native Driver with **EXACTLY 6 collections** (`pixelmartDB`):
1. `user` — Better Auth users + embedded fields:
   - `role`: `"buyer"` (default, `input: false`) | `"seller"` | `"admin"`
   - `status`: `"active"` (default, `input: false`) | `"blocked"`
   - `phone`, `bio`, `wishlist: string[]` (Optional Feature 1), `isVerifiedSeller: boolean` (Optional Feature 4)
2. `products` — Digital assets (`status`: `"pending"` | `"approved"` | `"rejected"` | `"archived"`, `rejectionReason`, `storageKey`, `totalSales`, `rating`, `fileType`, `fileSize`, `tags`, `discountPrice`, `version`, `updateNotes`)
3. `orders` — Purchase records (`buyerEmail`, `items`, `subtotal`, `discountAmount`, `couponCode`, `totalAmount`, `paymentStatus`, `transactionId`, `platformCommission` [10%], `sellerNetEarnings` [90%])
4. `reviews` — Verified purchase reviews (`productId`, `buyerEmail`, `buyerName`, `rating`, `comment`, `moderationReason`)
5. `sellerApplications` — Store applications (`userEmail`, `storeName`, `storeDescription`, `portfolioUrl`, `status`: `"pending"` | `"approved"` | `"rejected"`, `verificationRequested`: boolean)
6. `categories` — Active product categories + embedded `coupons` array (`code`, `discountType`, `discountValue`, `expiryDate`, `usageLimit`, `usedCount` — Optional Feature 3)

### Required MongoDB Indexes (Challenge 3)
- `products`: Text index on `{ name: "text", description: "text", tags: "text" }`; Compound indexes on `{ status: 1, category: 1, price: 1 }` and `{ status: 1, totalSales: -1 }`.
- `orders`: Compound index on `{ buyerEmail: 1, paymentStatus: 1 }` and index on `{ transactionId: 1 }`.

---

## 4. Authentication & Role-Based Access Control (Challenge 4)
- **Provider:** Better Auth with MongoDB Adapter (Email/Password + Google OAuth).
- **Disabled Flows:** Do **NOT** implement Email Verification or Forgot Password.
- **Registration Validation:** Name, Email, Profile Photo (URL or imgbb upload), Password (min 6 chars, at least 1 uppercase, 1 lowercase). Default role: `"buyer"`.
- **Session Persistence:** Reloading any route (including private dashboard routes) must preserve the authenticated session and NEVER redirect logged-in users back to `/login`.
- **Backend Security Middlewares (`pixelmart-server`):**
  - `verifyToken`: Extracts and validates Better Auth session/JWT server-side. Never trust client-supplied `role` or `userId`.
  - `checkActiveUser`: Blocks users with `status === "blocked"` (`403 Forbidden`) from all authenticated actions.
  - `verifyAdmin`, `verifySeller`, `verifyBuyer`: Enforce strict RBAC and resource ownership.
  - Prevent blocking or demoting the last active `admin`.

---

## 5. Backend API & Core Challenges (`pixelmart-server`)
1. **Challenge 1 & 2 (Search, Filter, Sort & Pagination):**
   - `GET /api/products` returns ONLY `status: "approved"` products.
   - Must combine `search` (`name`, `description`, `tags`), filters (`category`, `minPrice`, `maxPrice`, `rating`, `fileType`), sorting (`price_asc`, `price_desc`, `recent`, `best_selling`), and pagination returning `{ data, meta: { total, page, limit, totalPages } }`.
2. **Challenge 3 (MongoDB Aggregation Pipelines):**
   - Use `$match`, `$group`, `$unwind`, `$lookup` in `/api/analytics/{buyer,seller,admin}` for dynamic statistics, monthly revenue/sales charts, and category distribution (zero hardcoded dummy numbers).
3. **Stripe Payment & Secure Downloads:**
   - Initiate & verify Stripe Checkout Sessions on the Express backend before marking an order `"paid"`.
   - Validate coupon codes server-side during checkout.
   - `GET /api/orders/download/:productId` verifies a `"paid"` order for the requesting buyer before releasing the digital file.
4. **Mandatory AI Recommendation (`/api/ai/recommend`):**
   - Integrate Gemini API (`GEMINI_API_KEY` in backend `.env`) to match natural-language user queries against approved MongoDB products, with graceful loading and error handling.

---

## 6. Frontend Pages, UI & Animation Standards (`pixelmart-client`)
- **Design System:** Recruiter-grade "Creative Studio & Digital Foundry" theme—clean color contrast, consistent typography hierarchy, uniform card heights (`h-full flex flex-col`), 16:10 thumbnail aspect ratios, uniform button styles, and the **new X logo** (not Twitter bird) in the footer.
- **Animations:** Subtle Framer Motion (`framer-motion`) viewport entry transitions and card/button hover micro-interactions.
- **Required Special Pages:** Custom `loading.tsx`, `error.tsx`, `not-found.tsx`, and `/unauthorized`.
- **Public Routes:**
  - `/` (Home): Hero with multi-asset visual preview + Search bar (redirects to `/explore?search=...`), Featured Products (6 items), Trending Products, Featured Creators (with verified badge), Why Choose PixelMart, Customer Reviews (min 4 dynamic), Recently Added, How It Works, and AI Product Finder.
  - `/explore`: URL-synced search, filters, sorting, pagination, Wishlist toggle, and Product Comparison drawer (up to 3 items — Optional Feature 2).
  - `/products/[id]`: Full details, preview gallery, Buy Now / Add to Cart (guests redirect to `/login`), verified buyer reviews (CRUD own review; sellers blocked from self-review).
  - `/become-a-seller` (Protected for Buyers; displays form or Pending/Approved/Rejected status), `/about`, `/contact`, `/privacy-policy`, `/terms`.
- **Checkout & Payment:** `/checkout` (Subtotal, Coupon discount, Final Amount), `/payment/success`, `/payment/failed`, `/payment/cancelled`.
- **Role Dashboards (Responsive Sidebar Shell + Real Charts):**
  - `/dashboard/buyer`: Overview, `/purchases`, `/reviews`, `/profile`, `/wishlist`.
  - `/dashboard/seller`: Overview (charts + best-selling), `/products/add` (saves as `pending`), `/products` (shows `rejectionReason`, edit resets critical fields to `pending`), `/sales` (gross, 10% fee, 90% net), `/earnings`, `/reviews` (read-only filterable), `/profile` (verification request).
  - `/dashboard/admin`: Overview (charts for revenue, registrations, categories), `/users` (role change, block/unblock), `/sellers` (approve/reject seller & verification apps), `/products` (approve, reject with mandatory reason, archive, delete), `/orders`, `/payments` (TxID search & audit), `/reviews` (delete with mandatory moderation reason), `/coupons`.

---

## 7. Git & Submission Checklist
- **Client Commits:** Minimum **20** meaningful commits with descriptive messages.
- **Server Commits:** Minimum **12** meaningful commits with descriptive messages.
- **Documentation:** Complete `README.md` in both repositories with project purpose, live URL, key features, and installed npm packages.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

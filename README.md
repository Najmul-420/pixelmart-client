# PixelMart — Multi-Vendor Digital Product Marketplace (Client)

**PixelMart** is a full-stack multi-vendor digital asset marketplace where independent creators publish and sell digital products (UI kits, website templates, icons, fonts, 3D assets, graphics, source code, templates, audio, and more) and buyers discover, compare, purchase, and securely download them.

## 🌐 Live Links & Repositories
- **Live Site URL:** `https://pixelmart-client.vercel.app` *(verify in your Vercel dashboard after deployment)*
- **Client Repository:** `https://github.com/Najmul-420/pixelmart-client`
- **Server Repository:** `https://github.com/Najmul-420/pixelmart-server`

---

## ✨ Key Features

### 🎨 Design System & Theme
- Tailwind CSS v4 token-driven palette ("Creative Studio & Digital Foundry") with runtime CSS variables.
- **Dark / Light mode** via `ThemeProvider` + `@custom-variant dark` — persisted in `localStorage`, synced across tabs, applied before first paint with a Sun/Moon toggle in the desktop navbar and mobile menu.
- Framer Motion section reveals and hover micro-interactions, uniform cards, 16:10 thumbnails, and the new X logo in the footer.

### 🧭 Dedicated Routing
- Every navbar link navigates to its own route: `/`, `/explore`, `/creators`, `/about`, `/contact` — no same-page hash scrolling.
- Custom `loading.tsx`, `error.tsx`, `not-found.tsx`, and `/unauthorized` states.

### 🛍️ Marketplace & Discovery
- **Home:** Hero with visual asset preview + search, Featured Products, Trending Products, Featured Creators (verified badges), Why Choose PixelMart, Customer Reviews, Recently Added, How It Works, and AI Product Finder.
- **Explore (`/explore`):** URL-synced search, category/price/rating/file-type filters, sorting, pagination, wishlist toggle, and a product comparison dock (up to 3 assets).
- **Asset Details (`/products/[id]`):** preview gallery, license selector, Buy Now / Add to Cart (guests redirected to login), and verified-purchase reviews with full CRUD.
- **Creators (`/creators`):** live creator directory with search, All/Verified filter, sort modes, creator stats, verified badges, and links to explore their assets.

### 🔐 Authentication & RBAC
- **Better Auth** email/password and Google OAuth with persistent sessions across reloads, plus password visibility toggles on Login and Register.
- Dedicated **Admin**, **Seller**, and **Buyer** role dashboards with protected routes.

### 📊 Role-Specific Dashboards
- **Buyer (`/dashboard/buyer`):** overview, purchases with secure downloads, reviews, wishlist, and profile.
- **Seller (`/dashboard/seller`):** overview charts, product submission/management with rejection reasons, sales (10% fee / 90% net), earnings, read-only reviews, and verification requests.
- **Admin (`/dashboard/admin`):** platform analytics charts, users (role/block), seller & verification approvals, product moderation, orders, payment audit, review moderation, coupons, and categories.

### 💳 Cart, Checkout & Payments
- Cart drawer, coupon validation, Stripe Checkout via the backend, and success / failed / cancelled payment pages.
- PDF-ready seller onboarding at `/become-a-seller` and static pages for About, Contact, Privacy Policy, and Terms.

### 🤖 AI Studio Assistant
- Natural-language AI asset finder modal powered by the backend Gemini endpoint, with graceful fallback and loading states.

---

## 🧱 Tech Stack & Key NPM Packages
- **Framework & Core:** `next` (16 App Router, webpack build), `react` 19, `react-dom`, `typescript`
- **Styling & UI:** `tailwindcss` v4, `@tailwindcss/postcss`, `lucide-react`, `framer-motion`
- **Auth & Data:** `better-auth`, `axios`
- **Charts & Feedback:** `recharts`, `sweetalert2`, `react-hot-toast`
- **Build/Tooling:** `@next/swc-wasm-nodejs` (Windows Smart App Control workaround), `eslint`, `eslint-config-next`, `@babel/core` via `.babelrc` (`next/babel`)

> Build notes: this project intentionally keeps `.babelrc` and `--webpack` scripts, avoids `next/font`, and declares `browserslist` to keep the Babel build stable on Windows.

---

## 📁 Project Structure
```text
src/
  app/
    (auth)/            Login, Register, auth layout
    (public)/          Home, Explore, Creators, Product Details, Checkout,
                       Cart/About/Contact/Become a seller, Payment pages, Legal
    dashboard/         Buyer, Seller and Admin dashboards
    globals.css        Design tokens, dark-mode variables and components
    layout.tsx         Root layout with pre-paint theme script
  components/
    home/              Landing page sections
    dashboard/         Dashboard shell, charts and forms
    providers/         Auth, Cart, Compare, Wishlist, Theme and App providers
    shared/            Navbar, Footer, ThemeToggle, Logo, ProductCard, modals...
  lib/                 Axios/API helpers, hooks, types, auth client, utilities
public/                Static assets
```

---

## ⚙️ Local Setup & Environment Variables

1. Clone and install:
   ```bash
   git clone https://github.com/Najmul-420/pixelmart-client.git
   cd pixelmart-client
   npm install
   ```
2. Create `.env.local` with the API and auth URLs:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:5000
   NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key   # optional, for profile photo uploads
   ```
3. Start the dev server (requires `pixelmart-server` running):
   ```bash
   npm run dev
   ```
4. Production build and start:
   ```bash
   npm run build
   npm start
   ```

> `.env.local` and other `.env*` files are gitignored and never committed.

---

## ☁️ Deployment (Vercel)
1. Import the repository in Vercel (root directory = `pixelmart-client`).
2. Add `NEXT_PUBLIC_API_URL` (pointing at the deployed API, e.g. `https://<api-domain>/api`), `NEXT_PUBLIC_BETTER_AUTH_URL` (the deployed API origin), and optionally `NEXT_PUBLIC_IMGBB_API_KEY` in **Project Settings → Environment Variables**.
3. Deploy with the default build command `npm run build` and output handled by Next.js.

## 📚 Useful Scripts
- `npm run dev` — start Next.js dev server with webpack
- `npm run build` — production build (webpack)
- `npm run start` — serve the production build
- `npm run lint` — run ESLint

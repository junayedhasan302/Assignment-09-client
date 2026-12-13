# P For Pizza (PFP) — Next.js Frontend Client

Modern, responsive web application for **P For Pizza (PFP) — Pizza Ordering & Delivery Platform**, built with Next.js App Router, JavaScript, Tailwind CSS v4, ShadCN-style UI components, Framer Motion, Lucide Icons, React Hook Form, Zod, Sonner, and Better Auth.

## Live & Repository Links
- **Live Website:** https://pforpizza.vercel.app
- **Live Backend API:** https://pforpizza-server.vercel.app
- **Client Repository:** https://github.com/junayedhasan302/Assignment-09-client
- **Server Repository:** https://github.com/junayedhasan302/Assignment-09-server

## Features
- **Public Website:** Hero banner with interactive Framer Motion animations, Featured Menu Items, 6 Pizza Categories, Why Choose P For Pizza, How It Works, Browse Menu (`/menu`) with search, category/location filtering, price sorting, and pagination.
- **Private Item Details (`/menu/[id]`):** Protected item details & scheduled ordering (redirects unauthenticated users to `/sign-in`), multi-image gallery, vendor/location card, and role-based order rules.
- **Authentication:** Better Auth with Email/Password, Google OAuth, JWT plugin (`/api/auth/token`, `/api/auth/jwks`), password visibility toggles, and role-based routing.
- **Customer Dashboard (`/dashboard/customer`):** Order stats, chart visualization, My Orders, Order Status Timeline, and pending order cancellation.
- **Vendor Dashboard (`/dashboard/vendor`):** Overview stats & chart, Add Menu Item with ImgBB upload & client-side image compression, My Menu Items (edit, availability toggle, delete), Customer Orders (accept/reject), and Stripe Premium Subscription upgrade.
- **Admin Dashboard (`/dashboard/admin`):** Platform overview & distribution chart, Manage Users (search, role filter, optional block toggle), Manage Menu Items (approve, reject, deactivate, delete), and read-only Transactions audit log.
- **Optional Features:** Dark / Light Mode (`next-themes`) and Order Status Timeline.

## Tech Stack (npm Packages)
- `next`, `react`, `react-dom`
- `better-auth` (MongoDB adapter + JWT plugin + Google OAuth)
- `framer-motion`, `lucide-react`, `next-themes`, `sonner`
- `react-hook-form`, `@hookform/resolvers`, `zod`
- `tailwindcss`, `clsx`, `tailwind-merge`, `class-variance-authority`

## Challenge Implementation Notes
- **Advanced Search & Sorting (`/menu`):** Query parameters (`search`, `category`, `location`, `sort=newest|price_asc|price_desc`, `page`, `limit`) are synchronized with the backend `GET /api/menu` aggregation pipeline, prioritizing Premium vendors on default sort and supporting ascending/descending price sort.
- **JWT Verification & Role Security:** Better Auth issues signed JWTs via `/api/auth/token`. `AppProviders` syncs the session with `POST /api/users/sync` and attaches `Authorization: Bearer <jwt>` to all protected `apiFetch` requests, while `ProtectedRoute` guards client dashboard routes.

## Installation & Local Development
```bash
npm install
cp .env.example .env.local
# Fill in your MongoDB URI, Better Auth secret, Google OAuth, and API URL
npm run dev
```

## Environment Variables (`Assignment-09-client/.env.example`)
- `NEXT_PUBLIC_APP_URL` — Frontend URL (default `http://localhost:3000`)
- `NEXT_PUBLIC_API_URL` — Express API URL (default `http://localhost:5000/api`)
- `BETTER_AUTH_SECRET` — Secret key for Better Auth (32+ chars)
- `BETTER_AUTH_URL` — Better Auth base URL
- `MONGODB_URI` — MongoDB connection URI for Better Auth adapter
- `MONGODB_DB_NAME` — Database name (`pforpizza`)
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Google OAuth credentials
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Stripe publishable key

## Testing Instructions (Stripe & Roles)
- **Stripe Test Card (Vendor Premium Upgrade):** `4242 4242 4242 4242`, any future expiry (e.g. `12/30`), any 3-digit CVC (e.g. `424`).

## Production Build
```bash
npm run build
npm start
```

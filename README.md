# P For Pizza (PFP) — Next.js Frontend Client

Modern, responsive web application for **P For Pizza (PFP) — Pizza Ordering & Delivery Platform**, built with Next.js App Router, JavaScript, Tailwind CSS v4, ShadCN-style UI components, Framer Motion, Lucide Icons, React Hook Form, Zod, Sonner, and Better Auth.

## Features
- **Public Website:** Hero banner, Featured Menu Items, 6 Pizza Categories, Why Choose PizzaHub, How PizzaHub Works, Browse Menu (`/menu`) with search, category/location filtering, price sorting, and pagination, plus Item Details (`/menu/[id]`).
- **Authentication:** Better Auth with Email/Password, Google OAuth, JWT plugin (`/api/auth/token`, `/api/auth/jwks`), and role-based routing.
- **Customer Dashboard (`/dashboard/customer`):** Order stats, My Orders, Order Status Timeline, and pending order cancellation.
- **Vendor Dashboard (`/dashboard/vendor`):** Overview stats & chart, Add Menu Item with ImgBB upload, My Menu Items (edit, availability toggle, delete), Customer Orders (accept/reject), and Stripe Premium Subscription upgrade.
- **Admin Dashboard (`/dashboard/admin`):** Platform overview, Manage Users (search, role filter, optional block toggle), Manage Menu Items (approve, reject, deactivate, delete), and read-only Transactions audit log.
- **Optional Features:** Dark / Light Mode (`next-themes`) and Order Status Timeline.

## Installation & Local Development
```bash
npm install
cp .env.example .env.local
# Fill in your MongoDB URI, Better Auth secret, Google OAuth, and API URL
npm run dev
```

## Environment Variables (`client/.env.example`)
- `NEXT_PUBLIC_APP_URL` — Frontend URL (default `http://localhost:3000`)
- `NEXT_PUBLIC_API_URL` — Express API URL (default `http://localhost:5000/api`)
- `BETTER_AUTH_SECRET` — Secret key for Better Auth (32+ chars)
- `BETTER_AUTH_URL` — Better Auth base URL
- `MONGODB_URI` — MongoDB connection URI for Better Auth adapter
- `MONGODB_DB_NAME` — Database name (`pizzahub`)
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Google OAuth credentials
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Stripe publishable key

## Production Build
```bash
npm run build
npm start
```

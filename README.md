# Bechedaw.com (beche_daw_client)

> A calm, trusted marketplace for pre-owned goods in Bangladesh.

Bechedaw is a place where people can buy and sell used items without the chaos of random chat threads. This repo is the frontend app — the part you see and use — from browsing listings to checkout and dashboards.

## Live links

- Live site: https://beche-daw-shahil-client.vercel.app
- Server API: https://beche-daw-shahil-server.vercel.app
- Server repo: https://github.com/srpranto/beche_daw_server

## Key features

- Browse pre-owned listings with search, category filters, sorting, and pagination
- Email/password and Google sign-in (Better Auth)
- Buyer dashboard for orders, wishlist, payments, reviews, and profile
- Seller flow to apply, create/manage listings, and track sales
- Admin dashboard to manage users, seller requests, listings, categories, orders, transactions, and reviews
- Secure Stripe checkout
- Reviews, wishlist, and in-app notifications
- AI shopping assistant for quick help
- Responsive design for mobile and desktop

## Test credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@bechedaw.com | Admin123 |
| Seller | seller@bechedaw.com | Seller123 |
| Buyer | buyer@bechedaw.com | Buyer123 |

## npm packages used

- `next`, `react`, `react-dom`
- `typescript`, `tsx`
- `tailwindcss`, `@tailwindcss/postcss`, `@tailwindcss/turbopack`
- `better-auth`, `@better-auth/mongo-adapter`, `mongodb`
- `@tanstack/react-query`
- `react-hook-form`, `@hookform/resolvers`, `zod`
- Radix UI (`@radix-ui/react-alert-dialog`, `avatar`, `checkbox`, `dialog`, `dropdown-menu`, `label`, `select`, `separator`, `slot`, `switch`, `tabs`, `tooltip`)
- `lucide-react`, `recharts`, `motion`, `sonner`
- `clsx`, `class-variance-authority`, `tailwind-merge`
- `eslint`, `eslint-config-next`

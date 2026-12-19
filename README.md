# beche_daw_client

Frontend app for Bechedaw, a community marketplace for pre-owned goods in Bangladesh.

## Purpose

This client app lets people browse listings, sign up as buyers or sellers, manage dashboards, place orders, and chat with the shopping assistant.

## Live URL

- Live site: https://beche-daw-shahil-client.vercel.app
- Server API: https://beche-daw-shahil-server.vercel.app`n- Server repo: https://github.com/srpranto/beche_daw_server

## Key features

- Responsive marketplace UI with home, browse, category, and listing pages
- Email/password auth with Better Auth
- Buyer, seller, and admin dashboards
- Seller application and listing management flow
- Search, filters, sorting, and pagination for listings
- Checkout with Stripe
- Orders, reviews, wishlist, and notifications
- Admin management for users, sellers, listings, categories, orders, and reviews
- AI shopping assistant widget

## Test credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@bechedaw.com | Admin123 |
| Seller | seller@bechedaw.com | Seller123 |
| Buyer | buyer@bechedaw.com | Buyer123 |

## npm packages used

- next
- react
- react-dom
- typescript
- tailwindcss
- @tailwindcss/postcss
- better-auth
- @better-auth/mongo-adapter
- mongodb
- @tanstack/react-query
- react-hook-form
- @hookform/resolvers
- zod
- radix-ui packages
- lucide-react
- recharts
- motion
- sonner
- clsx
- class-variance-authority
- tailwind-merge
- eslint
- eslint-config-next
- tsx

## Run locally

1. Install dependencies: `npm install`
2. Add your environment variables in `.env.local`
3. Start dev server: `npm run dev`


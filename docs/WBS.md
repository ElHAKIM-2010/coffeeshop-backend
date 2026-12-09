# Work Breakdown Structure — CoffeeShop

Full-stack: Flutter frontend + Node/Express/TS backend + MySQL (Aiven `defaultdb`).

## 1. Project Initiation
- 1.1 Requirements gathering (kasir coffeeshop sederhana)
- 1.2 Tech stack: Flutter + Node/Express/TS + MySQL Aiven + Vercel
- 1.3 Repo setup: `coffeeshop-backend` + `coffeeshop-flutter`
- 1.4 Env config: `.env`, `.env.example`, `env.ts`

## 2. Database (Aiven `defaultdb`, SSL required)
- 2.1 ERD design: users, categories, menus, orders, order_items, payments
- 2.2 `schema.sql` (no hardcoded DB name, Aiven-compatible)
- 2.3 `seed.sql` (data awal)
- 2.4 DB pool + SSL config (`DB_SSL`, `SSL_CA`, `rejectUnauthorized:false` fallback)

## 3. Backend API (port 3001 local / Vercel prod)
- 3.1 Config + env validation + DB pool
- 3.2 Auth: register, login, JWT
- 3.3 User module
- 3.4 Category module
- 3.5 Menu module
- 3.6 Order module
- 3.7 Order item module
- 3.8 Payment module
- 3.9 Health check (`/api/health`) + error handling

## 4. Frontend (Flutter)
- 4.1 API config: localhost:3001 (dev), Vercel prod URL (prod)
- 4.2 Auth screens: login, register
- 4.3 Menu browse
- 4.4 Order / cart
- 4.5 Payment
- 4.6 Order history

## 5. Testing
- 5.1 Backend API blackbox testing
- 5.2 Frontend UI smoke testing
- 5.3 Aiven DB connectivity test

## 6. Deployment
- 6.1 Vercel project `hakim-web/backend` + env vars
- 6.2 Verify `/api/health`
- 6.3 Flutter prod base URL switch

## 7. Documentation
- 7.1 draw.io diagrams: ERD, Use Case, Activity, Class, Table Schema
- 7.2 README / deployment guide

## 8. GitHub
- 8.1 Push backend + flutter ke GitHub (branch `main`)
- 8.2 Tag release

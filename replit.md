# Chef B Meals - Yacht Catering Pre-Order & Deposit System

## Overview
A luxury yacht catering pre-order system for Chef B Meals that allows guests to select catering packages, customize menu items based on package rules, submit reservation details, preview quotes, and pay a 50% deposit.

## Current State
- **MVP Status**: Complete
- **Database**: PostgreSQL with seeded menu data from Chef B Meals PDF menus
- **Payment**: Stripe integration NOT configured (user skipped setup - placeholder payment flow in place)
- **Email**: Resend integration configured via Replit Connectors for order confirmation emails

## Project Architecture

### Frontend (client/src/)
- **Framework**: React with Vite, TypeScript
- **Styling**: Tailwind CSS with Shadcn UI components
- **State Management**: React Context (OrderContext) for booking flow state
- **Routing**: Wouter
- **Data Fetching**: TanStack React Query

### Backend (server/)
- **Framework**: Express.js
- **Database**: PostgreSQL with Drizzle ORM
- **API**: RESTful endpoints for packages, menu items, upgrades, beverages, orders

### Key Files
- `shared/schema.ts` - Database schema and TypeScript types
- `client/src/context/OrderContext.tsx` - Booking flow state management
- `client/src/components/OrderSummary.tsx` - Guest counter and live pricing summary sidebar
- `client/src/lib/menu-data.ts` - Menu data extracted from PDFs
- `server/storage.ts` - Database operations
- `server/seed.ts` - Initial data seeding
- `server/resend.ts` - Resend email client (Replit Connectors integration)
- `client/src/pages/Admin.tsx` - Admin dashboard for order management

### Assets
- `client/src/assets/logo.avif` - Chef B Meals logo image

## Features

### Booking Flow (5 Steps)
1. **Package Selection** - Choose brunch, dinner, or elevated treats tab
2. **Menu Selection** - Pick items within package limits (enforced) - skipped for treats-only orders
3. **Event Details** - Guest information form
4. **Quote Preview** - Summary with pricing breakdown
5. **Payment** - 50% deposit for packages OR full payment for treats-only (currently simulated)

### Order Types
- **Package Orders**: Brunch or Dinner packages with menu selections, upgrades, beverages - 50% deposit required
- **Treats-Only Orders**: Elevated treats purchased separately without a package - full payment required upfront

### Package Types
**Brunch Packages:**
- Classic Yacht Brunch ($60/person)
- Signature Yacht Brunch ($80/person)
- Ultra-Luxe Yacht Brunch ($100/person)

**Dinner Packages:**
- Small Bites Cocktail Service ($45/person)
- The Coastal Buffet ($65/person)
- The Signature Yacht Buffet ($85/person)
- The Ultra-Luxe Yacht Experience ($110/person)

### Upgrades
- Seafood Brunch Upgrade (+$22/person)
- Seafood Dinner Upgrade (+$28/person)

### Beverages (Brunch only)
- Various wines and cocktails (per bottle/pitcher pricing)

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/packages` | GET | Get all packages (filter by `?menuType=brunch\|dinner`) |
| `/api/menu-items` | GET | Get all menu items (filter by `?menuType=brunch\|dinner`) |
| `/api/upgrades` | GET | Get all upgrades (filter by `?menuType=brunch\|dinner`) |
| `/api/beverages` | GET | Get all beverages (filter by `?menuType=brunch\|dinner`) |
| `/api/orders` | POST | Create new order |
| `/api/orders` | GET | Get all orders |
| `/api/orders/:id` | GET | Get order by ID |
| `/api/orders/:id/confirm` | POST | Confirm order and send confirmation email via Resend |

## Admin Dashboard
- **Route**: `/admin`
- View all orders with search and filter (pending/confirmed)
- Click to expand order details (contact info, pricing, notes)
- "Confirm Order" button sends branded confirmation email to guest via Resend
- Stats: total orders, pending count, deposits collected

## Future Improvements (Not Yet Implemented)
1. **Stripe Payment Integration** - Add real payment processing
2. **Admin Authentication** - Password-protect the admin dashboard
3. **Order Status Tracking** - Track order lifecycle beyond confirmation

## Environment Variables Required
- `DATABASE_URL` - PostgreSQL connection string (auto-configured)
- `SESSION_SECRET` - Session encryption key

### For Payment (Optional - currently skipped)
- `STRIPE_SECRET_KEY` - Stripe secret key
- `STRIPE_PUBLISHABLE_KEY` - Stripe publishable key

### For Email (configured via Replit Connectors)
- Resend API key and from email (managed automatically)

## Design System
- **Colors**: Warm brown/amber primary with teal accents (inspired by Chef B Meals)
- **Typography**: Cormorant Garamond (serif headings), Montserrat (body text)
- **Theme**: Luxury yacht catering with soul & Creole touches

## Running the Project
```bash
npm run dev  # Start development server
npm run db:push  # Push database schema changes
```

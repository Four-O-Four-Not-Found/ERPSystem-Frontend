# WareSense Frontend

`WareSense` is the React and TypeScript frontend for the warehouse, inventory, POS, delivery, supplier, finance, audit, settings, and staff workflows exposed by the backend API.

This repository is the client application. In the current local setup it is aligned to `WareSense.API` at `http://localhost:5257/api`.

## What This Repo Contains

- The application shell, routing, auth gatekeeping, and responsive layout system
- Domain feature modules for inventory, delivery, finance, POS, suppliers, users, settings, dashboard, and audit
- Shared UI primitives and utility components used across the app
- Global styling, theme tokens, and responsive surface styles
- Static assets, manifest files, redirect rules, and import templates
- Supabase schema and seed SQL used by the backend and local data setup scripts
- Root-level scripts for seeding, verification, and API diagnostics

## Stack

| Area | Tools |
| --- | --- |
| UI | React 18, TypeScript, Vite |
| State and data | Redux Toolkit, RTK Query, React Redux |
| Routing | React Router |
| Styling | Tailwind CSS, Emotion, theme tokens, custom layout styles |
| UI primitives | Radix UI, Lucide React, Sonner, Motion |
| Charts and maps | Recharts, Leaflet |
| Forms and inputs | React Hook Form, React Datepicker, input-otp |
| Testing | Vitest, Testing Library, MSW, JSDOM |
| Backing services | Supabase client utilities, backend REST API |

## Repository Map

| Path | Purpose |
| --- | --- |
| `src/app/` | App shell, router, auth provider, loading states, shared layout, shared UI |
| `src/features/` | Domain modules for inventory, finance, POS, delivery, suppliers, users, audit, settings, dashboard |
| `src/core/` | API base layer, hooks, services, types, utilities, theme/context helpers |
| `src/styles/` | Global styles, fonts, and shared theme CSS |
| `public/` | Static assets, PWA icons, redirect rules, CSV import templates |
| `supabase/` | SQL schemas, seed scripts, and Supabase function assets |
| Root scripts | Flow seeding, verification, cleanup, test harnesses, and API diagnostics |

## Runtime Architecture

```mermaid
flowchart TD
    User[User] --> Router[Router and Layout Shell]
    Router --> Guard[Auth and Device Guards]
    Guard --> Page[Feature Page]
    Page --> Query[RTK Query / Feature Hooks]
    Query --> BaseApi[baseApi and API client]
    BaseApi --> Api[VITE_API_URL backend]
    Api --> Db[(PostgreSQL or Supabase-backed database)]
```

## Request Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Frontend UI
    participant Hook as RTK Query hook
    participant API as Backend API
    participant DB as Database

    User->>UI: Open a route or submit an action
    UI->>Hook: Trigger query or mutation
    Hook->>API: HTTP request with auth headers when available
    API->>DB: Read or write data
    DB-->>API: Result
    API-->>Hook: JSON payload
    Hook-->>UI: Cached state, loading state, or error state
    UI-->>User: Updated cards, tables, drawers, and toasts
```

## Login Flow

```mermaid
flowchart TD
    A[Login Screen] --> B[Submit email or staff ID]
    B --> C[POST /staff/login]
    C --> D{Success?}
    D -- Yes --> E[Store token pair for protected requests]
    E --> F[Load protected routes]
    D -- No --> G[Show API error message]
```

Notes:

- The frontend expects lowercase auth response fields such as `token` and `refresh_token`.
- The login screen accepts direct email or staff ID input instead of a staff dropdown.

## Route Map

| Route | Purpose |
| --- | --- |
| `/login` | Authentication entry screen |
| `loading` | Route-level loading state |
| `/` | Dashboard landing page |
| `/pos` | POS terminal workflow |
| `/warehouse` | Inventory check and warehouse access flow |
| `/dispatch` | Delivery dispatch flow |
| `/pending-deliveries` | Pending delivery queue |
| `/delivery-history` | Delivery history view |
| `/admin/inventory` | Inventory management |
| `/admin/suppliers` | Supplier management |
| `/admin/finance` | Finance overview |
| `/admin/users` | User management |
| `/admin/settings` | System settings |
| `/admin/design-system` | Internal design showcase |
| `/profile` | Staff profile screen |

```mermaid
pie title Route groups in the frontend
    "Admin pages" : 6
    "Operational pages" : 5
    "Auth and bootstrap" : 2
    "Shell dashboard and profile" : 3
```

## Feature Areas

| Feature | Coverage |
| --- | --- |
| Dashboard | KPI cards, alerts, activity feeds, charts, and operational summaries |
| Inventory | Warehouse management, product registry, restock requests, history, and map views |
| Delivery | Delivery boards, pending and completed delivery flows, dispatch support |
| Finance | Transactions, sales views, expense tracking, and finance charts |
| POS | Order capture, cart, payment, void flows, and delivery-aware sales handling |
| Suppliers | Supplier registry, purchase order boards, detail drawers, and communication surfaces |
| Users | Staff administration and create, edit, deactivate, and credential workflows |
| Audit | Audit log browsing and per-record detail drawers |
| Settings | Backend-backed system settings |

## Shared UI And Support Code

- `src/app/components/ui/` contains the shared component library used across the app shell and feature modules
- `src/app/components/layout/` contains responsive shell pieces, device guards, and page layouts
- `src/core/services/` contains feature services and testable business helpers
- `src/core/api/` contains the base API client, pagination helpers, and API config
- `src/core/utils/` contains auth, persistence, and sanitization helpers
- `src/core/types/` contains shared TypeScript models for the domain areas

## Environment

Create a `.env` file in the repo root:

```env
VITE_API_URL=http://localhost:5257/api
```

Notes:

- The repository already includes mode-specific env files for local and remote workflows.
- If you point the frontend at another backend, endpoint compatibility may differ.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the default Vite dev server |
| `npm run local` | Start Vite with the `localdev` mode |
| `npm run live` | Start Vite with the `remote` mode |
| `npm run build` | Produce a production bundle |
| `npm test` | Run the Vitest suite |
| `npm run test:live:deployed` | Run deployed API persistence checks |
| `npm run test:live:comprehensive` | Run the comprehensive live flow checks |
| `npm run test:backup:comprehensive` | Run the backup-focused comprehensive check |
| `npm run seed:flow` | Seed flow data for local testing |
| `npm run seed:flow:cleanup` | Remove flow seed data |

Focused test example:

```bash
npx vitest run src/test/ApiSmoke.test.ts
```

## API Contracts

The frontend currently expects the following response patterns from the backend.

### Pagination

```json
{
  "data": [],
  "page_number": 1,
  "page_size": 20,
  "total_records": 100,
  "total_pages": 5
}
```

### Error Response

```json
{
  "code": "invalid_credentials",
  "message": "Invalid email or password.",
  "details": null,
  "trace_id": "..."
}
```

### Main Endpoint Families

- Auth: `POST /staff/login`, `POST /staff/refresh`, `POST /staff/logout` when implemented
- Users: `GET /users`, `POST /users`, `PUT /users/{id}`, `PATCH /users/{id}`
- Products and inventory: `GET /products`, `POST /products`, `PUT /products/{id}`, `GET /inventories`, `GET /warehouses`, `POST /warehouses`, `PUT /warehouses/{id}`
- Restocking: `GET /restockrequests`, `POST /restockrequests`, and the backend status update route
- Delivery: `GET /deliveries`
- Finance: `GET /transactions`, `GET /expenses`
- Suppliers and purchasing: `GET /suppliers`, `GET /purchaseorders`, `POST /purchaseorders`
- Audit: `GET /auditlogs`, `GET /auditlogs/{id}`
- Dashboard: `GET /dashboard/summary`
- Settings: `GET /settings`, `PUT /settings/{key}`

## Styling And Responsive Rules

- The app uses semantic theme tokens for shared surfaces instead of hardcoded one-off colors
- Mobile surfaces prioritize action-critical data and compact summaries
- Tablet layouts bridge the gap between compact mobile views and dense desktop tables
- Deep ledgers and wide tables remain desktop-first, with drawers and summaries used for drill-down

## Testing And Verification

| Area | Coverage |
| --- | --- |
| API smoke | `src/test/ApiSmoke.test.ts` |
| Comprehensive business flow | `src/test/ComprehensiveBusinessFlow.test.ts` |
| Inventory creation | `src/test/InventoryCreationFlow.test.ts` |
| Mutation flow | `src/test/MutationFlow.test.ts` |
| System sync | `src/test/SystemSync.test.ts` |
| Feature-level POS coverage | `src/features/pos/components/QuantityModalV3.test.tsx` |

Recommended checks after a meaningful integration change:

- Login still works
- Protected routes still render
- Dashboard data still loads
- Inventory, delivery, finance, POS, suppliers, users, audit, and settings pages still load
- Light and dark theme contrast is still readable
- Phone and tablet layouts still remain usable
- `npm run build` passes

## Database And Supabase Assets

- `supabase/` holds schema and seed SQL for the warehouse, orders, products, staff, and related data sets
- `supabase/functions/send-welcome-email/` contains the Supabase function used for welcome email delivery
- `public/product_import_template.csv` and `public/products_import_template.csv` are import templates for bulk product data workflows

## Deployment And Hosting Notes

- `public/_redirects` supports SPA fallback hosting
- `staticwebapp.config.json` and `vercel.json` are present for deployment adapters
- `npm run build` outputs the production bundle into `dist/`

## Known Integration Notes

- The frontend is tightly coupled to the backend contract, especially for auth, pagination, and error shapes
- `src/app/routes.tsx` uses route guards and lazy loading, so route-level regressions usually show up as loading or access issues first
- Seed credentials and environment-specific URLs are suitable for local or development use only

# WareSense Frontend

WareSense is a React and TypeScript frontend for warehouse, inventory, delivery, finance, POS, supplier, audit, settings, and staff administration workflows. It consumes a .NET REST API configured through `VITE_API_URL`, uses Redux Toolkit plus RTK Query for data access, and renders a responsive admin experience across desktop, tablet, and phone.

This repository is the client application. In the current local setup it is aligned to `WareSense.API` at `https://localhost:7259/api`.

## What This App Uses

- React 18
- TypeScript
- Vite
- Redux Toolkit
- RTK Query
- React Router
- Tailwind CSS
- Emotion
- Radix UI primitives
- Motion
- Lucide React
- Recharts
- React Hook Form
- Sonner
- Leaflet
- Vitest
- Testing Library
- MSW

## Prerequisites

- Node.js 20+
- npm 10+
- A running backend API
- A PostgreSQL or Supabase-backed database behind the backend
- Local HTTPS support for the backend if using `https://localhost:7259`

## Environment

Create `.env` in the repo root:

```env
VITE_API_URL=https://localhost:7259/api
```

Important:

- The current frontend contract in this README assumes `WareSense.API`.
- If you point the frontend to another backend, endpoint compatibility may differ.

## Install, Run, Build, Test

```bash
npm install
npm run dev
```

```bash
npm run build
npm test
```

Focused test example:

```bash
npx vitest run src/test/ApiSmoke.test.ts
```

## High-Level Architecture

```mermaid
flowchart TD
    U[User] --> UI[Routes and Feature Pages]
    UI --> RTK[RTK Query Hooks]
    RTK --> BASE[baseApi]
    BASE --> API[WareSense.API]
    API --> DB[(PostgreSQL / Supabase)]
```

## Request And Data Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Frontend UI
    participant Hook as RTK Query Hook
    participant API as WareSense.API
    participant DB as Database

    User->>UI: Open page or submit action
    UI->>Hook: Trigger query or mutation
    Hook->>API: HTTP request
    API->>DB: Read or write
    DB-->>API: Result
    API-->>Hook: JSON payload
    Hook-->>UI: Cached state and data
    UI-->>User: Updated cards, tables, drawers, toasts
```

## Authentication Flow

```mermaid
flowchart TD
    A[Login Screen] --> B[POST /staff/login]
    B --> C{Success}
    C -- Yes --> D[Store token for protected requests]
    D --> E[Load protected features]
    C -- No --> F[Show API error message]
```

Notes:

- The frontend now expects lowercase auth response fields: `token` and `refresh_token`.
- The login page now accepts direct email or staff ID input instead of a staff dropdown.

## Project Structure

```text
src/
  app/        auth, routes, shell, shared UI
  core/       API base layer, utilities, services, shared types
  features/   domain modules such as inventory, delivery, finance, pos, suppliers, users, settings, audit
  styles/     shared styling primitives
public/       static assets
supabase/     SQL and seed assets
```

Feature module pattern:

- `api/`: RTK Query endpoint definitions
- `components/`: feature-local UI
- `hooks/`: feature-local logic
- `pages/`: route-level screens
- `redux/`: client-only feature state when needed

## Main Functional Areas

- Dashboard
  - executive/admin overview
  - KPI cards
  - inventory pressure and recent transactions
- Inventory
  - warehouses
  - product registry
  - restock requests
  - inventory history and audit access
- Delivery
  - fulfillment desk
  - logistics hotspot map
  - fleet oversight
- Finance
  - transaction and expense visibility
  - operational finance displays
- POS
  - sales and order execution workflows
- Suppliers
  - supplier management
  - purchase order surfaces
- Users
  - staff administration
  - account status and role-sensitive actions
- Audit
  - audit log browsing
  - per-record detail drawer
- Settings
  - backend-persisted system settings

## Backend Compatibility Work Already Done

This frontend has already been aligned to the current backend in several important places:

- Login no longer fetches protected staff lists before authentication.
- Auth parsing now matches the backend’s standardized lowercase response fields.
- Settings now calls real backend endpoints instead of frontend mock data.
- Audit now uses real backend routes instead of nonexistent `/audit-logs` paths.
- Major list endpoints now consume paginated backend responses.

## Endpoint Map Used By The Frontend

These are the main backend routes the frontend expects in the current local integration.

### Auth

- `POST /staff/login`
- `POST /staff/refresh`
- `POST /staff/logout` when implemented by the active backend

### Users

- `GET /users`
- `GET /users/{id}`
- `POST /users`
- `PUT /users/{id}`
- `PATCH /users/{id}` where the active feature uses partial update behavior

### Products, Inventory, Warehouses

- `GET /products`
- `POST /products`
- `PUT /products/{id}`
- `GET /inventories`
- `GET /warehouses`
- `POST /warehouses`
- `PUT /warehouses/{id}`
- `GET /restockrequests`
- `POST /restockrequests`
- status update route for restock requests as implemented by the backend

### Deliveries

- `GET /deliveries`

### Finance

- `GET /transactions`
- `GET /expenses`

### Suppliers And Purchasing

- `GET /suppliers`
- `GET /purchaseorders`
- `POST /purchaseorders`

### Audit

- `GET /auditlogs?page_number=&page_size=&table_name=&user_id=`
- `GET /auditlogs/{id}`

### Dashboard

- `GET /dashboard/summary`
- some dashboard cards are composed from multiple resources when no single aggregate endpoint exists

### Settings

- `GET /settings`
- `PUT /settings/{key}`

## Pagination Contract

Several frontend tables now expect this paginated response shape:

```json
{
	"data": [],
	"page_number": 1,
	"page_size": 20,
	"total_records": 100,
	"total_pages": 5
}
```

This should remain the default contract for list endpoints.

## Error Contract

The frontend now expects structured error responses in this shape:

```json
{
	"code": "invalid_credentials",
	"message": "Invalid email or password.",
	"details": null,
	"trace_id": "..."
}
```

## Responsive Admin Display Plan

This is the intended strategy for showing admin data, especially on phones:

1. Show action-critical information first.
2. Prefer KPI cards and compact briefs on phone instead of wide tables.
3. Limit mobile previews to a small number of records.
4. Use tablet as the bridge layout with two-column sections.
5. Keep deep ledgers and dense tables as tablet and desktop primary surfaces.
6. Use progressive disclosure from summary card to detail page or drawer.
7. Preserve high contrast for key metrics in both light and dark mode.

## Theme And Contrast Rules

Current UI direction:

- use semantic tokens like `text-foreground`, `text-mutedForeground`, `bg-card`, `bg-background`, `border-border`, `text-primary`
- avoid hardcoded light-only shared admin surfaces
- preserve strong text/background contrast in both light and dark mode
- keep loading, empty, and error states readable across themes

Recent consistency cleanup covered:

- dashboard admin view
- finance displays
- user management status and audit displays
- deliveries admin page
- shared `DataTable`
- shared `RightDrawer`
- inventory valuation display and warehouse controls

## Database Notes

The frontend depends on backend schema alignment even though it does not run migrations itself.

Completed backend migration work relevant to this frontend:

- Supabase migration applied successfully for settings support
- migration name: `20260421230314_AddSystemSettings`
- this enabled the backend-backed settings feature used by the frontend

## Verification Checklist

After a meaningful frontend or backend integration change, verify:

- login works
- protected routes load
- dashboard data renders
- inventory pages load
- delivery admin pages load
- audit list and drawer work
- settings load and update
- light mode remains readable
- dark mode remains readable
- phone layout remains usable
- tablet layout remains usable
- `npm run build` passes

## Development Guidance

- use `@/` path aliases where appropriate
- keep TypeScript strict
- keep feature code inside its feature folder
- prefer semantic theme classes over hardcoded utility colors for shared admin surfaces
- do not commit secrets

## Known Reality

This app is now materially better aligned with `WareSense.API`, but frontend stability still depends on backend completeness. If you extend the system, keep the frontend and backend contracts synchronized instead of layering more compatibility shims.

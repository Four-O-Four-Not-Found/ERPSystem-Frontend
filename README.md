# WareSense

WareSense is a browser-based system for warehouse work, point-of-sale sales, delivery tracking, supplier handling, finance, and staff management.

This README is written for non-technical readers. It explains what the app uses, who can do what, and how information moves through the system.

## What WareSense Does

WareSense helps staff do everyday business tasks in one place:

- sell products at the counter
- check stock in the warehouse
- track deliveries
- manage suppliers and purchase orders
- view finance and transaction records
- manage staff accounts
- send reports and exports

## Tech Stack

This is the main stack behind the app:

- `Frontend`: React, TypeScript, Vite
- `Routing`: React Router
- `State management`: Redux Toolkit, React Redux, RTK Query
- `Styling`: Tailwind CSS, Emotion, Next Themes
- `UI components`: Radix UI, Lucide React, Font Awesome, Sonner, Motion
- `Charts and dashboards`: Recharts
- `Maps`: Leaflet
- `Forms`: React Hook Form, React Datepicker, input-otp
- `Reports`: jsPDF, jspdf-autotable
- `Validation and cleanup`: DOMPurify, date-fns
- `Drag and drop`: react-dnd
- `Layout tools`: react-resizable-panels, react-slick, embla-carousel-react
- `Testing`: Vitest, Testing Library, MSW, JSDOM
- `Backend connection`: RTK Query and fetch-based API helpers
- `Database support`: PostgreSQL, Supabase client, Supabase SQL and Edge Functions

## Technologies Used

These are the main technologies found in this repo. Each one has a simple job:

| Technology | Simple explanation |
| --- | --- |
| React | Builds the screen you see in the browser. |
| TypeScript | Adds safer typing so mistakes are caught earlier. |
| Vite | Starts the app locally and builds it for production. |
| React Router | Moves staff between pages without reloading the whole app. |
| Redux Toolkit | Stores shared app data in one place. |
| RTK Query | Talks to the backend and keeps server data up to date. |
| React Redux | Connects the UI to the shared data store. |
| Tailwind CSS | Provides fast utility styles for layout and spacing. |
| Emotion | Lets the app style components with JavaScript. |
| Radix UI | Supplies ready-made building blocks like dialogs, tabs, popovers, and menus. |
| Lucide React | Icon set used across the interface. |
| Font Awesome | Another icon set used in navigation and buttons. |
| Sonner | Shows toast notifications like success and error messages. |
| Motion | Adds smooth animations and transitions. |
| Next Themes | Helps the app switch and remember theme settings. |
| Recharts | Draws charts and graphs for finance and dashboard screens. |
| Leaflet | Shows maps for delivery and warehouse location views. |
| React Hook Form | Handles form inputs with less code. |
| React Datepicker | Lets staff pick dates easily. |
| input-otp | Used for one-time code style input fields. |
| cmdk | Powers the command palette. |
| jsPDF and jspdf-autotable | Create downloadable PDF reports. |
| DOMPurify | Cleans text input to reduce unsafe content. |
| date-fns | Helps format and handle dates. |
| react-dnd | Supports drag-and-drop interactions. |
| react-resizable-panels | Lets some layouts be resized. |
| react-slick and embla-carousel-react | Support carousel and slider views. |
| html5-qrcode | Supports QR code scanning. |
| canvas-confetti | Adds celebration effects after successful actions. |
| clsx, class-variance-authority, tailwind-merge | Help build consistent component styles. |
| pg | PostgreSQL client used by local tooling and backend-related scripts. |
| Supabase client | Used for the welcome email function and configuration checks. |
| PostgreSQL | The database style used by the backend data model. |
| Vitest | Runs the automated tests. |
| Testing Library | Tests how the UI behaves from a user point of view. |
| MSW | Mocks backend responses during tests. |
| JSDOM | Gives the tests a browser-like environment. |

### Backend and database support files

The repo also includes backend-support assets:

- `supabase/*.sql` for database schemas and seed data
- `supabase/functions/send-welcome-email/` for the welcome email function
- root scripts for seeding, checking, and verifying data

## Folder Map

| Path | What it contains |
| --- | --- |
| `src/app/` | App shell, login, routing, layout, and shared UI |
| `src/features/` | Business areas such as POS, inventory, finance, suppliers, users, deliveries, settings, dashboard, and audit |
| `src/core/` | Shared API code, hooks, services, utilities, types, and theme helpers |
| `src/styles/` | Global styles and theme files |
| `public/` | Static files and import assets |
| `supabase/` | SQL schema files, seed files, and Supabase function code |
| Root scripts | Seed, verify, and diagnostics scripts |

## Staff Roles

WareSense uses four staff roles:

- `admin`
- `cashier`
- `inventory_manager`
- `logistics`

Some screens also change based on the device being used.

## How Each Role Works

### 1) Admin

Admins have the widest access. They can view the dashboard and use almost every part of the system.

```mermaid
flowchart TD
    A[Admin logs in] --> B[Dashboard]
    B --> C[Inventory management]
    B --> D[Supplier management]
    B --> E[Finance and reports]
    B --> F[Staff management]
    B --> G[System settings]
    B --> H[POS terminal]
    B --> I[Warehouse and dispatch tools]
    C --> J[Changes are saved to the backend]
    D --> J
    E --> J
    F --> J
    G --> J
    H --> J
    I --> J
```

Admin rules:

- can open the dashboard
- can manage inventory, suppliers, finance, users, and settings
- can use POS, warehouse, and dispatch tools
- does not need to use the time-in gate

### 2) Cashier

Cashiers mainly work on sales.

```mermaid
flowchart TD
    A[Cashier logs in] --> B[Time in first]
    B --> C[POS terminal]
    C --> D[Add items to cart]
    D --> E[Take payment]
    E --> F[Order is saved]
    F --> G[Receipt and history update]
    G --> H[Profile page if needed]
```

Cashier rules:

- can use POS
- can open POS history
- can open the transaction history page that is shared with finance reports
- can open their profile page
- cannot open inventory management
- cannot open supplier management
- cannot open finance pages
- cannot open staff management
- cannot open system settings
- cannot open delivery dispatch pages
- must time in before using the system
- notifications are hidden in the main shell to keep the screen simpler

### 3) Inventory Manager

Inventory managers handle stock, warehouses, and supplier-related work.

```mermaid
flowchart TD
    A[Inventory manager logs in] --> B[Time in first]
    B --> C[Inventory page]
    C --> D[Check stock levels]
    C --> E[Create or review restock requests]
    C --> F[Open supplier work]
    C --> G[Use warehouse and dispatch tools]
    C --> H[Open POS if needed]
    D --> I[Backend updates stock records]
    E --> I
    F --> I
    G --> I
    H --> I
```

Inventory manager rules:

- can open the dashboard
- can manage inventory
- can manage suppliers
- can see transaction history
- can use warehouse check pages
- can use dispatch tools
- can use POS and POS history
- cannot open finance pages
- cannot open staff management
- cannot open system settings
- must time in before using the system

### 4) Logistics

Logistics staff mainly follow deliveries.

```mermaid
flowchart TD
    A[Logistics staff logs in] --> B[Time in first]
    B --> C[Pending deliveries]
    C --> D[Update delivery status]
    D --> E[Delivery history]
    E --> F[Profile page if needed]
```

Logistics rules:

- can open pending deliveries
- can open delivery history
- can open their profile page
- cannot open dashboard
- cannot open POS
- cannot open inventory management
- cannot open suppliers
- cannot open finance
- cannot open staff management
- cannot open system settings
- must time in before using the system

## Extra Access Rules

### Time-in gate

Non-admin staff must clock in before they can work. The app records a timestamp and, when available, location details for compliance.

### Device-based screens

Some pages automatically choose the best layout for the device:

- warehouse tools can show a desktop or mobile version
- delivery tools can show an admin view or a delivery-board view depending on the role
- if a page is opened on the wrong type of device, the app shows a lock screen instead of the page

## How Data Moves To The Backend

Most screens follow the same path:

```mermaid
sequenceDiagram
    participant Staff as Staff member
    participant Screen as WareSense screen
    participant Query as RTK Query / API helper
    participant API as Backend API
    participant DB as Database

    Staff->>Screen: Clicks a button or submits a form
    Screen->>Query: Ask for data or save changes
    Query->>API: Send HTTP request
    API->>DB: Read or update records
    DB-->>API: Return the result
    API-->>Query: Send JSON response
    Query-->>Screen: Refresh the page data
    Screen-->>Staff: Show updated tables, cards, or messages
```

### What happens during login

```mermaid
flowchart TD
    A[Enter email or staff ID + password] --> B[Send login request]
    B --> C{Backend accepts it?}
    C -- Yes --> D[Receive access token and staff details]
    D --> E[Open the correct role page]
    C -- No --> F[Show a login error]
```

Login behavior:

- the app tries `auth/login` first and falls back to `staff/login` if needed
- if login succeeds, the app keeps the access token in memory and browser storage so later requests can use it
- if the access token expires, the app tries to refresh the session automatically
- if refresh fails, the user is sent back to the login screen

### Staff creation flow

When an admin creates a new staff account:

```mermaid
flowchart TD
    A[Admin fills out staff form] --> B[Backend creates staff record]
    B --> C[Supabase welcome email function runs]
    C --> D[New staff receives login details]
```

This part uses:

- the main backend API for the staff record
- Supabase Edge Function `send-welcome-email` for the email message

## Main Pages

| Page | What it is for |
| --- | --- |
| `/login` | Sign in screen |
| `/` | Dashboard |
| `/pos` | Sales terminal |
| `/pos-history` | Past POS transactions |
| `/warehouse` | Warehouse checking flow |
| `/dispatch` | Delivery dispatch flow |
| `/pending-deliveries` | Delivery queue for logistics |
| `/delivery-history` | Completed and past deliveries |
| `/admin/inventory` | Inventory management |
| `/admin/suppliers` | Supplier management |
| `/admin/finance` | Finance overview and reports |
| `/admin/users` | Staff management |
| `/admin/settings` | System settings |
| `/profile` | Personal staff profile |

## Setup

### Environment variables

Create a `.env` file in the repo root. The most important values are:

```env
VITE_API_URL=http://localhost:5257/api
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_key
```

The repo also includes mode-specific env files for local and remote use.

### Run the app

```bash
npm install
npm run dev
```

Other useful scripts:

| Script | What it does |
| --- | --- |
| `npm run build` | Builds the app for production |
| `npm test` | Runs the test suite |
| `npm run local` | Runs Vite in local mode |
| `npm run live` | Runs Vite in remote mode |
| `npm run seed:flow` | Seeds sample flow data |
| `npm run seed:flow:cleanup` | Removes flow seed data |
| `npm run test:live:deployed` | Checks the deployed API behavior |
| `npm run test:live:comprehensive` | Runs a full business-flow check |
| `npm run test:backup:comprehensive` | Runs the backup-focused check |

## Testing

The project uses automated tests for:

- login and routing
- inventory changes
- POS flows
- finance and transaction behavior
- sync and backend integration checks

## Plain-English Summary

If you only want the short version:

- WareSense is a staff web app for selling, tracking stock, managing deliveries, and handling business records
- React and TypeScript build the interface
- RTK Query sends data to the backend and brings results back to the screen
- Supabase is used for the welcome email function and database support files
- four roles exist: admin, cashier, inventory manager, and logistics
- each role only sees the pages that match its job
- non-admin staff must time in before working
- the app keeps trying to stay connected by refreshing expired sessions automatically

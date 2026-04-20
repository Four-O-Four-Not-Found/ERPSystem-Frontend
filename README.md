# 💎 WareSense ERP Frontend - High-Fidelity Dashboard

A premium React-based dashboard engineered for high-performance enterprise resource planning. Built with a focus on speed, micro-interactions, and a state-of-the-art developer experience using Vite 6 and RTK Query.

## 🛠️ Technology Stack

- **Framework**: [React 18.3](https://react.dev/) with [Vite 6](https://vitejs.dev/)
- **State Management**: [Redux Toolkit](https://redux-toolkit.js.org/) (RTK Query for API orchestration)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/) & [Motion](https://motion.dev/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/) & [Shadcn UI](https://ui.shadcn.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **API Communication**: Centralized RTK Query `baseApi` with JWT middleware.

---

## 📚 Frontend Package Glossary

A detailed breakdown of the core libraries that power the WareSense experience.

### 🧠 State & Data Orchestration

| Package                   | Why it exists                                             | Impact on System                                                                                                       |
| :------------------------ | :-------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------- |
| **@reduxjs/toolkit**      | The modern standard for Redux development.                | Eliminates boilerplate and provides centralized management for all system-wide data.                                   |
| **RTK Query**             | Advanced data fetching and caching tool built into Redux. | Handles all server synchronization, background polling, and cache invalidation. Keeps the UI in sync with the backend. |
| **@supabase/supabase-js** | Direct client for Supabase services.                      | Powers the rapid authentication flow and provides real-time database capabilities.                                     |

### 🎨 UI Foundation & Aesthetics

| Package                 | Why it exists                                  | Impact on System                                                                                         |
| :---------------------- | :--------------------------------------------- | :------------------------------------------------------------------------------------------------------- |
| **Tailwind CSS 4**      | Next-generation utility-first CSS framework.   | Ensures extremely fast layout development and a consistent, responsive design system.                    |
| **Radix UI Primitives** | Unstyled, accessible UI components (Headless). | Handles complex interactions like keyboard focus and ARIA attributes for modals, dropdowns, and selects. |
| **Framer Motion**       | Industry-leading animation library.            | Provides smooth, high-fidelity transitions between states, making the dashboard feel premium and alive.  |
| **Lucide React**        | Modern, lightweight icon system.               | Ensures visual consistency and intuitive navigation across all administrative hubs.                      |

### 🛠️ Specialized Logic & Tools

| Package               | Why it exists                         | Impact on System                                                                                       |
| :-------------------- | :------------------------------------ | :----------------------------------------------------------------------------------------------------- |
| **html5-qrcode**      | High-performance barcode/QR scanning. | Turns any staff member's mobile camera into a professional warehouse scanner directly in-browser.      |
| **Recharts**          | Composability-focused SVG charting.   | Visualizes massive datasets into actionable P&L, Inventory Health, and Sales charts for management.    |
| **jspdf / autotable** | Client-side PDF generation.           | Allows staff to export receipts, purchase orders, and financial reports instantly without server load. |
| **Leaflet**           | Interactive mapping library.          | Used for visualizing warehouse locations and delivery routes in the logistics dashboard.               |
| **react-hook-form**   | Performant, flexible form validation. | Manages complex inventory and procurement inputs with minimal re-renders and robust error handling.    |

---

## 🗺️ Website Flow / User Journey

The operational loop designed for efficiency and high-speed enterprise management.

```mermaid
graph TD
    Start((Start)) --> Auth{Authenticated?}
    Auth -- No --> Login[Login Screen]
    Login --> Credentials[Select Staff ID & Password]
    Credentials --> Auth
    Auth -- Yes --> Dash[Executive Dashboard]

    Dash --> Hubs{Primary Domain Hubs}
    Dash --> QuickActions[Quick Inventory Check / POS]

    Hubs --> Inv[Inventory Hub]
    Hubs --> POS[POS / Transaction Hub]
    Hubs --> Fin[Finance / Intelligence Hub]
    Hubs --> Sup[Supplier / Procurement Hub]

    Inv --> InvActions[Multi-Warehouse Search, Restock, Audits]
    POS --> POSActions[Real-time Sales, Invoicing, Voids]
    Fin --> FinActions[P&L Analysis, AP/AR, Growth Metrics]

    InvActions --> Dash
    POSActions --> Dash
    FinActions --> Dash
```

## 🏛️ System Architecture

### Relationship Diagram

The frontend is organized into modular feature domains to ensure scalability.

```mermaid
graph LR
    App[App.tsx - Provider & Core] --> Routes[Routes Configuration]
    Routes --> Features[Feature-Based Modules]

    subgraph Features
        Inventory[Inventory Management]
        POS[Point of Sale]
        Finance[Financial Reporting]
        Suppliers[Supplier Relations]
    end

    Features --> Store[Redux Store / RTK Query]
    Store --> Backend[WareSense .NET API]
```

### Data Flow Diagram

The lifecycle of a data request within the application.

```mermaid
graph TD
    User((User Interaction)) -- Triggers --> View[React Component]
    View -- Calls Hook --> Hook[RTK Query auto-generated hook]
    Hook -- Initiates --> RTK[RTK Query Lifecycle]
    RTK -- HTTP Request --> API[ .NET Backend ]
    API -- JSON Response --> RTK
    RTK -- Normalizes & Caches --> Store[Redux Store]
    Store -- Reactive Selection --> View
    View -- Re-renders --> User
```

---

## 📋 Pre-run Checklist

1. **Node.js**: Ensure you have [Node.js 20+](https://nodejs.org/) installed.
2. **Backend API**: Ensure the [WareSense API](file:///c:/Users/Lenovo/source/repos/ERPSystem-API) is running.
3. **Environment Setup**: Create a `.env` file in the root directory.

---

## 🚀 Getting Started

### 1. Configure Environment

Add the following to your `.env`:

```env
# The URL of your running .NET API
VITE_API_URL=https://localhost:[YOUR_PORT]/api

# Supabase details for Authentication
VITE_SUPABASE_URL=https://[YOUR_PROJECT].supabase.co
VITE_SUPABASE_ANON_KEY=[YOUR_ANON_KEY]
```

### 2. Installation

```bash
npm install
```

### 3. Development

```bash
npm run dev
```

The application will be served at `http://localhost:5173`.

---

## 📂 Feature Structure

Each feature in `src/features/` follows a standard pattern:

- `components/`: Pure UI components.
- `hooks/`: Domain-specific logic hooks.
- `pages/`: Main route entries.
- `redux/`: API slices and local state.
- `services/`: (Optional) Manual Fetch/Supabase helper logic.

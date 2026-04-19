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
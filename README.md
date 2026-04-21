# 💎 WareSense ERP Frontend - High-Fidelity Enterprise Dashboard

A premium, high-performance React dashboard engineered for enterprise resource planning. This repository contains the **Website (Client Layer)** of the WareSense ecosystem, focusing on rapid data visualization, secure session management, and a state-of-the-art "Matte Water Morphism" user experience.

---

## 🏗️ Full-Stack Integration (Website ↔ API ↔ Database)

The frontend acts as a reactive consumer of the WareSense .NET API. It maintains high-velocity synchronization with the PostgreSQL database through optimized RTK Query lifecycles and secure session handling.

```mermaid
graph TD
    User((User)) -- Interacts --> UI[React Components]
    UI -- Calls Trigger --> Hook[RTK Query Hooks]
    
    subgraph Frontend_Logic [Client Engine]
        Hook --> Store[Redux Store]
        Store -- Auth Token --> API_Layer[baseApi Middleware]
    end

    API_Layer -- Fetch / REST --> Backend[Azure .NET API]
    Backend -- Persistence --> DB[(PostgreSQL)]
```

---

## 🛠️ Technology Stack

### ⚡ Core Engine
- **Framework**: [React 18.3](https://react.dev/) / [TypeScript 6](https://www.typescriptlang.org/)
- **Build System**: [Vite 6](https://vitejs.dev/) with absolute path aliasing.
- **State Management**: [Redux Toolkit](https://redux-toolkit.js.org/) (Global State + RTK Query).

### 🎨 Visual Language
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Animations**: [Motion](https://motion.dev/) (formerly Framer Motion) for micro-interactions.
- **Componentry**: [Radix UI](https://www.radix-ui.com/) Primitives for accessible, headless components.
- **Iconography**: [Lucide React](https://lucide.dev/).

### 📊 Data & Analytics
- **Visualization**: [Recharts](https://recharts.org/) for atomic P&L and Inventory Health charts.
- **Forms**: [React Hook Form](https://react-hook-form.com/) for optimized input management.

---

## 🛡️ Security & Session Management

The application implements a **Private Session & Memory-Only Token** security model to ensure maximum security against XSS/CSRF:

1.  **Strict Isolation**: Sensitive JWT tokens are stored strictly in memory (`memoryToken`).
2.  **Silent Refresh**: When a `401 Unauthorized` is detected, the `baseApi` middleware automatically attempts a silent refresh via the `/api/staff/refresh` endpoint using secure HttpOnly cookies.
3.  **Automatic Redirection**: If a refresh fails, the application purges local state and redirects the user to the `/login` screen.

---

## 📂 Modular Feature Architecture

The codebase is organized into domain-driven features located in `src/features/`. Each feature following this pattern:

| Folder | Responsibility |
| :--- | :--- |
| **`api/`** | RTK Query slice definitions and backend endpoint mappings. |
| **`components/`** | Presentation and UI components specific to the domain. |
| **`hooks/`** | Reusable domain logic (e.g., `useInventoryStatistics`). |
| **`pages/`** | Main route entries and layout wrappers. |
| **`redux/`** | Client-side only state (UISlices, filtering state, etc.). |

---

## 🚀 Getting Started

### 1. Requirements
- **Node.js**: 20+ (LTS recommended)
- **Backend**: The [WareSense API](file:///c:/Users/Lenovo/source/repos/ERPSystem-API) must be running.

### 2. Configure Environment
Create a `.env` in the root directory:
```env
# The URL of your running .NET API
VITE_API_URL=https://waresense-fcfvgzhgfxf3evd3.eastasia-01.azurewebsites.net/api
```

### 3. Execution
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be served at `http://localhost:5173`. Access the Executive Dashboard by navigating to the root path `/`.

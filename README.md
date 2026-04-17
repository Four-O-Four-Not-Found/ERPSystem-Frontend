# ERPSystem Frontend - Modern High-Fidelity ERP Dashboard

A premium React-based dashboard designed for enterprise resource planning. This frontend is engineered for speed, responsiveness, and a superior user experience, connected directly to a high-performance ASP.NET Core API.

## 💎 Design Philosophy

- **Premium Aesthetics**: Glassmorphism, subtle micro-animations, and a professional HSL-based color palette.
- **Micro-Interactions**: Real-time total indicators, smooth modal transitions, and responsive data tables.
- **Modern Typography**: Powered by **Outfit** and **Inter** for maximum readability.

## 🚀 Technology Stack

- **Framework**: React 18 with Vite
- **State Management**: Redux Toolkit (Thunks for Async API flow)
- **Styling**: Vanilla CSS with TailwindCSS integration
- **Icons**: Lucide React
- **API Communication**: Dedicated `apiClient` using native `fetch` with JWT middleware

## 📂 Process & File Mapping

### 📦 Inventory Management
Manages product listings, stock levels, and supplier-linked restocking.
- **Main View**: `src/features/inventory/pages/InventoryPage.tsx`
- **Logic Hook**: `useInventoryPage.ts`
- **Restock Flow**: Triggered in `InventoryTable.tsx` -> Opens `RestockModal.tsx` -> Calls `restockFromSupplierAction`.
- **Backend Sync**: Hits `/api/inventory` and `/api/suppliers/{id}/restock`.

### 🛒 Point of Sale (POS)
A real-time interface for processing sales and tracking order history.
- **Main View**: `src/features/pos/pages/POSPage.tsx`
- **Cart Logic**: Managed in `posSlice.ts` and `usePOSPage.ts`.
- **Backend Sync**: Finalizes transactions via `/api/pos/transaction`.

### 🏦 Finance & Expenses
Tracks company-wide expenses and financial reporting.
- **Data Flow**: `financeService.ts` -> `financeSlice.ts`.
- **Backend Sync**: Synchronizes with `/api/finance/expenses`.

### 🤝 Supplier Management
Directory of suppliers linked back to the Inventory restock system.
- **Services**: `supplierService.ts` used for fetching profiles and sending RESTOCK via SMS.

---

## 🛠️ Architecture

### Generic API Client
A custom-built [apiClient.ts](file:///c:/Users/Lenovo/source/repos/ERPSystem-Frontend2/src/core/api/apiClient.ts) encapsulates:
- Base URL configuration via `.env`.
- Automatic JWT token injection from `localStorage`.
- Unified error handling and response parsing.

### Feature-Based Structure
The project is organized by features (e.g., `inventory`, `pos`, `finance`), each containing its own:
- `components/`: UI-specific atoms and molecules.
- `hooks/`: Functional logic and state orchestration.
- `redux/`: State slices and async thunks.

---

## 🏁 Getting Started

### 1. Environment Setup
Create a `.env` file in the root directory. This project requires two main variables to function correctly:

```env
# The URL of your running ASP.NET Core API (include the /api prefix)
VITE_API_URL=https://localhost:7149/api

# The URL of your Supabase project dashboard
VITE_SUPABASE_URL=https://rdrgznhuctlcrhnkfmwq.supabase.co
```

### 2. Installation
```bash
npm install
```

### 3. Development
```bash
npm run dev
```
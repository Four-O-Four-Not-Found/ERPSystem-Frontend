import { createBrowserRouter } from "react-router";
import Layout from "./legacy_components/Layout";
import DashboardPage from "../features/dashboard/DashboardPage";
import POSPage from "../features/pos/POSPage";
import InventoryPage from "../features/inventory/InventoryPage";
import SupplierPage from "../features/suppliers/SupplierPage";
import FinancePage from "../features/finance/FinancePage";
import TransactionsPage from "../features/transactions/TransactionsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: DashboardPage },
      { path: "pos", Component: POSPage },
      { path: "transactions", Component: TransactionsPage },
      { path: "inventory", Component: InventoryPage },
      { path: "suppliers", Component: SupplierPage },
      { path: "finance", Component: FinancePage },
    ],
  },
]);

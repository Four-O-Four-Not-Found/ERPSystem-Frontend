import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import POSScreen from "./components/POSScreen";
import InventoryScreen from "./components/InventoryScreen";
import SupplierScreen from "./components/SupplierScreen";
import FinanceScreen from "./components/FinanceScreen";
import TransactionHistory from "./components/TransactionHistory";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "pos", Component: POSScreen },
      { path: "transactions", Component: TransactionHistory },
      { path: "inventory", Component: InventoryScreen },
      { path: "suppliers", Component: SupplierScreen },
      { path: "finance", Component: FinanceScreen },
    ],
  },
]);

import { createBrowserRouter, Outlet } from "react-router";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import POSPage from "../features/pos/pages/POSPage";
import InventoryPage from "../features/inventory/pages/InventoryPage";
import SupplierPage from "../features/suppliers/pages/SupplierPage";
import FinancePage from "../features/finance/pages/FinancePage";
import TransactionHistory from "./components/TransactionHistory";
import LoginScreen from "./components/LoginScreen";
import LoadingScreen from "./components/LoadingScreen";
import UserManagementPage from "../features/users/pages/UserManagementPage";
import ProfileScreen from "./components/ProfileScreen";
import { AuthProvider } from "./auth";

function AuthProviderLayout() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

export const router = createBrowserRouter([
  {
    Component: AuthProviderLayout,
    children: [
      {
        path: "/login",
        Component: LoginScreen,
      },
      {
        path: "/loading",
        Component: LoadingScreen,
      },
      {
        path: "/",
        Component: Layout,
        children: [
          { index: true, Component: Dashboard },
          { path: "pos", Component: POSPage },
          { path: "transactions", Component: TransactionHistory },
          { path: "inventory", Component: InventoryPage },
          { path: "suppliers", Component: SupplierPage },
          { path: "finance", Component: FinancePage },
          { path: "users", Component: UserManagementPage },
          { path: "profile", Component: ProfileScreen },
        ],
      },
    ],
  },
]);

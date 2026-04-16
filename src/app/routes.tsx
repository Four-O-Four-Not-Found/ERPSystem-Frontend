import { createBrowserRouter, Outlet } from "react-router";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import POSScreen from "./components/POSScreen";
import InventoryScreen from "./components/InventoryScreen";
import SupplierScreen from "./components/SupplierScreen";
import FinanceScreen from "./components/FinanceScreen";
import TransactionHistory from "./components/TransactionHistory";
import LoginScreen from "./components/LoginScreen";
import LoadingScreen from "./components/LoadingScreen";
import UserManagement from "./components/UserManagement";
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
          { path: "pos", Component: POSScreen },
          { path: "transactions", Component: TransactionHistory },
          { path: "inventory", Component: InventoryScreen },
          { path: "suppliers", Component: SupplierScreen },
          { path: "finance", Component: FinanceScreen },
          { path: "users", Component: UserManagement },
          { path: "profile", Component: ProfileScreen },
        ],
      },
    ],
  },
]);

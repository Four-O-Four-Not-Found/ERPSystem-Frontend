import { lazy, Suspense } from "react";
import { createBrowserRouter, Outlet } from "react-router";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import { AuthProvider } from "./auth";
import LoadingBar from "./components/LoadingBar";
import LoadingScreen from "./components/LoadingScreen";
import ErrorScreen from "./components/ErrorScreen";

// Lazy loaded feature pages
const POSPage = lazy(() => import("../features/pos/pages/POSPage"));
const InventoryPage = lazy(() => import("../features/inventory/pages/InventoryPage"));
const SupplierPage = lazy(() => import("../features/suppliers/pages/SupplierPage"));
const FinancePage = lazy(() => import("../features/finance/pages/FinancePage"));
const UserManagementPage = lazy(() => import("../features/users/pages/UserManagementPage"));
const TransactionHistory = lazy(() => import("./components/TransactionHistory"));
const LoginScreen = lazy(() => import("./components/LoginScreen"));
const ProfileScreen = lazy(() => import("./components/ProfileScreen"));

function SuspenseLayout() {
  return (
    <Suspense fallback={<LoadingBar />}>
      <Outlet />
    </Suspense>
  );
}

function AuthProviderLayout() {
  console.log("AuthProviderLayout: Rendering root wrapper");
  return (
    <AuthProvider>
       <SuspenseLayout />
    </AuthProvider>
  );
}

export const router = createBrowserRouter([
  {
    Component: AuthProviderLayout,
    errorElement: <ErrorScreen />,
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
        errorElement: <ErrorScreen />,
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

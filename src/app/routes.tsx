import { lazy, Suspense } from "react";
import { createBrowserRouter, Outlet } from "react-router";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import { AuthProvider } from "./auth";
import LoadingBar from "./components/LoadingBar";
import { LoadingIndicator } from "./components/LoadingIndicator";
import ErrorScreen from "./components/ErrorScreen";

import DeviceGuard from "./components/layout/DeviceGuard";


// Lazy loaded feature pages
const POSPage = lazy(() => import("../features/pos/pages/POSTerminalV3"));
const InventoryPage = lazy(() => import("../features/inventory/pages/InventoryPage"));
const MobileInventoryView = lazy(() => import("../features/inventory/pages/MobileInventoryView"));
const DeliveryBoard = lazy(() => import("../features/delivery/pages/DeliveryBoard"));
const SupplierPage = lazy(() => import("../features/suppliers/pages/SupplierPage"));
const FinancePage = lazy(() => import("../features/finance/pages/FinancePage"));
const UserManagementPage = lazy(() => import("../features/users/pages/UserManagementPage"));
const SystemSettings = lazy(() => import("../features/settings/pages/SystemSettings"));
const LoginScreen = lazy(() => import("./components/LoginScreen"));
const ProfileScreen = lazy(() => import("./components/ProfileScreen"));
import { LoadingPage } from "./components/LoadingPage";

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
        path: "/",
        Component: Layout,
        errorElement: <ErrorScreen />,
        children: [
          { index: true, Component: Dashboard },
          { 
            path: "pos", 
            element: (
              <DeviceGuard allowed="any">
                <POSPage />
              </DeviceGuard>
            )
          },
          { 
            path: "loading", 
            element: <LoadingPage />
          },
          { 
            path: "warehouse", 
            element: (
              <DeviceGuard allowed="any">
                <MobileInventoryView />
              </DeviceGuard>
            )
          },
          { 
            path: "dispatch", 
            element: (
              <DeviceGuard allowed="any">
                <DeliveryBoard />
              </DeviceGuard>
            )
          },
          {
            path: "admin",
            children: [
              { index: true, Component: Dashboard },
              { path: "inventory", Component: InventoryPage },
              { path: "suppliers", Component: SupplierPage },
              { path: "finance", Component: FinancePage },
              { path: "users", Component: UserManagementPage },
              { path: "settings", Component: SystemSettings },
            ]
          },
          { path: "profile", Component: ProfileScreen },
        ],
      },
    ],
  },
]);

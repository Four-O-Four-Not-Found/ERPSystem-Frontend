import { lazy, Suspense } from "react";
import { createBrowserRouter, Outlet } from "react-router";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import { HammerNailLoading } from "./components/HammerNailLoading";
import { AuthProvider } from "./auth";
import LoadingBar from "./components/LoadingBar";
import ErrorScreen from "./components/ErrorScreen";

import DeviceGuard from "./components/layout/DeviceGuard";

// test test
// Lazy loaded feature pages
const POSPage = lazy(() => import("../features/pos/pages/POSTerminalV3"));
import {
	InventoryCheckResolver,
	DeliveriesResolver,
	SuspenseLayout,
	AuthProviderLayout,
} from "./components/RouteWrappers";

const InventoryPage = lazy(
	() => import("../features/inventory/pages/InventoryPage"),
);
const SupplierPage = lazy(
	() => import("../features/suppliers/pages/SupplierPage"),
);
const FinancePage = lazy(() => import("../features/finance/pages/FinancePage"));
const PendingDeliveriesPage = lazy(
	() => import("../features/delivery/pages/PendingDeliveriesPage"),
);
const DeliveryHistoryPage = lazy(
	() => import("../features/delivery/pages/DeliveryHistoryPage"),
);
const UserManagementPage = lazy(
	() => import("../features/users/pages/UserManagementPage"),
);
const SystemSettings = lazy(
	() => import("../features/settings/pages/SystemSettings"),
);
const LoginScreen = lazy(() => import("./components/LoginScreen"));
const HistoryPage = lazy(() => import("../features/pos/pages/HistoryPage"));
const ProfileScreen = lazy(
	() => import("../features/users/components/ProfileScreen"),
);
import { LoadingPage } from "./components/LoadingPage";

const DesignShowcase = lazy(
	() => import("../features/dashboard/pages/DesignShowcase"),
);

const LogisticsHub = lazy(
	() => import("../features/delivery/pages/LogisticsHub"),
);

export const router = createBrowserRouter([
	{
		element: <AuthProviderLayout />,
		errorElement: <ErrorScreen />,
		children: [
			{
				path: "/login",
				element: <LoginScreen />,
			},
			{
				path: "loading",
				element: <LoadingPage />,
			},
			{
				path: "/",
				element: <Layout />,
				errorElement: <ErrorScreen />,
				children: [
					{ index: true, element: <Dashboard /> },
					{
						path: "pos",
						element: (
							<DeviceGuard allowed="desktop-tablet">
								<POSPage />
							</DeviceGuard>
						),
					},
					{
						path: "pos-history",
						element: (
							<DeviceGuard allowed="desktop-tablet">
								<HistoryPage />
							</DeviceGuard>
						),
					},
					{
						path: "warehouse",
						element: (
							<DeviceGuard allowed="any">
								<InventoryCheckResolver />
							</DeviceGuard>
						),
					},
					{
						path: "dispatch",
						element: (
							<DeviceGuard allowed="any">
								<DeliveriesResolver />
							</DeviceGuard>
						),
					},
					{
						path: "logistics",
						element: (
							<Suspense
								fallback={
									<div className="flex h-screen w-screen items-center justify-center bg-background">
										<HammerNailLoading />
									</div>
								}
							>
								<LogisticsHub />
							</Suspense>
						),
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
							{ path: "design-system", Component: DesignShowcase },
						],
					},
					{ path: "profile", Component: ProfileScreen },
				],
			},
		],
	},
]);

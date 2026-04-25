import { Suspense } from "react";
import { Outlet } from "react-router";
import { AuthProvider, useAuth } from "../auth";
import { useDeviceType } from "../../core/hooks/useDeviceType";
import LoadingBar from "./LoadingBar";
import { HammerNailLoading } from "./HammerNailLoading";
import { lazy } from "react";

// Lazy loaded feature pages needed by resolvers
const AdminInventoryCheckPage = lazy(
	() => import("../../features/inventory/pages/AdminInventoryCheckPage"),
);
const MobileInventoryView = lazy(
	() => import("../../features/inventory/pages/MobileInventoryView"),
);
const AdminDeliveriesPage = lazy(
	() => import("../../features/delivery/pages/AdminDeliveriesPage"),
);
const DeliveryBoard = lazy(
	() => import("../../features/delivery/pages/DeliveryBoard"),
);

export function InventoryCheckResolver() {
	const { user } = useAuth();
	const { isDesktop } = useDeviceType();

	if (user?.staff_type === "admin" && isDesktop) {
		return <AdminInventoryCheckPage />;
	}
	return <MobileInventoryView />;
}

export function DeliveriesResolver() {
	const { user } = useAuth();
	const { isDesktop } = useDeviceType();

	if ((user?.staff_type === "admin" || user?.staff_type === "inventory_manager") && isDesktop) {
		return <AdminDeliveriesPage />;
	}
	return <DeliveryBoard />;
}

export function SuspenseLayout() {
	return (
		<Suspense
			fallback={
				<div className="flex h-screen w-screen items-center justify-center bg-background">
					<HammerNailLoading />
				</div>
			}
		>
			<Outlet />
		</Suspense>
	);
}

export function AuthProviderLayout() {
	return (
		<AuthProvider>
			<AuthWaitResolver />
		</AuthProvider>
	);
}

function AuthWaitResolver() {
	const { isInitialized } = useAuth();

	if (!isInitialized) {
		return (
			<div className="flex h-screen w-screen items-center justify-center bg-background">
				<HammerNailLoading />
			</div>
		);
	}

	return <SuspenseLayout />;
}

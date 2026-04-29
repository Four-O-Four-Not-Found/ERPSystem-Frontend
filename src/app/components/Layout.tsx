import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Outlet, Navigate, useLocation } from "react-router";
import { useAuth } from "@/app/auth";
import { roleAllowedRoutes, roleDefaultRoute } from "../authConstants";

import * as S from "./layout/Shell.styles";
import { navItems, pageMeta } from "./layout/layoutConfig";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MessageDrawer from "./ui/MessageDrawer";
import CommandPalette from "./ui/CommandPalette";
import MobileBottomNav from "./ui/MobileBottomNav";
import { PageTabsProvider } from "../context/PageTabsContext";

import { TimeInGate } from "./TimeInGate";
import { HammerNailLoading } from "./HammerNailLoading";

const LayoutWrapper = motion(S.LayoutWrapper);

const Layout = () => {
	const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
	const [mobileOpen, setMobileOpen] = useState(false);
	const [isMessagesOpen, setIsMessagesOpen] = useState(false);
	const [isPaletteOpen, setIsPaletteOpen] = useState(false);

	const location = useLocation();
	const { user, isAuthenticated, isInitialized } = useAuth();

	// Close mobile menu on route change
	useEffect(() => {
		setMobileOpen(false);
	}, [location.pathname]);

	// Global Keyboard Shortcuts
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if ((e.ctrlKey || e.metaKey) && e.key === "k") {
				e.preventDefault();
				setIsPaletteOpen((prev) => !prev);
			}
			if ((e.ctrlKey || e.metaKey) && e.key === "m") {
				e.preventDefault();
				setIsMessagesOpen((prev) => !prev);
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, []);

	useEffect(() => {
		const updateSidebarState = () => {
			setSidebarCollapsed(window.innerWidth < 1024);
		};

		updateSidebarState();
		window.addEventListener("resize", updateSidebarState);
		return () => window.removeEventListener("resize", updateSidebarState);
	}, []);

	if (!isInitialized) {
		return (
			<div className="flex h-screen w-screen items-center justify-center bg-background">
				<HammerNailLoading />
			</div>
		);
	}

	if (!isAuthenticated || !user) {
		return <Navigate to="/login" replace />;
	}

	const filteredNavItems = navItems.filter((item) =>
		item.roles.includes(user.staff_type),
	);

	const allowedRoutes = roleAllowedRoutes[user.staff_type];
	const isRouteAllowed = allowedRoutes.some(
		(route) =>
			location.pathname === route || location.pathname.startsWith(route + "/"),
	);

	const currentPage = pageMeta[location.pathname] ?? pageMeta["/"];

	const showTopProfile = true;
	const showTopNotifications = user.staff_type !== "cashier";
	const isDriver = user.staff_type === "logistics";
	const hideDriverSidebar = isDriver;
	const isMobile = window.innerWidth < 1024;

	const hideShell =
		(user.staff_type === "cashier" &&
			(location.pathname === "/pos" || location.pathname === "/pos-history")) ||
		(isDriver && isMobile);

	if (!isRouteAllowed && location.pathname !== "/") {
		return <Navigate to={roleDefaultRoute[user.staff_type]} replace />;
	}

	const handleSidebarToggle = () => {
		if (window.innerWidth < 1024) {
			setMobileOpen(!mobileOpen);
		} else {
			setSidebarCollapsed(!sidebarCollapsed);
		}
	};

	return (
		<TimeInGate>
			<PageTabsProvider>
				<LayoutWrapper
					onPan={(e, info) => {
						// Only open if swiping from the extreme left edge (< 40px)
						// and moving right (+ve deltaX)
						if (
							info.point.x < 40 &&
							info.offset.x > 50 &&
							!mobileOpen &&
							!hideShell
						) {
							setMobileOpen(true);
						}
					}}
				>
					{/* Shared Atmospheric Background */}
					<div className="fixed inset-0 z-0 pointer-events-none">
						<div className="absolute top-[-10%] left-[-5%] h-[70%] w-[70%] rounded-full bg-blue-600/5 blur-[130px] animate-pulse duration-[10000ms]" />
						<div className="absolute bottom-[-10%] right-[-10%] h-[60%] w-[60%] rounded-full bg-indigo-600/5 blur-[130px]" />
						<div className="absolute inset-0 opacity-[0.03] [background-image:radial-gradient(circle_at_center,_currentColor_1px,_transparent_1px)] [background-size:40px_40px] text-foreground" />
					</div>

					{!hideDriverSidebar && (
						<S.SidebarOverlay
							$show={mobileOpen}
							onClick={() => setMobileOpen(false)}
						/>
					)}

					{!hideShell && !hideDriverSidebar && (
						<Sidebar
							collapsed={sidebarCollapsed}
							mobileOpen={mobileOpen}
							onToggle={handleSidebarToggle}
							navItems={filteredNavItems}
						/>
					)}

					<S.MainContent
						style={{ paddingLeft: hideShell || hideDriverSidebar ? 0 : undefined }}
					>
						<Header
							showNotifications={showTopNotifications}
							showProfile={showTopProfile}
							onOpenMessages={() => setIsMessagesOpen(true)}
							onMenuClick={() => setMobileOpen(!mobileOpen)}
							hideMenu={hideShell || hideDriverSidebar}
						/>

						<main
							className={`flex-1 overflow-hidden flex flex-col ${hideShell ? "h-screen w-screen" : ""}`}
						>
							<Outlet />
						</main>

						{!hideShell && !hideDriverSidebar && (
							<MobileBottomNav role={user.staff_type} />
						)}
					</S.MainContent>

					<MessageDrawer
						isOpen={isMessagesOpen}
						onClose={() => setIsMessagesOpen(false)}
					/>

					<CommandPalette
						isOpen={isPaletteOpen}
						onClose={() => setIsPaletteOpen(false)}
					/>
				</LayoutWrapper>
			</PageTabsProvider>
		</TimeInGate>
	);
};

export default Layout;

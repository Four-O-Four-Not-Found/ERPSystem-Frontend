import { useEffect, useState } from "react";
import { Outlet, Navigate, useLocation } from "react-router";
import { useAuth } from "../auth";
import { roleAllowedRoutes, roleDefaultRoute } from "../authConstants";

import * as S from "./Layout.styles";
import { navItems, pageMeta } from "./layout/layoutConfig";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MessageDrawer from "./ui/MessageDrawer";
import CommandPalette from "./ui/CommandPalette";
import MobileBottomNav from "./ui/MobileBottomNav";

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
		return null; // Or show a subtle loading spinner/bar
	}

	if (!isAuthenticated || !user) {
		return <Navigate to="/login" replace />;
	}

	const filteredNavItems = navItems.filter((item) =>
		item.roles.includes(user.staff_type),
	);
	
	const allowedRoutes = roleAllowedRoutes[user.staff_type];
	const isRouteAllowed = allowedRoutes.some(route => 
		location.pathname === route || location.pathname.startsWith(route + "/")
	);
	
	const currentPage = pageMeta[location.pathname] ?? pageMeta["/"];
	
	const showTopProfile = true;
	const showTopNotifications = user.staff_type !== "cashier";
	const hideShell =
		user.staff_type === "cashier" && location.pathname === "/pos";

	if (!isRouteAllowed && location.pathname !== "/") {
		return <Navigate to={roleDefaultRoute[user.staff_type]} replace />;
	}

	return (
		<S.LayoutWrapper>
			<S.SidebarOverlay $show={mobileOpen} onClick={() => setMobileOpen(false)} />
			
			{!hideShell && (
				<Sidebar 
					collapsed={sidebarCollapsed} 
					mobileOpen={mobileOpen}
					onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
					navItems={filteredNavItems}
				/>
			)}

			<S.MainContent style={{ paddingLeft: hideShell ? 0 : undefined }}>
				{!hideShell && (
					<Header 
						title={currentPage.title}
						subtitle={currentPage.subtitle}
						showNotifications={showTopNotifications}
						showProfile={showTopProfile}
						onOpenMessages={() => setIsMessagesOpen(true)}
						onMenuClick={() => setMobileOpen(!mobileOpen)}
					/>
				)}

				<main className={`flex-1 overflow-auto ${hideShell ? 'h-screen w-screen' : ''}`}>
					<Outlet />
				</main>

				{!hideShell && <MobileBottomNav role={user.staff_type} />}
			</S.MainContent>

			<MessageDrawer 
				isOpen={isMessagesOpen} 
				onClose={() => setIsMessagesOpen(false)} 
			/>
			
			<CommandPalette 
				isOpen={isPaletteOpen} 
				onClose={() => setIsPaletteOpen(false)} 
			/>
		</S.LayoutWrapper>
	);
};

export default Layout;

import { useEffect, useState } from "react";
import { Outlet, Navigate, useLocation } from "react-router";
import {
	roleAllowedRoutes,
	roleDefaultRoute,
	useAuth,
} from "../auth";
import * as S from "./Layout.styles";
import { navItems, pageMeta } from "./layout/layoutConfig";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MessageDrawer from "./ui/MessageDrawer";
import CommandPalette from "./ui/CommandPalette";

const Layout = () => {
	const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
	const [isMessagesOpen, setIsMessagesOpen] = useState(false);
	const [isPaletteOpen, setIsPaletteOpen] = useState(false);
	
	const location = useLocation();
	const { user, isAuthenticated } = useAuth();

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

	if (!isAuthenticated || !user) {
		return <Navigate to="/login" replace />;
	}

	const filteredNavItems = navItems.filter((item) =>
		item.roles.includes(user.staff_type),
	);
	
	// Check if any allowed route matches current path (or parent path)
	const allowedRoutes = roleAllowedRoutes[user.staff_type];
	const isRouteAllowed = allowedRoutes.some(route => 
		location.pathname === route || location.pathname.startsWith(route + "/")
	);
	
	const currentPage = pageMeta[location.pathname] ?? pageMeta["/"];
	
	const showTopProfile = true;
	const showTopNotifications = user.staff_type !== "cashier";
	const hideTopHeader =
		user.staff_type === "cashier" && location.pathname === "/pos";

	if (!isRouteAllowed && location.pathname !== "/") {
		return <Navigate to={roleDefaultRoute[user.staff_type]} replace />;
	}

	return (
		<S.LayoutWrapper>
			<Sidebar 
				collapsed={sidebarCollapsed} 
				onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
				navItems={filteredNavItems}
			/>

			<S.MainContent>
				{!hideTopHeader && (
					<Header 
						title={currentPage.title}
						subtitle={currentPage.subtitle}
						showNotifications={showTopNotifications}
						showProfile={showTopProfile}
						onOpenMessages={() => setIsMessagesOpen(true)}
					/>
				)}

				<main className="flex-1 overflow-auto">
					<Outlet />
				</main>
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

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

const Layout = () => {
	const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
	const location = useLocation();
	const { user, isAuthenticated } = useAuth();
	console.log("Layout: Rendering. Auth:", { isAuthenticated, user, path: location.pathname });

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
	const allowedRoutes = roleAllowedRoutes[user.staff_type];
	const isRouteAllowed = allowedRoutes.includes(location.pathname);
	const currentPage = pageMeta[location.pathname] ?? pageMeta["/"];
	
	const showTopProfile = true;
	const showTopNotifications = user.staff_type !== "cashier";
	const hideTopHeader =
		user.staff_type === "cashier" && location.pathname === "/pos";

	if (!isRouteAllowed) {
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
					/>
				)}

				<main className="flex-1 overflow-auto">
					<Outlet />
				</main>
			</S.MainContent>
		</S.LayoutWrapper>
	);
};

export default Layout;

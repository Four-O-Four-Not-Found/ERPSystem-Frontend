import styled from "@emotion/styled";
import { Link } from "react-router";
import { theme } from "../../core/styles/theme";

export const LayoutWrapper = styled.div`
	display: flex;
	height: 100vh;
	width: 100vw;
	background-color: ${theme.colors.background};
	overflow: hidden;
`;

export const Sidebar = styled.aside<{
	$collapsed: boolean;
	$mobileOpen?: boolean;
}>`
	border-right: 1px solid ${theme.colors.dark.border};
	background-color: ${theme.colors.dark.background};
	transition: ${theme.transitions.default};
	display: flex;
	flex-direction: column;
	width: ${(props) => (props.$collapsed ? "5.5rem" : "18rem")};
	z-index: 1001;
	box-shadow: ${theme.shadows.lg};

	@media (max-width: 1023px) {
		position: fixed;
		top: 0;
		bottom: 0;
		left: 0;
		width: 80% !important;
		max-width: 300px;
		transform: ${(props) =>
			props.$mobileOpen ? "translateX(0)" : "translateX(-100%)"};
		box-shadow: 20px 0 50px rgba(0, 0, 0, 0.2);
	}
`;

export const SidebarOverlay = styled.div<{ $show: boolean }>`
	position: fixed;
	inset: 0;
	background: rgba(15, 23, 42, 0.4);
	backdrop-filter: blur(4px);
	z-index: 1000;
	display: ${(props) => (props.$show ? "block" : "none")};
	transition: opacity 0.3s ease;

	@media (min-width: 1024px) {
		display: none;
	}
`;

export const SidebarHeader = styled.div<{ $collapsed?: boolean }>`
	height: 4.5rem;
	display: flex;
	align-items: center;
	justify-content: ${(props) => (props.$collapsed ? "center" : "space-between")};
	padding: 0 1rem;
	border-bottom: 1px solid ${theme.colors.dark.border};
`;

export const LogoContainer = styled.div`
	display: flex;
	align-items: center;
	gap: 0.75rem;
`;

export const LogoImage = styled.img`
	height: 2.5rem;
	width: 2.5rem;
	border-radius: ${theme.borderRadius.xl};
	border: 1px solid ${theme.colors.secondary};
	object-fit: cover;
`;

export const NavContainer = styled.nav`
	flex: 1;
	padding: 0.75rem;
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
`;

export const StyledNavLink = styled(Link, {
	shouldForwardProp: (prop) => prop !== "$active",
})<{ $active: boolean }>`
	display: flex;
	align-items: center;
	gap: 0.75rem;
	padding: 0.75rem 1rem;
	border-radius: ${theme.borderRadius.md};
	transition: ${theme.transitions.default};
	text-decoration: none;
	font-weight: ${theme.typography.fontWeight.medium};
	letter-spacing: 0.02em;
	font-size: 0.8125rem;
	color: ${theme.colors.dark.mutedForeground};

	${(props) =>
		props.$active
			? `
    background-color: rgba(255, 255, 255, 0.1);
    color: ${theme.colors.white};
  `
			: `
    &:hover {
      background-color: rgba(255, 255, 255, 0.05);
      color: ${theme.colors.white};
    }
  `}

	span {
		color: inherit;
	}
`;

export const UserProfileCard = styled.div`
	border-top: 1px solid ${theme.colors.dark.border};
	padding: 1rem;
	margin-top: auto; /* Push to bottom */
`;

export const RoleButton = styled.button`
	display: flex;
	width: 100%;
	align-items: center;
	gap: 0.75rem;
	border-radius: ${theme.borderRadius.lg};
	border: 1px solid ${theme.colors.dark.border};
	background-color: rgba(255, 255, 255, 0.05);
	color: white;
	padding: 0.75rem;
	transition: ${theme.transitions.default};
	cursor: pointer;

	&:hover {
		background-color: rgba(255, 255, 255, 0.1);
		border-color: rgba(255, 255, 255, 0.2);
	}
`;

export const Avatar = styled.div`
	width: 2.25rem;
	height: 2.25rem;
	border-radius: 50%;
	background: linear-gradient(
		to bottom right,
		${theme.colors.primary},
		${theme.colors.secondary}
	);
	display: flex;
	align-items: center;
	justify-content: center;
	color: ${theme.colors.white};
	font-size: 0.875rem;
`;

export const MainContent = styled.div`
	flex: 1;
	display: flex;
	flex-direction: column;
	overflow: hidden;
	height: 100vh;

	@media (max-width: 1023px) {
		padding-bottom: 64px; /* Space for BottomNav */
	}
`;

export const Header = styled.header`
	height: 4.5rem;
	background-color: ${theme.colors.white};
	border-bottom: 1px solid ${theme.colors.border};
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0 1.5rem;
	z-index: 40;
	box-shadow: ${theme.shadows.sm};

	@media (max-width: 640px) {
		padding: 0 0.875rem;
	}

	@media (min-width: 1024px) {
		padding: 0 1.5rem;
	}
`;

export const MobileHamburger = styled.button`
	padding: 0.5rem;
	margin-right: 0.5rem;
	border-radius: ${theme.borderRadius.lg};
	color: ${theme.colors.slate[600]};
	background: transparent;
	border: none;
	cursor: pointer;
	display: none;
	align-items: center;
	justify-content: center;
`;

export const DropdownMenu = styled.div<{
	$alignment?: "left" | "right";
	$direction?: "up" | "down";
}>`
	position: absolute;
	${(props) => (props.$alignment === "right" ? "right: 0;" : "left: 0;")}
	${(props) =>
		props.$direction === "up"
			? "bottom: calc(100% + 0.5rem);"
			: "top: calc(100% + 0.5rem);"}
  z-index: 20;
	width: 13rem;
	overflow: hidden;
	border-radius: ${theme.borderRadius.xl};
	border: 1px solid ${theme.colors.secondary};
	background-color: ${theme.colors.primary}; /* Deep Navy */
	box-shadow: 0 10px 40px -10px rgba(0, 0, 0, 0.5);
`;

export const DropdownItem = styled.button<{ $variant?: "danger" | "default" }>`
	display: flex;
	width: 100%;
	align-items: center;
	gap: 0.75rem;
	padding: 0.875rem 1.125rem;
	font-size: 0.75rem;
	font-weight: 800;
	text-transform: uppercase;
	letter-spacing: 0.05em;
	transition: all 0.2s ease;
	background: transparent;
	border: none;
	cursor: pointer;

	${(props) =>
		props.$variant === "danger"
			? `
    color: #ff4d4d;
    &:hover { background-color: rgba(255, 77, 77, 0.15); }
  `
			: `
    color: ${theme.colors.white};
    &:hover { background-color: ${theme.colors.secondary}; }
  `}

	&:not(:last-child) {
		border-bottom: 1px solid ${theme.colors.secondary};
	}
`;

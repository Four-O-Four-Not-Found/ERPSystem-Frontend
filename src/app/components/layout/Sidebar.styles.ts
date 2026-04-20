import styled from "@emotion/styled";
import { Link } from "react-router";

export const Sidebar = styled.aside<{
	$collapsed: boolean;
	$mobileOpen?: boolean;
}>`
	width: ${(props) => (props.$collapsed ? "6rem" : "20rem")};
	height: 100vh;
	margin: 0;
	background-color: ${(props) => props.theme.colors.glassBackground};
	backdrop-filter: blur(16px);
	-webkit-backdrop-filter: blur(16px);
	border-right: 1px solid ${(props) => props.theme.colors.glassBorder};
	display: flex;
	flex-direction: column;
	transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
	overflow: hidden;
	z-index: 100;
	border-radius: 0;
	box-shadow: ${(props) =>
		props.theme.mode === "dark"
			? "10px 0 40px rgba(0, 0, 0, 0.1)"
			: "10px 0 40px rgba(8, 28, 61, 0.04)"};

	@media (max-width: 1023px) {
		position: fixed;
		top: 0;
		bottom: 0;
		left: 0;
		width: 80% !important;
		max-width: 300px;
		transform: ${(props) =>
			props.$mobileOpen ? "translateX(0)" : "translateX(-100%)"};
		box-shadow: 20px 0 50px rgba(0, 0, 0, 0.5);
	}
`;

export const SidebarHeader = styled.div<{ $collapsed?: boolean }>`
	height: 5.5rem;
	display: flex;
	align-items: center;
	justify-content: ${(props) => (props.$collapsed ? "center" : "space-between")};
	padding: 0 1.5rem;
	border-bottom: 1px solid ${(props) => props.theme.colors.glassBorder};
`;

export const LogoContainer = styled.div`
	display: flex;
	align-items: center;
	gap: 0.75rem;
`;

export const LogoImage = styled.img`
	height: 2.25rem;
	width: 2.25rem;
	border-radius: 0.75rem;
	border: 1px solid ${(props: any) => props.theme.colors.glassBorder};
	object-fit: contain;
	padding: 0.25rem;
	background-color: transparent;
`;

export const NavContainer = styled.nav`
	flex: 1;
	padding: 1rem;
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
`;

export const StyledNavLink = styled(Link, {
	shouldForwardProp: (prop) => prop !== "$active",
})<{ $active: boolean }>`
	display: flex;
	align-items: center;
	gap: 0.75rem;
	padding: 0.875rem 1rem;
	border-radius: ${(props) => props.theme.borderRadius.lg};
	transition: ${(props) => props.theme.transitions.default};
	text-decoration: none;
	font-weight: 600;
	letter-spacing: -0.02em;
	font-size: 0.875rem;
	color: ${(props) => props.$active ? props.theme.colors.foreground : props.theme.colors.mutedForeground};

	${(props) => {
		const isDark = props.theme.mode === "dark";
		return props.$active
			? `
    background-color: ${isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(8, 28, 61, 0.05)"};
    backdrop-filter: blur(8px);
    border: 1px solid ${isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(8, 28, 61, 0.1)"};
    color: ${props.theme.colors.foreground};
    box-shadow: inset 0 0 20px ${isDark ? "rgba(255, 255, 255, 0.02)" : "rgba(8, 28, 61, 0.02)"};
  `
			: `
    &:hover {
      background-color: ${isDark ? "rgba(255, 255, 255, 0.03)" : "rgba(8, 28, 61, 0.03)"};
      color: ${props.theme.colors.foreground};
    }
  `;
	}}

	span {
		color: inherit;
	}
`;

export const UserProfileCard = styled.div`
	border-top: 1px solid ${(props) => props.theme.colors.glassBorder};
	padding: 1.5rem 1rem;
	margin-top: auto;
`;

export const RoleButton = styled.button`
	display: flex;
	width: 100%;
	align-items: center;
	gap: 0.75rem;
	border-radius: ${(props) => props.theme.borderRadius.xl};
	border: 1px solid ${(props: any) => props.theme.colors.glassBorder};
	background-color: ${(props: any) => props.theme.colors.muted};
	color: ${(props: any) => props.theme.colors.foreground};
	padding: 0.875rem;
	transition: ${(props) => props.theme.transitions.default};
	cursor: pointer;

	&:hover {
		background-color: ${(props) =>
			props.theme.mode === "dark"
				? "rgba(255, 255, 255, 0.08)"
				: "rgba(8, 28, 61, 0.08)"};
		border-color: ${(props) => props.theme.colors.primary}44;
	}
`;

export const Avatar = styled.div`
	width: 2.25rem;
	height: 2.25rem;
	border-radius: 50%;
	background: linear-gradient(
		to bottom right,
		${(props) => props.theme.colors.primary},
		${(props) => props.theme.colors.primary}aa
	);
	display: flex;
	align-items: center;
	justify-content: center;
	color: ${(props: any) => props.theme.colors.white};
	font-size: 0.875rem;
	font-weight: bold;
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
	width: 16rem;
	overflow: hidden;
	border-radius: 1.5rem;
	border: 1px solid ${(props: any) => props.theme.colors.glassBorder};
	background-color: ${(props: any) => props.theme.colors.glassBackground};
	backdrop-filter: blur(32px);
	box-shadow: ${(props: any) => props.theme.shadows.xl};
`;

export const DropdownItem = styled.button<{ $variant?: "danger" | "default" }>`
	display: flex;
	width: 100%;
	align-items: center;
	gap: 0.75rem;
	padding: 1rem 1.25rem;
	font-size: 0.8125rem;
	font-weight: 600;
	transition: all 0.2s ease;
	background: transparent;
	border: none;
	cursor: pointer;

	${(props) =>
		props.$variant === "danger"
			? `
    color: ${(props: any) => props.theme.colors.status.error};
    &:hover { background-color: ${(props: any) => props.theme.colors.status.error}15; }
  `
			: `
    color: ${(props: any) => props.theme.colors.mutedForeground};
    &:hover { 
		background-color: ${(props: any) => props.theme.colors.muted}; 
		color: ${(props: any) => props.theme.colors.foreground};
	}
  `}

	&:not(:last-child) {
		border-bottom: 1px solid ${(props) => props.theme.colors.glassBorder};
	}
`;

import styled from "@emotion/styled";
import { Link } from "react-router";
import { ChevronDown } from "lucide-react";

export const Sidebar = styled.aside<{
	$collapsed: boolean;
	$mobileOpen?: boolean;
}>`
	width: ${(props) => (props.$collapsed ? "6rem" : "20rem")};
	height: 100vh;
	margin: 0.375rem 0 0.375rem 0.375rem;
	background-color: ${(props) => props.theme.colors.glassBackground};
	backdrop-filter: blur(18px);
	-webkit-backdrop-filter: blur(18px);
	border-right: 1px solid ${(props) => props.theme.colors.glassBorder};
	display: flex;
	flex-direction: column;
	transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
	overflow: visible;
	position: relative;
	z-index: 1100;
	border-radius: 1rem;
	box-shadow: ${(props) => props.theme.shadows.lg};

	@media (max-width: 1023px) {
		position: fixed;
		top: 0.25rem;
		bottom: 0.25rem;
		left: 0.25rem;
		width: min(88vw, 300px) !important;
		transform: ${(props) =>
			props.$mobileOpen ? "translateX(0)" : "translateX(calc(-100% - 1rem))"};
		box-shadow: 12px 0 40px rgba(0, 0, 0, 0.18);
		border-radius: 0.9rem;
	}
`;

export const SidebarHeader = styled.div<{ $collapsed?: boolean }>`
	height: 4.25rem;
	display: flex;
	align-items: center;
	justify-content: ${(props) =>
		props.$collapsed ? "center" : "space-between"};
	padding: ${(props) => (props.$collapsed ? "0" : "0 0.875rem")};
	border-bottom: 1px solid ${(props) => props.theme.colors.glassBorder};
`;

export const LogoContainer = styled.div<{ $collapsed?: boolean }>`
	display: flex;
	align-items: center;
	gap: 0.75rem;
	flex: 1;
	justify-content: ${(props) => (props.$collapsed ? "center" : "flex-start")};
`;

export const LogoText = styled.span`
	display: block;
	font-weight: 900;
	font-size: 0.875rem;
	text-transform: uppercase;
	letter-spacing: 0.2em;
	color: ${(props) => props.theme.colors.foreground};

	@media (min-width: 1280px) {
		font-size: 1rem;
	}
`;

export const LogoImage = styled.img<{ $plain?: boolean }>`
	height: 2.25rem;
	width: 2.25rem;
	border-radius: 0.75rem;
	border: ${(props: any) =>
		props.$plain
			? "none"
			: `1px solid ${
					props.theme.mode === "light"
						? "rgba(15, 23, 42, 0.08)"
						: props.theme.colors.glassBorder
				}`};
	object-fit: contain;
	padding: ${(props: any) => (props.$plain ? "0" : "0")};
	background-color: ${(props: any) =>
		props.$plain ? "transparent" : props.theme.colors.white};
	box-shadow: ${(props: any) =>
		props.$plain
			? "none"
			: props.theme.mode === "light"
				? "0 10px 24px rgba(15, 23, 42, 0.08)"
				: "0 8px 20px rgba(0, 0, 0, 0.24)"};
`;

export const NavContainer = styled.nav`
	flex: 1;
	padding: 0.6rem;
	display: flex;
	flex-direction: column;
	gap: 0.3rem;
	overflow-y: auto;
	overflow-x: hidden;

	/* Hide scrollbar for Chrome, Safari and Opera */
	&::-webkit-scrollbar {
		display: none;
	}
	/* Hide scrollbar for IE, Edge and Firefox */
	-ms-overflow-style: none; /* IE and Edge */
	scrollbar-width: none; /* Firefox */
`;

export const StyledNavLink = styled(Link, {
	shouldForwardProp: (prop) => prop !== "$active" && prop !== "$collapsed",
})<{ $active: boolean; $collapsed?: boolean }>`
	display: flex;
	align-items: center;
	justify-content: ${(props) => (props.$collapsed ? "center" : "flex-start")};
	gap: ${(props) => (props.$collapsed ? "0" : "0.75rem")};
	padding: ${(props) => (props.$collapsed ? "0.75rem 0" : "0.75rem 0.9rem")};
	border-radius: 0.85rem;
	transition: ${(props) => props.theme.transitions.default};
	text-decoration: none;
	font-weight: 600;
	letter-spacing: -0.02em;
	font-size: 0.875rem;
	color: ${(props) =>
		props.$active
			? props.theme.colors.foreground
			: props.theme.colors.mutedForeground};

	${(props) => {
		const isDark = props.theme.mode === "dark";
		return props.$active
			? `
    background-color: ${props.theme.colors.primary}15;
    backdrop-filter: blur(8px);
    border: 1px solid ${props.theme.colors.primary}33;
    color: ${props.theme.colors.primary};
  `
			: `
    &:hover {
      background-color: ${props.theme.colors.foreground}0a;
      color: ${props.theme.colors.foreground};
    }
  `;
	}}

	span {
		color: inherit;
	}
`;

export const UserProfileCard = styled.div<{ $collapsed?: boolean }>`
	border-top: 1px solid ${(props) => props.theme.colors.glassBorder};
	padding: ${(props) =>
		props.$collapsed ? "0.875rem 0.6rem" : "0.875rem 0.75rem"};
	margin-top: auto;
`;

export const RoleButton = styled.button<{ $collapsed?: boolean }>`
	display: flex;
	width: 100%;
	align-items: center;
	justify-content: ${(props) => (props.$collapsed ? "center" : "flex-start")};
	gap: ${(props) => (props.$collapsed ? "0" : "0.75rem")};
	border-radius: ${(props) => props.theme.borderRadius.xl};
	border: 1px solid ${(props: any) => props.theme.colors.glassBorder};
	background-color: ${(props: any) => props.theme.colors.muted};
	color: ${(props: any) => props.theme.colors.foreground};
	padding: ${(props) => (props.$collapsed ? "0.75rem 0" : "0.75rem")};
	transition: ${(props) => props.theme.transitions.default};
	cursor: pointer;

	&:hover {
		background-color: ${(props) => props.theme.colors.primary}1a;
		border-color: ${(props) => props.theme.colors.primary}44;
	}
`;

export const UserName = styled.div`
	font-size: 0.875rem;
	font-weight: 700;
	letter-spacing: -0.02em;
	color: ${(props) => props.theme.colors.foreground};
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
`;

export const UserRole = styled.div`
	font-size: 0.625rem;
	font-weight: 500;
	text-transform: uppercase;
	letter-spacing: 0.2em;
	color: ${(props) => props.theme.colors.mutedForeground};
`;

export const RoleChevron = styled(ChevronDown)`
	color: ${(props) => props.theme.colors.mutedForeground};
	flex-shrink: 0;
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
	width: min(16rem, calc(100vw - 1rem));
	overflow: hidden;
	border-radius: 1rem;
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
	padding: 0.8rem 1rem;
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

export const SidebarFooter = styled.div<{ $collapsed?: boolean }>`
	padding: ${(props) => (props.$collapsed ? "0.75rem 0.5rem" : "0.75rem 1rem")};
	text-align: center;
	margin-bottom: 0.5rem;
`;

export const DeveloperLink = styled.a`
	font-size: 0.625rem;
	font-weight: 800;
	text-transform: uppercase;
	letter-spacing: 0.2em;
	color: ${(props) => props.theme.colors.mutedForeground};
	text-decoration: none;
	transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
	opacity: 0.5;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 2px;

	&:hover {
		opacity: 1;
		color: ${(props) => props.theme.colors.primary};
		transform: translateY(-1px);
	}

	span {
		font-size: 0.5rem;
		font-weight: 600;
		opacity: 0.8;
	}
`;

import styled from "@emotion/styled";
import { theme } from "../../../core/styles/theme";

export type BadgeVariant =
	| "success"
	| "warning"
	| "danger"
	| "info"
	| "default"
	| "primary";

interface BadgeProps {
	variant?: BadgeVariant;
	size?: "sm" | "md";
}

const getVariantStyles = (variant: BadgeVariant = "default", themeObj: any) => {
	const isDark = themeObj.mode === "dark";
	
	switch (variant) {
		case "success":
			return `
        background-color: ${themeObj.colors.status.success}15;
        color: ${themeObj.colors.status.success};
        border: 1px solid ${themeObj.colors.status.success}33;
      `;
		case "warning":
			return `
        background-color: ${themeObj.colors.status.warning}15;
        color: ${themeObj.colors.status.warning};
        border: 1px solid ${themeObj.colors.status.warning}33;
      `;
		case "danger":
			return `
        background-color: ${themeObj.colors.status.error}15;
        color: ${themeObj.colors.status.error};
        border: 1px solid ${themeObj.colors.status.error}33;
      `;
		case "info":
			return `
        background-color: ${themeObj.colors.status.info}15;
        color: ${themeObj.colors.status.info};
        border: 1px solid ${themeObj.colors.status.info}33;
      `;
		case "primary":
			return `
        background-color: ${themeObj.colors.primary};
        color: ${themeObj.colors.white};
        border: 1px solid transparent;
      `;
		default:
			return `
        background-color: ${themeObj.colors.muted};
        color: ${themeObj.colors.mutedForeground};
        border: 1px solid ${themeObj.colors.border};
      `;
	}
};

export const Badge = styled.span<BadgeProps>`
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 0.375rem;
	padding: ${(props) =>
		props.size === "sm" ? "0.25rem 0.65rem" : "0.42rem 0.95rem"};
	font-size: ${(props) => (props.size === "sm" ? "0.62rem" : "0.72rem")};
	font-weight: 900;
	text-transform: uppercase;
	letter-spacing: 0.12em;
	border-radius: 9999px;
	white-space: nowrap;
	transition: all 0.3s ease;
	backdrop-filter: blur(10px);

	${(props) => getVariantStyles(props.variant, props.theme)}

	svg {
		width: ${(props) => (props.size === "sm" ? "0.75rem" : "0.875rem")};
		height: ${(props) => (props.size === "sm" ? "0.75rem" : "0.875rem")};
	}
`;

export default Badge;

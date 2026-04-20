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

const getVariantStyles = (variant: BadgeVariant = "default") => {
	switch (variant) {
		case "success":
			return `
        background-color: rgba(16, 185, 129, 0.1);
        color: #34d399;
        border: 1px solid rgba(16, 185, 129, 0.2);
      `;
		case "info":
			return `
        background-color: rgba(59, 130, 246, 0.1);
        color: #60a5fa;
        border: 1px solid rgba(59, 130, 246, 0.2);
      `;
		case "danger":
			return `
        background-color: rgba(239, 68, 68, 0.1);
        color: #f87171;
        border: 1px solid rgba(239, 68, 68, 0.2);
      `;
		case "warning":
			return `
        background-color: rgba(245, 158, 11, 0.1);
        color: #fbbf24;
        border: 1px solid rgba(245, 158, 11, 0.2);
      `;
		case "primary":
			return `
        background-color: #2563eb;
        color: white;
        box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
      `;
		default:
			return `
        background-color: rgba(255, 255, 255, 0.05);
        color: rgba(255, 255, 255, 0.8);
        border: 1px solid rgba(255, 255, 255, 0.1);
      `;
	}
};

export const Badge = styled.span<BadgeProps>`
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 0.375rem;
	padding: ${(props) =>
		props.size === "sm" ? "0.125rem 0.5rem" : "0.25rem 0.75rem"};
	font-size: ${(props) => (props.size === "sm" ? "0.625rem" : "0.7rem")};
	font-weight: 800;
	text-transform: uppercase;
	letter-spacing: 0.05em;
	border-radius: ${theme.borderRadius.full};
	white-space: nowrap;

	${(props) => getVariantStyles(props.variant)}

	svg {
		width: ${(props) => (props.size === "sm" ? "0.75rem" : "0.875rem")};
		height: ${(props) => (props.size === "sm" ? "0.75rem" : "0.875rem")};
	}
`;

export default Badge;

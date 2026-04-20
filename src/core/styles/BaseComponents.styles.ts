import styled from "@emotion/styled";
import { theme } from "./theme";

export const PageContainer = styled.div`
	padding: 1rem 0.75rem;
	display: flex;
	flex-direction: column;
	gap: 1rem;
	height: 100%;
	min-height: 0;
	width: 100%;
	overflow: hidden;
	background-color: ${theme.colors.background};
	container-type: inline-size;

	@media (min-width: 640px) {
		padding-left: 1rem;
		padding-right: 1rem;
	}

	@media (min-width: 1024px) {
		padding-left: 1rem;
		padding-right: 1rem;
	}
`;

export const PageHeader = styled.div`
	margin-bottom: 1rem;
`;

export const UnifiedCard = styled.div<{ padding?: string }>`
	background-color: ${theme.colors.card};
	border-radius: ${theme.borderRadius.md};
	border: 1px solid ${theme.colors.border};
	padding: ${(props) => props.padding || "1.5rem"};
	box-shadow: ${theme.shadows.md};
	transition: ${theme.transitions.default};
	container-type: inline-size;
	min-width: 200px;
	overflow: hidden;
	flex-shrink: 0;

	&:hover {
		box-shadow: ${theme.shadows.lg};
		border-color: ${theme.colors.primary}22;
	}
`;

export const GlassPanel = styled.div`
	background: rgba(255, 255, 255, 0.7);
	backdrop-filter: blur(12px);
	-webkit-backdrop-filter: blur(12px);
	border: 1px solid rgba(255, 255, 255, 0.3);
	border-radius: 2rem;
	box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.05);
`;

export const Card = UnifiedCard; // Alias for backward compatibility

export const StatCard = styled(UnifiedCard)`
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	background-color: ${theme.colors.card};
	animation: slideInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
	container-type: inline-size;
	min-width: 220px;
	width: 100%;
	overflow: hidden;

	&:hover {
		transform: translateY(-4px);
		box-shadow: ${theme.shadows.xl};
	}

	@keyframes slideInUp {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.label {
		font-size: 0.625rem;
		color: ${theme.colors.slate[400]};
		font-weight: 900;
		text-transform: uppercase;
		letter-spacing: 0.15em;
	}

	.value {
		font-size: 1.5rem;
		font-weight: 950;
		color: ${theme.colors.slate[900]};
		margin-top: 0.5rem;
		letter-spacing: -0.04em;
		line-height: 1;
	}

	.icon-wrapper {
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 1rem;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
	}
`;

export const Badge = styled.span<{
	variant?: "success" | "warning" | "danger" | "info" | "default";
}>`
	display: inline-flex;
	align-items: center;
	gap: 0.375rem;
	padding: 0.375rem 0.75rem;
	font-size: 0.625rem;
	font-weight: 900;
	border-radius: ${theme.borderRadius.full};
	text-transform: uppercase;
	letter-spacing: 0.05em;

	${(props) => {
		switch (props.variant) {
			case "success":
				return `
          background-color: ${theme.colors.emerald[50]};
          color: ${theme.colors.status.success};
          border: 1px solid ${theme.colors.emerald[100]};
        `;
			case "info":
				return `
          background-color: ${theme.colors.secondary};
          color: ${theme.colors.primary};
          border: 1px solid ${theme.colors.border};
        `;
			case "danger":
				return `
          background-color: ${theme.colors.red[50]};
          color: ${theme.colors.status.error};
          border: 1px solid ${theme.colors.red[100]};
        `;
			case "warning":
				return `
          background-color: ${theme.colors.orange[50]};
          color: ${theme.colors.status.warning};
          border: 1px solid ${theme.colors.orange[100]};
        `;
			default:
				return `
          background-color: ${theme.colors.slate[50]};
          color: ${theme.colors.slate[600]};
          border: 1px solid ${theme.colors.slate[200]};
        `;
		}
	}}
`;

export const Button = styled.button<{
	variant?:
		| "primary"
		| "secondary"
		| "outline"
		| "ghost"
		| "danger"
		| "warning"
		| "success";
	size?: "sm" | "md" | "lg";
}>`
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 0.625rem;
	font-weight: 900;
	text-transform: uppercase;
	letter-spacing: 0.1em;
	border-radius: ${theme.borderRadius.md};
	transition: ${theme.transitions.default};
	cursor: pointer;
	border: 1px solid transparent;

	${(props) => {
		switch (props.size) {
			case "sm":
				return "padding: 0.5rem 1rem; font-size: 0.625rem;";
			case "lg":
				return "padding: 1rem 2rem; font-size: 0.875rem;";
			default:
				return "padding: 0.75rem 1.5rem; font-size: 0.75rem;";
		}
	}}

	${(props) => {
		switch (props.variant) {
			case "primary":
				return `
          background-color: ${theme.colors.primary};
          color: white;
          box-shadow: ${theme.shadows.md};
          &:hover { background-color: ${theme.colors.slate[800]}; transform: translateY(-1px); box-shadow: ${theme.shadows.lg}; }
          &:active { transform: translateY(0); scale: 0.98; }
        `;
			case "secondary":
				return `
          background-color: ${theme.colors.secondary};
          color: ${theme.colors.primary};
          &:hover { background-color: ${theme.colors.slate[200]}; }
        `;
			case "outline":
				return `
          background-color: transparent;
          border-color: ${theme.colors.border};
          color: ${theme.colors.primary};
          &:hover { background-color: ${theme.colors.secondary}; border-color: ${theme.colors.primary}; }
        `;
			case "success":
				return `
          background-color: ${theme.colors.status.success};
          color: white;
          box-shadow: ${theme.shadows.md};
          &:hover { opacity: 0.9; transform: translateY(-1px); }
        `;
			case "danger":
				return `
          background-color: ${theme.colors.status.error};
          color: white;
          box-shadow: ${theme.shadows.md};
          &:hover { opacity: 0.9; transform: translateY(-1px); }
        `;
			case "warning":
				return `
          background-color: ${theme.colors.status.warning};
          color: white;
          box-shadow: ${theme.shadows.md};
          &:hover { opacity: 0.9; transform: translateY(-1px); }
        `;
			case "ghost":
				return `
          background-color: transparent;
          color: ${theme.colors.mutedForeground};
          &:hover { background-color: ${theme.colors.secondary}; color: ${theme.colors.foreground}; }
        `;
			default:
				return `
          background-color: ${theme.colors.primary};
          color: white;
          &:hover { opacity: 0.9; }
        `;
		}
	}}
`;

export const Input = styled.input`
	width: 100%;
	padding: 0.75rem 1rem;
	border: 1px solid ${theme.colors.border};
	border-radius: ${theme.borderRadius.md};
	font-size: 0.8125rem;
	font-weight: 400;
	transition: ${theme.transitions.fast};
	background-color: ${theme.colors.white};

	&::placeholder {
		color: ${theme.colors.mutedForeground};
		font-weight: 400;
	}

	&:focus {
		outline: none;
		border-color: ${theme.colors.primary};
		box-shadow: 0 0 0 3px ${theme.colors.primary}11;
	}
`;

export const ActionRow = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	flex-wrap: wrap;
	margin-bottom: 1.5rem;
`;

export const FilterGroup = styled.div`
	display: flex;
	align-items: center;
	gap: 0.75rem;
	flex-wrap: wrap;
`;

export const IconButton = styled.button`
	display: flex;
	align-items: center;
	justify-content: center;
	width: 2.5rem;
	height: 2.5rem;
	border-radius: 1rem;
	color: ${theme.colors.slate[400]};
	background-color: white;
	border: 1px solid ${theme.colors.gray[100]};
	transition: ${theme.transitions.fast};
	cursor: pointer;

	&:hover {
		background-color: ${theme.colors.gray[50]};
		color: ${theme.colors.slate[900]};
		border-color: ${theme.colors.gray[300]};
	}
`;

export const Grid = styled.div<{
	columns?: { default: number; md?: number; lg?: number };
	gap?: string;
}>`
	display: grid;
	grid-template-columns: repeat(
		${(props) => props.columns?.default || 1},
		minmax(min-content, 1fr)
	);
	gap: ${(props) => props.gap || "1.5rem"};

	@media (min-width: 768px) {
		grid-template-columns: repeat(
			${(props) => props.columns?.md || props.columns?.default || 1},
			minmax(min-content, 1fr)
		);
	}

	@media (min-width: 1024px) {
		grid-template-columns: repeat(
			${(props) =>
				props.columns?.lg || props.columns?.md || props.columns?.default || 1},
			minmax(min-content, 1fr)
		);
	}
`;

export const MainLayout7030 = styled.div`
	display: flex;
	flex-direction: column;
	height: 100%;
	min-height: 0;
	gap: 1.5rem;
	width: 100%;

	@media (min-width: 1024px) {
		flex-direction: row;
	}
`;

export const LeftColumn = styled.div`
	flex: 1;
	height: 100%;
	min-height: 0;
	min-width: 0;
	display: flex;
	flex-direction: column;

	@media (min-width: 1024px) {
		flex: 0 0 70%;
		max-width: 70%;
	}
`;

export const RightColumn = styled.div`
	display: none;

	@media (min-width: 1024px) {
		display: flex;
		flex-direction: column;
		flex: 0 0 30%;
		max-width: 30%;
		height: 100%;
		min-height: 0;
		min-width: 0;
		container-type: inline-size;
	}
`;

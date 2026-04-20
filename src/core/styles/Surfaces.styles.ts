import styled from "@emotion/styled";

export const UnifiedCard = styled.div<{ padding?: string }>`
	background-color: ${(props) => props.theme.colors.card};
	backdrop-filter: blur(16px);
	-webkit-backdrop-filter: blur(16px);
	border-radius: 2rem;
	border: 1px solid ${(props) => props.theme.colors.border};
	padding: ${(props) => props.padding || "2rem"};
	transition: ${(props) => props.theme.transitions.default};
	container-type: inline-size;
	min-width: min-content;
	box-shadow: ${(props) =>
		props.theme.mode === "dark"
			? "0 4px 20px rgba(0, 0, 0, 0.15)"
			: "0 4px 20px rgba(8, 28, 61, 0.08)"};
	overflow: hidden;
	flex-shrink: 0;

	&:hover {
		filter: brightness(1.02);
		transform: translateY(-1px);
	}
`;

export const StatCard = styled(UnifiedCard)`
	display: flex;
	flex-direction: column;
	gap: 1.5rem;
	background-color: ${(props) =>
		props.theme.mode === "dark"
			? "rgba(255, 255, 255, 0.02)"
			: "rgba(255, 255, 255, 0.4)"}; // Lighter matte for stat cards
	padding: 2rem;
	animation: slideInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
	min-width: 260px;
	width: 100%;

	&:hover {
		background-color: ${(props) =>
			props.theme.mode === "dark"
				? "rgba(255, 255, 255, 0.04)"
				: "rgba(255, 255, 255, 0.7)"}; // Matte hover tint
		border-color: ${(props) => props.theme.colors.primary}44;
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
		color: ${(props) => props.theme.colors.mutedForeground};
		font-weight: 900;
		text-transform: uppercase;
		letter-spacing: 0.15em;
	}

	.value {
		font-size: 1.75rem;
		font-weight: 950;
		color: ${(props) => props.theme.colors.foreground};
		margin-top: 0.5rem;
		letter-spacing: -0.04em;
		line-height: 1;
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
	border-radius: 9999px;
	text-transform: uppercase;
	letter-spacing: 0.05em;
	transition: all 0.3s ease;

	${(props) => {
		const isDark = props.theme.mode === "dark";
		switch (props.variant) {
			case "success":
				return `
          background-color: ${isDark ? "rgba(16, 185, 129, 0.1)" : "rgba(16, 185, 129, 0.15)"};
          color: #10b981;
          border: 1px solid rgba(16, 185, 129, 0.2);
        `;
			case "danger":
				return `
          background-color: ${isDark ? "rgba(239, 68, 68, 0.1)" : "rgba(239, 68, 68, 0.15)"};
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.2);
        `;
			case "warning":
				return `
          background-color: ${isDark ? "rgba(245, 158, 11, 0.1)" : "rgba(245, 158, 11, 0.15)"};
          color: #f59e0b;
          border: 1px solid rgba(245, 158, 11, 0.2);
        `;
			case "info":
				return `
          background-color: ${isDark ? "rgba(59, 130, 246, 0.1)" : "rgba(59, 130, 246, 0.15)"};
          color: #3b82f6;
          border: 1px solid rgba(59, 130, 246, 0.2);
        `;
			default:
				return `
          background-color: ${isDark ? "rgba(255, 255, 255, 0.05)" : props.theme.colors.muted};
          color: ${props.theme.colors.foreground};
          border: 1px solid ${isDark ? "rgba(255, 255, 255, 0.1)" : props.theme.colors.border};
        `;
		}
	}}
`;

export const GlassPanel = styled.div`
	background: ${(props) => props.theme.colors.glassBackground};
	backdrop-filter: blur(16px);
	-webkit-backdrop-filter: blur(16px);
	border: 1px solid ${(props) => props.theme.colors.glassBorder};
	border-radius: 1.5rem;
	box-shadow: ${(props) =>
		props.theme.mode === "dark"
			? "0 8px 32px rgba(0, 0, 0, 0.2)"
			: "0 8px 32px rgba(8, 28, 61, 0.05)"};
`;

export const Card = UnifiedCard; // Alias for backward compatibility

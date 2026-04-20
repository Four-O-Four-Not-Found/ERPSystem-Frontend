import styled from "@emotion/styled";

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
	border: 1px solid transparent;
	overflow: hidden;
	position: relative;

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
		const isDark = props.theme.mode === 'dark';
		switch (props.variant) {
			case "primary":
				return `
          background-color: ${props.theme.colors.primary};
          color: ${props.theme.colors.white};
          box-shadow: ${props.theme.shadows.sm};
          border: 1px solid rgba(255, 255, 255, 0.1);
          &:hover { filter: brightness(1.1); transform: translateY(-1px); }
          &:active { transform: scale(0.96); transition: ${props.theme.transitions.fast}; }
        `;
			case "secondary":
				return `
          background-color: ${props.theme.colors.card};
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          color: ${props.theme.colors.foreground};
          border: 1px solid ${props.theme.colors.border};
          border-radius: 9999px;
          &:hover { filter: brightness(1.05); }
          &:active { transform: scale(0.96); }
        `;
			case "outline":
				return `
          background-color: transparent;
          border-color: ${props.theme.colors.border};
          color: ${props.theme.colors.foreground};
          &:hover { background-color: ${props.theme.colors.card}; }
          &:active { transform: scale(0.96); }
        `;
			case "ghost":
				return `
          background-color: transparent;
          color: ${props.theme.colors.mutedForeground};
          &:hover { 
						color: ${props.theme.colors.foreground}; 
						background-color: ${props.theme.mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(8, 28, 61, 0.02)'}; 
					}
          &:active { transform: scale(0.96); }
        `;
			default:
				return `
          background-color: ${props.theme.colors.primary};
          color: ${props.theme.colors.white};
          &:hover { filter: brightness(1.1); }
          &:active { transform: scale(0.96); }
        `;
		}
	}}
`;

export const Input = styled.input`
	width: 100%;
	padding: 0.875rem 1.5rem;
	border: 1px solid ${(props) => props.theme.colors.border};
	border-radius: 1rem;
	font-size: 0.875rem;
	font-weight: 600;
	transition: ${(props) => props.theme.transitions.fast};
	background-color: ${(props) => props.theme.colors.card};
	color: ${(props) => props.theme.colors.foreground};
	backdrop-filter: blur(10px);

	&::placeholder {
		color: ${(props) => props.theme.colors.mutedForeground};
		font-weight: 500;
	}

	&:focus {
		outline: none;
		border-color: ${(props) => props.theme.colors.primary}80;
		background-color: ${(props) =>
			props.theme.mode === "dark"
				? "rgba(255, 255, 255, 0.05)"
				: "rgba(255, 255, 255, 0.9)"};
		box-shadow: 0 0 0 4px ${(props) => props.theme.colors.primary}15;
	}
`;

export const IconButton = styled.button<{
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
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 1rem;
	transition: ${(props) => props.theme.transitions.default};
	cursor: pointer;
	backdrop-filter: blur(10px);

	${(props) => {
		switch (props.size) {
			case "sm":
				return "width: 2rem; height: 2rem;";
			case "lg":
				return "width: 3.5rem; height: 3.5rem;";
			default:
				return "width: 2.75rem; height: 2.75rem;";
		}
	}}

	${(props) => {
		const isDark = props.theme.mode === "dark";
		switch (props.variant) {
			case "primary":
				return `
          background-color: ${props.theme.colors.primary};
          color: ${props.theme.colors.white};
          border: 1px solid rgba(255, 255, 255, 0.1);
          &:hover { filter: brightness(1.1); transform: scale(1.05); }
        `;
			case "secondary":
				return `
          background-color: ${props.theme.colors.card};
          color: ${props.theme.colors.foreground};
          border: 1px solid ${props.theme.colors.border};
          &:hover { background-color: ${props.theme.colors.glassBackground}; transform: scale(1.05); }
        `;
			case "outline":
				return `
          background-color: transparent;
          border: 1px solid ${props.theme.colors.border};
          color: ${props.theme.colors.foreground};
          &:hover { background-color: ${props.theme.colors.card}; transform: scale(1.05); }
        `;
			case "danger":
				return `
          background-color: ${props.theme.colors.status.error}15;
          color: ${props.theme.colors.status.error};
          border: 1px solid ${props.theme.colors.status.error}33;
          &:hover { background-color: ${props.theme.colors.status.error}; color: white; transform: scale(1.05); }
        `;
			case "success":
				return `
          background-color: ${props.theme.colors.status.success}15;
          color: ${props.theme.colors.status.success};
          border: 1px solid ${props.theme.colors.status.success}33;
          &:hover { background-color: ${props.theme.colors.status.success}; color: white; transform: scale(1.05); }
        `;
			default:
				return `
          background-color: ${props.theme.colors.card};
          color: ${props.theme.colors.mutedForeground};
          border: 1px solid ${props.theme.colors.border};
          &:hover { color: ${props.theme.colors.foreground}; border-color: ${props.theme.colors.primary}44; transform: scale(1.05); }
        `;
		}
	}}

	&:active {
		transform: scale(0.95);
	}
`;

export const SearchInputWrapper = styled.div`
	position: relative;
	width: 100%;

	svg {
		position: absolute;
		left: 1.25rem;
		top: 50%;
		transform: translateY(-50%);
		color: ${(props) => props.theme.colors.mutedForeground};
		pointer-events: none;
		z-index: 10;
	}

	input {
		padding-left: 3.25rem;
	}
`;

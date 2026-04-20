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
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 0.625rem;
	font-weight: 800;
	text-transform: uppercase;
	letter-spacing: 0.08em;
	border-radius: 12px;
	transition: ${(props) => props.theme.transitions.default};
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
		const isDark = props.theme.mode === 'dark';
		switch (props.variant) {
			case "primary":
				return `
          background-color: ${props.theme.colors.primary};
          color: ${props.theme.mode === 'dark' ? props.theme.colors.foreground : props.theme.colors.white};
          box-shadow: 0 4px 20px rgba(8, 28, 61, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.1);
          &:hover { filter: brightness(1.1); }
          &:active { transform: scale(0.96); }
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
          color: white;
          &:active { transform: scale(0.96); }
        `;
		}
	}}
`;

export const Input = styled.input`
	width: 100%;
	padding: 0.75rem 1.25rem;
	border: 1px solid ${(props) => props.theme.colors.border};
	border-radius: 12px;
	font-size: 0.875rem;
	font-weight: 500;
	transition: ${(props) => props.theme.transitions.fast};
	background-color: ${(props) => props.theme.colors.glassBackground};
	color: ${(props) => props.theme.colors.foreground};

	&::placeholder {
		color: ${(props) => props.theme.colors.mutedForeground};
	}

	&:focus {
		outline: none;
		border-color: ${(props) => props.theme.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(8, 28, 61, 0.1)'};
		box-shadow: 0 0 0 4px ${(props) => props.theme.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(8, 28, 61, 0.05)'};
	}
`;

export const IconButton = styled.button`
	display: flex;
	align-items: center;
	justify-content: center;
	width: 2.5rem;
	height: 2.5rem;
	border-radius: 12px;
	color: ${(props) => props.theme.colors.mutedForeground};
	background-color: ${(props) => props.theme.colors.card};
	border: 1px solid ${(props) => props.theme.colors.border};
	transition: ${(props) => props.theme.transitions.fast};
	cursor: pointer;
	backdrop-filter: blur(10px);

	&:hover {
		background-color: ${(props) => props.theme.colors.glassBackground};
		color: ${(props) => props.theme.colors.foreground};
		border-color: ${(props) => props.theme.colors.primary}44;
	}
`;

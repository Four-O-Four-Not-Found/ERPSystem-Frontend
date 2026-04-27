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
	transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
	border-radius: 9999px;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 0.5rem;
	font-weight: 600;
	cursor: pointer;

	${(props) => {
		switch (props.size) {
			case "sm":
				return "padding: 0.5rem 1.25rem; font-size: 0.75rem;";
			case "lg":
				return "padding: 1rem 2.5rem; font-size: 1rem;";
			default:
				return "padding: 0.75rem 1.75rem; font-size: 0.875rem;";
		}
	}}

	${(props) => {
		const isDark = props.theme.mode === "dark";
		switch (props.variant) {
			case "primary":
				return `
          background-color: ${props.theme.colors.primary};
          color: white;
          box-shadow: 0 4px 12px rgba(8, 28, 61, 0.15);
          border: 1px solid rgba(255, 255, 255, 0.05);
          &:hover { 
            filter: brightness(1.1); 
            box-shadow: 0 4px 20px rgba(8, 28, 61, 0.5);
            transform: translateY(-1px);
          }
          &:active { transform: scale(0.96); }
        `;
			case "secondary":
				return `
          background-color: ${props.theme.colors.card};
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          color: ${props.theme.colors.foreground};
          border: 1px solid ${props.theme.colors.border};
          &:hover { 
            background-color: ${props.theme.colors.glassBackground}; 
            border-color: ${props.theme.colors.primary}44;
          }
          &:active { transform: scale(0.96); }
        `;
			case "outline":
				return `
          background-color: transparent;
          border: 1px solid ${props.theme.colors.border};
          color: ${props.theme.colors.foreground};
          &:hover { 
            background-color: ${props.theme.colors.card}; 
            border-color: ${props.theme.colors.primary}44;
          }
          &:active { transform: scale(0.96); }
        `;
			case "ghost":
				return `
          background-color: transparent;
          color: ${props.theme.colors.mutedForeground};
          &:hover { 
						color: ${props.theme.colors.foreground}; 
						background-color: ${props.theme.colors.card}; 
					}
          &:active { transform: scale(0.96); }
        `;
			default:
				return `
          background-color: ${props.theme.colors.primary};
          color: white;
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
	font-weight: 500;
	transition: all 0.3s ease;
	background-color: ${(props) => props.theme.colors.card};
	color: ${(props) => props.theme.colors.foreground};
	backdrop-filter: blur(8px);

	&::placeholder {
		color: ${(props) => props.theme.colors.mutedForeground};
		opacity: 0.6;
	}

	&:focus {
		outline: none;
		border-color: ${(props) => props.theme.colors.primary}66;
		background-color: ${(props) => props.theme.colors.glassBackground};
		box-shadow: 0 0 0 4px ${(props) => props.theme.colors.primary}10;
	}
`;

export const Select = styled.select`
	width: 100%;
	padding: 0.875rem 1.5rem;
	border: 1px solid ${(props) => props.theme.colors.border};
	border-radius: 1rem;
	font-size: 0.875rem;
	font-weight: 500;
	transition: all 0.3s ease;
	background-color: ${(props) => props.theme.colors.card};
	color: ${(props) => props.theme.colors.foreground};
	backdrop-filter: blur(8px);
	appearance: none;
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
	background-repeat: no-repeat;
	background-position: right 1.5rem center;
	background-size: 1rem;

	&:focus {
		outline: none;
		border-color: ${(props) => props.theme.colors.primary}66;
		background-color: ${(props) => props.theme.colors.glassBackground};
		box-shadow: 0 0 0 4px ${(props) => props.theme.colors.primary}10;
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

export const Textarea = styled.textarea`
	width: 100%;
	padding: 1rem 1.5rem;
	border: 1px solid ${(props) => props.theme.colors.border};
	border-radius: 1.25rem;
	font-size: 0.875rem;
	font-weight: 500;
	transition: all 0.3s ease;
	background-color: ${(props) => props.theme.colors.card};
	color: ${(props) => props.theme.colors.foreground};
	backdrop-filter: blur(8px);
	resize: none;
	min-height: 120px;

	&::placeholder {
		color: ${(props) => props.theme.colors.mutedForeground};
		opacity: 0.6;
	}

	&:focus {
		outline: none;
		border-color: ${(props) => props.theme.colors.primary}66;
		background-color: ${(props) => props.theme.colors.glassBackground};
		box-shadow: 0 0 0 4px ${(props) => props.theme.colors.primary}10;
	}
`;

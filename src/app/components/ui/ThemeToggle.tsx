import { Moon, Sun } from "lucide-react";
import styled from "@emotion/styled";
import { useThemeMode } from "../../../core/context/ThemeContext";

const ToggleButton = styled.button`
	display: flex;
	align-items: center;
	justify-content: center;
	width: 2.5rem;
	height: 2.5rem;
	border-radius: 12px;
	background: ${(props) => props.theme.colors.card};
	border: 1px solid ${(props) => props.theme.colors.border};
	color: ${(props) => props.theme.colors.foreground};
	cursor: pointer;
	transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
	backdrop-filter: blur(20px);
	box-shadow: ${(props) => props.theme.shadows.sm};

	&:hover {
		background: ${(props) => props.theme.colors.primary};
		transform: scale(1.05);
		border-color: ${(props) => props.theme.colors.primary}44;
		color: ${(props) => props.theme.colors.white};
	}

	&:active {
		transform: scale(0.95);
	}
`;

export const ThemeToggle = () => {
	const { mode, toggleMode } = useThemeMode();

	return (
		<ToggleButton
			type="button"
			onClick={toggleMode}
			title={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
			aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
		>
			{mode === "dark" ? <Sun size={18} /> : <Moon size={18} />}
		</ToggleButton>
	);
};

export default ThemeToggle;

import { Sun, Moon } from "lucide-react";
import styled from "@emotion/styled";
import { useThemeMode } from "../../../core/context/ThemeContext";

const ToggleButton = styled.button`
	display: flex;
	align-items: center;
	justify-content: center;
	width: 2.5rem;
	height: 2.5rem;
	border-radius: 12px;
	background: ${(props) =>
		props.theme.mode === "light"
			? props.theme.colors.white
			: props.theme.colors.card};
	border: 1px solid ${(props) => props.theme.colors.border};
	color: ${(props) =>
		props.theme.mode === "light"
			? props.theme.colors.primary
			: props.theme.colors.foreground};
	cursor: pointer;
	transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
	backdrop-filter: blur(20px);
	box-shadow: ${(props) =>
		props.theme.mode === "light"
			? "0 12px 24px rgba(8, 28, 61, 0.08)"
			: "none"};

	&:hover {
		background: ${(props) =>
			props.theme.mode === "light"
				? props.theme.colors.primary
				: props.theme.colors.glassBackground};
		transform: scale(1.05);
		border-color: ${(props) => props.theme.colors.primary}44;
		color: ${(props) => props.theme.colors.white};
	}

	&:active {
		transform: scale(0.95);
	}
`;

export const ThemeToggle = () => {
	const { mode, toggleTheme } = useThemeMode();

	return (
		<ToggleButton
			onClick={toggleTheme}
			title={`Switch to ${mode === "light" ? "Dark" : "Light"} Mode`}
		>
			{mode === "light" ? <Moon size={18} /> : <Sun size={18} />}
		</ToggleButton>
	);
};

export default ThemeToggle;

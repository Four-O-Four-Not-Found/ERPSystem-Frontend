import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { ThemeProvider } from "@emotion/react";
import { darkTheme, lightTheme } from "../styles/theme";

export type ThemeMode = "light" | "dark";

interface ThemeContextType {
	mode: ThemeMode;
	toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useThemeMode = () => {
	const context = useContext(ThemeContext);
	if (!context) throw new Error("useThemeMode must be used within a ThemeModeProvider");
	return context;
};

interface ThemeModeProviderProps {
	children: ReactNode;
}

export const ThemeModeProvider = ({ children }: ThemeModeProviderProps) => {
	const [mode, setMode] = useState<ThemeMode>(() => {
		const saved = localStorage.getItem("theme-mode");
		return (saved as ThemeMode) || "dark";
	});

	const toggleTheme = () => {
		const next = mode === "light" ? "dark" : "light";
		setMode(next);
		localStorage.setItem("theme-mode", next);
	};

	const theme = mode === "light" ? lightTheme : darkTheme;

	return (
		<ThemeContext.Provider value={{ mode, toggleTheme }}>
			<ThemeProvider theme={theme}>
				{children}
			</ThemeProvider>
		</ThemeContext.Provider>
	);
};

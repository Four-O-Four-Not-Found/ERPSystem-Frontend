import { createContext, useContext, useEffect, ReactNode } from "react";
import { ThemeProvider } from "@emotion/react";
import { lightTheme } from "../styles/theme";

export type ThemeMode = "light";

interface ThemeContextType {
	mode: ThemeMode;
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
	useEffect(() => {
		const root = document.documentElement;
		root.classList.remove("dark");
		root.dataset.theme = "light";
		root.style.colorScheme = "light";
		localStorage.setItem("theme-mode", "light");
	}, []);

	return (
		<ThemeContext.Provider value={{ mode: "light" }}>
			<ThemeProvider theme={lightTheme}>
				{children}
			</ThemeProvider>
		</ThemeContext.Provider>
	);
};

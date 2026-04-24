import {
	createContext,
	useContext,
	useEffect,
	useMemo,
	useState,
	ReactNode,
} from "react";
import { ThemeProvider } from "@emotion/react";
import { darkTheme, lightTheme } from "../styles/theme";

export type ThemeMode = "light" | "dark";

interface ThemeContextType {
	mode: ThemeMode;
	toggleMode: () => void;
	setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
const AUTH_STORAGE_KEY = "waresense-auth";

const getStoredRole = () => {
	try {
		const storedUser = localStorage.getItem(AUTH_STORAGE_KEY);
		if (!storedUser) return null;
		const parsedUser = JSON.parse(storedUser) as { staff_type?: string };
		return parsedUser.staff_type ?? null;
	} catch {
		return null;
	}
};

const shouldForceLightMode = () => {
	const pathname = window.location.pathname;
	const role = getStoredRole();

	return (
		role === "cashier" ||
		pathname === "/pos" ||
		pathname === "/pos-history" ||
		pathname.startsWith("/pos/")
	);
};

export const useThemeMode = () => {
	const context = useContext(ThemeContext);
	if (!context) throw new Error("useThemeMode must be used within a ThemeModeProvider");
	return context;
};

interface ThemeModeProviderProps {
	children: ReactNode;
}

const STORAGE_KEY = "theme-mode";

export const ThemeModeProvider = ({ children }: ThemeModeProviderProps) => {
	const [forceLightMode, setForceLightMode] = useState(() => shouldForceLightMode());
	const [mode, setMode] = useState<ThemeMode>(() => {
		const storedMode = localStorage.getItem(STORAGE_KEY);
		return storedMode === "dark" ? "dark" : "light";
	});
	const resolvedMode = forceLightMode ? "light" : mode;

	useEffect(() => {
		const syncForcedMode = () => {
			setForceLightMode(shouldForceLightMode());
		};

		syncForcedMode();
		window.addEventListener("auth:changed", syncForcedMode);
		window.addEventListener("popstate", syncForcedMode);

		return () => {
			window.removeEventListener("auth:changed", syncForcedMode);
			window.removeEventListener("popstate", syncForcedMode);
		};
	}, []);

	useEffect(() => {
		const root = document.documentElement;
		root.classList.toggle("dark", resolvedMode === "dark");
		root.dataset.theme = resolvedMode;
		root.style.colorScheme = resolvedMode;
		localStorage.setItem(STORAGE_KEY, mode);
	}, [mode, resolvedMode]);

	const value = useMemo(
		() => ({
			mode: resolvedMode,
			toggleMode: () =>
				setMode((currentMode) =>
					currentMode === "light" ? "dark" : "light",
				),
			setMode,
		}),
		[resolvedMode],
	);

	return (
		<ThemeContext.Provider value={value}>
			<ThemeProvider theme={resolvedMode === "dark" ? darkTheme : lightTheme}>
				{children}
			</ThemeProvider>
		</ThemeContext.Provider>
	);
};

import { RouterProvider } from "react-router";
import { Provider } from "react-redux";
import { store } from "./store";
import { router } from "./routes";
import { Toaster } from "./components/ui/sonner";
import { ThemeModeProvider } from "../core/context/ThemeContext";
import AppErrorBoundary from "./components/AppErrorBoundary";

export default function App() {
	return (
		<AppErrorBoundary>
			<Provider store={store}>
				<ThemeModeProvider>
					<RouterProvider router={router} />
					<Toaster position="top-right" expand={false} richColors />
				</ThemeModeProvider>
			</Provider>
		</AppErrorBoundary>
	);
}

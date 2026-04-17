import { RouterProvider } from "react-router";
import { Provider } from "react-redux";
import { ThemeProvider } from "@emotion/react";
import { store } from "./store";
import { router } from "./routes";
import { Toaster } from "./components/ui/sonner";
import { theme } from "../core/styles/theme";

export default function App() {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <RouterProvider router={router} />
        <Toaster position="top-right" richColors />
      </ThemeProvider>
    </Provider>
  );
}

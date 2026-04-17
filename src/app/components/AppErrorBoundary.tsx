import React, { Component, ErrorInfo, ReactNode } from "react";
import ErrorScreen from "./ErrorScreen";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class AppErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("AppErrorBoundary caught fatal crash:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      // In a real ErrorBoundary, useRouteError won't work, 
      // so we might need a version of ErrorScreen that accepts the error as a prop.
      // But for simplicity in this ERP, we'll reload or show a fallback.
      return <ErrorScreen manualError={this.state.error} />;
    }

    return this.props.children;
  }
}

// Higher order function to wrap ErrorScreen for use in ErrorBoundary
// since useRouteError only works within the Router context.
export default AppErrorBoundary;

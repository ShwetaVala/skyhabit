"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

type Props = { children: ReactNode; fallback?: ReactNode };
type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("UI error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center px-6 text-center">
            <Icon name="error_outline" className="mb-3 text-5xl text-primary/50" />
            <h2 className="text-lg font-bold text-primary">Something went wrong</h2>
            <p className="mt-2 max-w-sm text-sm text-on-surface-variant">
              Please refresh the page or try again later.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="mt-6 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        )
      );
    }
    return this.props.children;
  }
}

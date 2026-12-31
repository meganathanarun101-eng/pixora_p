import React from 'react';
import { RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // Error captured cleanly by boundary fallback UI
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh items-center justify-center bg-p-bg px-4 text-p-text">
          <div className="pixora-card max-w-sm w-full rounded-2xl p-6 text-center space-y-4">
            <h1 className="font-display text-2xl font-bold">Something went wrong</h1>
            <p className="text-sm text-p-muted">
              Pixora ran into an unexpected display error. Reload to continue safely — your saved data is intact.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-p-accent px-5 text-sm font-semibold text-white hover:opacity-95"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Reload Pixora</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

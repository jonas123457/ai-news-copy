import { Component, ErrorInfo, ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application render error', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <main className="mx-auto max-w-2xl px-6 py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Application error</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">The intelligence view could not be rendered.</h1>
        <p className="mt-4 rounded-lg border border-border bg-card p-4 font-mono text-sm text-muted-foreground">
          {this.state.error.message}
        </p>
        <button
          type="button"
          className="mt-6 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background"
          onClick={() => window.location.reload()}
        >
          Reload application
        </button>
      </main>
    );
  }
}
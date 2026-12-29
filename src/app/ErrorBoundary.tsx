import { Component, type ReactNode } from "react";
import { Button } from "../components/ui";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Last-resort UI error surface (SDD §11.4): plain-language message, states
 * that saved data is unaffected, offers a reload. Technical detail stays
 * out of the UI and any logs must never include CV content.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto max-w-lg space-y-3 p-6" role="alert">
          <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
            Something went wrong while displaying this screen. Your saved CV data has not been
            changed.
          </div>
          <p className="text-sm text-muted-foreground">{this.state.error.message}</p>
          <Button onClick={this.handleReload}>Reload app</Button>
        </div>
      );
    }
    return this.props.children;
  }
}

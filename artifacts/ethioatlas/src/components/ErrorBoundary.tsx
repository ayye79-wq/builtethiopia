import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
  /** Changing this (e.g. on navigation) clears a previous error. */
  resetKey?: string;
}

export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Page crashed:", error, info.componentStack);
  }

  componentDidUpdate(prev: Props) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-md" role="alert">
        <h1 className="text-2xl font-serif font-bold mb-3">This page didn't load</h1>
        <p className="text-muted-foreground mb-6">
          Something went wrong on our side. Reloading usually fixes it.
        </p>
        <Button className="rounded-full" onClick={() => window.location.reload()}>
          Reload page
        </Button>
      </div>
    );
  }
}

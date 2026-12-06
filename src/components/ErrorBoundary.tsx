/**
 * Storyloom: error boundary.
 *
 * Catches an unexpected error anywhere in the app and shows a calm recovery screen instead of a blank
 * page. The story is saved in the browser, so reloading brings it back.
 */

import { Component, type ErrorInfo, type ReactNode } from "react";

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(
      "Storyloom could not render the workspace.",
      error,
      info.componentStack,
    );
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="recovery-screen">
        <div>
          <p className="overline">✦ Storyloom</p>
          <h1>Let’s find our way back.</h1>
          <p>
            Something unexpected went wrong. Your last saved story is still
            stored in this browser. Reload to return to it.
          </p>
          <button
            type="button"
            className="solid-button"
            onClick={() => location.reload()}
          >
            Reload Storyloom
          </button>
        </div>
      </main>
    );
  }
}

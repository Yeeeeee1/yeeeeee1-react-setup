import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error', error, errorInfo);
  }

  private reset = () => {
    this.setState({ hasError: false, errorMessage: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <section className="weather-dashboard error-fallback" role="alert">
          <div>
            <h1>Something went wrong</h1>
            <p>The dashboard could not be displayed. Try again.</p>
            <p>
              <strong>Error message:</strong> {this.state.errorMessage}
            </p>
            <button type="button" className="search-button" onClick={this.reset}>
              Try again
            </button>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}

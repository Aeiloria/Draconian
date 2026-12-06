import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught an error:', error, info);
  }

  private handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-screen bg-[#0c0e13] text-[#f0ede6] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#13161f] border border-white/12 rounded-xl p-6 space-y-4 shadow-2xl">
            <h2
              className="text-xl font-bold text-[#e2b66c]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Something Went Wrong
            </h2>
            <p className="text-sm text-[#cfc9be] leading-relaxed">
              The dragon stage or campaign sync hit an unexpected issue. You can reset the view
              below to continue exploring.
            </p>
            {this.state.message && (
              <p className="text-xs font-mono text-[#9e9990] break-words bg-[#0e1017] p-3 rounded-lg border border-white/8">
                {this.state.message.slice(0, 260)}
              </p>
            )}
            <button
              type="button"
              onClick={this.handleReset}
              className="px-4 py-2 text-xs font-semibold rounded-md bg-[#c89648] text-[#0c0e13] hover:bg-[#d8a95d] transition-colors cursor-pointer"
            >
              Return to Bestiary
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

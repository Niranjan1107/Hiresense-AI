import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    let message = error.message || 'An unexpected application error occurred.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        message = parsed.error;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('HireSense ErrorBoundary caught an error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen mesh-bg flex items-center justify-center px-4">
          <div className="saas-card p-8 max-w-md w-full text-center">
            <div className="w-12 h-12 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-rose-500/15 text-rose-500">
              <AlertTriangle size={22} />
            </div>
            <h2 className="text-lg font-bold mb-2" style={{ color: 'var(--hs-text)' }}>
              Something went wrong
            </h2>
            <p className="text-xs mb-6 leading-relaxed" style={{ color: 'var(--hs-text-muted)' }}>
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm"
            >
              <RotateCcw size={15} /> Reload Workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

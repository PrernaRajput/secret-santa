import { recordDiagnosticEvent } from '../../utils/diagnostics';
import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { formatFriendlyFirestoreError } from '../../services/firebase';
import { isDynamicImportError } from '../../utils/lazyWithRetry';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  compact?: boolean;
  overlay?: boolean;
  featureName?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  message: string;
  isChunkError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, State> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '', isChunkError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    if (isDynamicImportError(error)) {
      return {
        hasError: true,
        isChunkError: true,
        message: 'A newer version of the app was loaded or your connection flickered. Tap reload to continue.',
      };
    }
    const friendly = formatFriendlyFirestoreError(
      error,
      'Something unexpected happened in Santa’s workshop.'
    );
    return {
      hasError: true,
      isChunkError: false,
      message: friendly.message,
    };
  }

  componentDidCatch(error: Error) {
    recordDiagnosticEvent('error', 'ReactErrorBoundary', undefined, error.message);
  }

  handleRetry = () => {
    if (this.state.isChunkError) {
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, message: '', isChunkError: false });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.compact) {
        const card = (
          <div className="max-w-sm w-full rounded-3xl bg-amber-50/95 border border-amber-300 p-6 text-center space-y-3 shadow-xl">
            <div className="w-11 h-11 mx-auto rounded-2xl bg-rose-500/15 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              {this.props.featureName
                ? `${this.props.featureName} hit a snowbank`
                : 'This festive activity hit a snowbank'}
            </h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed break-words">
              {this.state.message.slice(0, 180)}
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={this.handleRetry}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {this.state.isChunkError ? 'Reload App' : 'Try Again'}
              </button>
              {this.props.overlay && this.props.onReset && (
                <button
                  type="button"
                  onClick={() => {
                    this.setState({ hasError: false, message: '', isChunkError: false });
                    this.props.onReset?.();
                  }}
                  className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        );

        if (this.props.overlay) {
          return (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            >
              {card}
            </div>
          );
        }

        return card;
      }

      return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-slate-900 border border-white/15 p-8 text-center space-y-5 shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h2 className="font-display text-2xl font-bold">
              Oops! Reindeer tripped on a wire
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed break-words">
              {this.state.message.slice(0, 220)}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Workshop
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export const FeatureErrorBoundary: React.FC<{
  children: React.ReactNode;
  featureName?: string;
  overlay?: boolean;
  onReset?: () => void;
}> = ({ children, featureName, overlay = false, onReset }) => (
  <ErrorBoundary
    compact
    overlay={overlay}
    featureName={featureName}
    onReset={onReset}
  >
    {children}
  </ErrorBoundary>
);

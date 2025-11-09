"use client";
import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallbackUrl?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export default class AuthErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Auth Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container-premium">
          <div className="max-w-md mx-auto py-8">
            <div className="text-center">
              <h2 className="title3 mb-4">Authentication Error</h2>
              <p className="text-text-label2 mb-6">
                There was an issue with your authentication. Please try logging in again.
              </p>
              <button
                onClick={() => {
                  this.setState({ hasError: false });
                  window.location.href = this.props.fallbackUrl || '/';
                }}
                className="btn-primary"
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

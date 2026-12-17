import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-xl rounded-3xl border border-red-500/30 bg-white p-6 text-sm text-[#101410] dark:bg-[#101B14] dark:text-[#F2F6F3]">
          <h2 className="text-lg font-bold text-red-700 dark:text-red-400">
            Something interrupted this view
          </h2>
          <p className="mt-2 break-words text-xs text-[#65736A] dark:text-[#A9B8AF]">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="mt-4 min-h-[40px] rounded-xl bg-[#103B2C] px-4 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
          >
            Recover View
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

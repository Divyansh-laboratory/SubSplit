import React from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

export default class ViewErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error(`SubSplit error caught in view [${this.props.viewName || 'Unknown'}]:`, error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onNavigateHome) {
      this.props.onNavigateHome();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-white rounded-[24px] p-6 sm:p-8 border border-[rgba(15,33,56,0.12)] shadow-md text-center max-w-lg mx-auto my-8 space-y-4 animate-fadeIn">
          <div className="w-12 h-12 rounded-full bg-red-50 text-[#FF6B54] flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>

          <h2 className="font-heading text-lg font-bold text-[#0F2138]">
            Unable to load {this.props.viewName || 'this view'}
          </h2>

          <p className="text-xs text-[#63728A] leading-relaxed">
            A temporary rendering issue occurred. Your data and subscription vaults are safe in local storage.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={this.handleRetry}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-semibold cursor-pointer shadow-xs transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry View</span>
            </button>

            <button
              onClick={this.handleGoHome}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-gray-50 text-[#0F2138] border border-[rgba(15,33,56,0.15)] text-xs font-semibold cursor-pointer transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Back to Dashboard</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

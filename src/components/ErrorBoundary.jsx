import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("SubSplit Application Error caught by ErrorBoundary:", error, errorInfo);
  }

  handleReset = () => {
    try {
      const keysToRemove = [
        'subsplit_vaults_v6',
        'subsplit_usage_v6',
        'subsplit_cookie_consent_v1',
        'subsplit_auth_user_v1',
        'subsplit_all_users_v1',
        'subsplit_currency',
        'subsplit_spends_v2',
        'subsplit_accounts_v2',
        'subsplit_budgets_v2'
      ];
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      // Also clear any vault safe or rules keys
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('subsplit_safe_') || key.startsWith('subsplit_rules_'))) {
          localStorage.removeItem(key);
        }
      }
    } catch (e) {
      console.warn("Could not clear localStorage:", e);
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F3EC] text-[#0F2138] flex items-center justify-center p-4">
          <div 
            className="bg-white rounded-[24px] max-w-md w-full p-8 shadow-xl text-center space-y-4"
            style={{ border: '1px solid rgba(15, 33, 56, 0.12)' }}
          >
            <div className="w-14 h-14 rounded-full bg-red-50 text-[#FF6B54] flex items-center justify-center mx-auto text-xl font-bold">
              !
            </div>
            
            <h1 className="font-heading text-xl font-bold text-[#0F2138]">
              Something unexpected occurred
            </h1>
            
            <p className="text-xs text-[#63728A] leading-relaxed">
              SubSplit encountered an issue rendering this view. You can reload the page or reset cached storage to restore the default state.
            </p>

            <p className="text-[11px] text-[#63728A] bg-[#F5F3EC] p-3 rounded-xl border border-[rgba(15,33,56,0.08)] text-center">
              Error logged securely. Please refresh or reset application storage.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => window.location.reload()}
                className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-semibold cursor-pointer shadow-xs transition-colors"
              >
                Reload Page
              </button>

              <button
                onClick={this.handleReset}
                className="w-full sm:w-auto px-4 py-2.5 rounded-full bg-white hover:bg-gray-50 text-[#FF6B54] border border-[#FF6B54]/30 text-xs font-semibold cursor-pointer transition-colors"
              >
                Reset Cache & Reload
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

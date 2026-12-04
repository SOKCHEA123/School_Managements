import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0f172a', color: '#f8fafc', padding: 20, fontFamily: 'sans-serif' }}>
          <div style={{ maxWidth: 520, width: '100%', background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: 24, textAlign: 'center' }}>
            <h2 style={{ fontSize: 18, fontWeight: 'bold', color: '#f43f5e', marginBottom: 8 }}>មានបញ្ហាក្នុងការបង្ហាញផ្ទាំង (Application Error)</h2>
            <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 16 }}>សូមព្យាយាម Refresh ទំព័រ ឬចុះឈ្មោះចូលឡើងវិញ</p>
            <pre style={{ background: '#090d16', padding: 12, borderRadius: 8, fontSize: 11, textAlign: 'left', color: '#fda4af', overflowX: 'auto', marginBottom: 20 }}>
              {this.state.error?.toString()}
            </pre>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button
                onClick={() => window.location.reload()}
                style={{ padding: '8px 16px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}
              >
                Refresh ទំព័រ
              </button>
              <button
                onClick={() => { localStorage.clear(); window.location.href = '/login'; }}
                style={{ padding: '8px 16px', background: '#334155', color: '#e2e8f0', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}
              >
                សំអាត Cache & Login ម្តងទៀត
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;

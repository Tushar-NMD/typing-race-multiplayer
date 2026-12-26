import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-base)' }}>
        <div className="text-center">
          <div
            className="animate-spin rounded-full h-10 w-10 mx-auto mb-3"
            style={{
              border: '2px solid var(--border)',
              borderTopColor: 'var(--accent)'
            }}
          />
          <p className="text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
            Loading...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const redirectTarget = `${location.pathname}${location.search}`;
    if (redirectTarget && redirectTarget !== '/') {
      sessionStorage.setItem('postAuthRedirect', redirectTarget);
    }
    const hasInviteCode = new URLSearchParams(location.search).has('code');
    return <Navigate to={hasInviteCode ? '/?auth=signup' : '/?auth=login'} replace />;
  }

  return children;
}

import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import NotificationBell from './NotificationBell';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  const isProfileActive = location.pathname === '/profile';
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const initial = user?.name?.[0]?.toUpperCase() || user?.username?.[0]?.toUpperCase() || 'U';

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--bg-base)' }}>
      <Sidebar isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} />

      <div className="flex-1 ml-0 lg:ml-64 flex flex-col min-w-0">
        {/* Topbar */}
        <header
          className="sticky top-0 z-30 h-14 lg:h-16 px-3 lg:px-6 flex items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border)'
          }}
        >
          {/* Left: Hamburger (mobile) + Back to Home */}
          <div className="flex items-center gap-2">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden flex items-center justify-center rounded"
              style={{
                width: '36px',
                height: '36px',
                backgroundColor: 'var(--bg-base)',
                border: '1.5px solid var(--border)',
                color: 'var(--text-primary)',
                cursor: 'pointer'
              }}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>

            {/* Back to Home */}
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-2.5 lg:px-3 rounded text-xs font-semibold transition-all topbar-home-link whitespace-nowrap"
              style={{
                height: '36px',
                backgroundColor: 'var(--bg-base)',
                border: '1.5px solid var(--border)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)',
                textDecoration: 'none'
              }}
            >
              <Home size={14} style={{ color: 'var(--accent)' }} />
              <span className="hidden sm:inline">Back to Home</span>
              <span className="sm:hidden">Home</span>
            </Link>
          </div>

          {/* Right: Notification Bell & Profile */}
          <div className="flex items-center gap-2 lg:gap-3">
            <NotificationBell />

            <Link
              to="/profile"
              className="flex items-center gap-2 lg:gap-2.5 px-2 lg:px-2.5 py-1.5 rounded transition-all topbar-profile-link"
              style={{
                backgroundColor: isProfileActive ? 'rgba(242, 183, 5, 0.12)' : 'var(--bg-base)',
                border: `1.5px solid ${isProfileActive ? 'var(--accent)' : 'var(--border)'}`,
                textDecoration: 'none'
              }}
              title="View Profile"
            >
              <div
                className="w-7 h-7 rounded flex items-center justify-center text-xs font-bold shrink-0"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--bg-base)',
                  fontFamily: 'var(--font-ui)'
                }}
              >
                {initial}
              </div>
              <div className="hidden md:block min-w-0 leading-tight">
                <div
                  className="text-xs font-semibold truncate max-w-[100px] lg:max-w-[120px]"
                  style={{
                    color: isProfileActive ? 'var(--accent)' : 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}
                >
                  {user?.name || user?.username || 'Profile'}
                </div>
                <div
                  className="text-[11px] truncate max-w-[100px] lg:max-w-[120px]"
                  style={{
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)'
                  }}
                >
                  @{user?.username || 'user'}
                </div>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1">
          {children}
        </main>
      </div>

      <style>{`
        .topbar-home-link:hover,
        .topbar-profile-link:hover {
          border-color: var(--accent) !important;
          background-color: rgba(242, 183, 5, 0.08) !important;
        }

        .topbar-home-link:focus-visible,
        .topbar-profile-link:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }
      `}</style>
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { User, LogOut, Menu, X, Keyboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, logout, isAuthenticated, openAuthModal } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };
    if (mobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileMenuOpen]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    ...(isAuthenticated ? [{ name: 'Dashboard', path: '/dashboard' }] : []),
    { name: 'Leaderboard', path: '/leaderboard' },
    { name: 'About', path: '/about' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <header
      className="navbar fixed top-0 left-0 right-0 z-50 w-full h-14 sm:h-16"
      style={{
        backgroundColor: 'var(--bg-base)',
        borderBottom: '1px solid var(--border)'
      }}
    >
      <nav 
        ref={menuRef}
        className="mx-auto h-14 sm:h-16 flex items-center justify-between px-4 sm:px-6"
        style={{ maxWidth: '1000px' }}
      >
        {/* Logo & Brand */}
        <div className="flex items-center gap-4 md:gap-8 min-w-0">
          <Link 
            to="/" 
            className="flex items-center gap-2 group whitespace-nowrap shrink-0"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--accent)' }}>
              <Keyboard size={16} className="sm:hidden" style={{ color: 'var(--bg-base)' }} />
              <Keyboard size={18} className="hidden sm:block" style={{ color: 'var(--bg-base)' }} />
            </div>
            <span className="text-base sm:text-lg font-semibold" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>
              TypeVerse
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className="link navbar-nav-link"
                  style={{
                    color: active ? 'var(--accent)' : 'var(--text-muted)',
                    fontFamily: 'var(--font-ui)',
                    fontSize: '14px',
                    fontWeight: active ? 600 : 500
                  }}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Action CTAs & Auth Controls */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {isAuthenticated ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <NotificationBell />
              <Link
                to="/profile"
                className="flex items-center gap-2 px-1.5 sm:px-3 py-1.5 sm:py-2 link navbar-nav-link"
                style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-ui)' }}
                title="Profile"
              >
                <div 
                  className="w-6 h-6 rounded flex items-center justify-center text-xs font-semibold shrink-0"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-base)' }}
                >
                  {user?.username ? user.username.charAt(0).toUpperCase() : <User size={14} />}
                </div>
                <span className="hidden sm:inline max-w-[90px] truncate">
                  {user?.username || 'Profile'}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-1.5 sm:p-2 link navbar-logout-btn"
                style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
                title="Sign out"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="btn-secondary hidden sm:inline-flex items-center justify-center navbar-signin-btn"
                style={{
                  height: '36px',
                  padding: '0 14px',
                  fontSize: '13px',
                  fontWeight: '600',
                  borderWidth: '1.5px',
                  borderColor: 'var(--border)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="btn-primary navbar-cta-btn h-8 sm:h-9 px-3 sm:px-4 rounded-full sm:rounded text-xs sm:text-[13px] whitespace-nowrap"
                style={{
                  fontWeight: '600',
                  backgroundColor: 'var(--accent)',
                  color: 'var(--bg-base)',
                  borderColor: 'var(--accent)',
                  fontFamily: 'var(--font-ui)'
                }}
              >
                Get started
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden btn-icon w-8 h-8 sm:w-9 sm:h-9 shrink-0"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        {mobileMenuOpen && (
          <div 
            className="md:hidden fixed inset-0 bg-black/60 z-40"
            style={{ top: '56px' }}
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Mobile Drawer Menu */}
        <div 
          className={`md:hidden fixed top-14 sm:top-16 right-0 bottom-0 w-72 z-50 transition-transform duration-300 ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderLeft: '1.5px solid var(--border)',
            boxShadow: '-4px 0 24px rgba(0, 0, 0, 0.3)'
          }}
        >
          <div className="h-full overflow-y-auto p-4">
            <div className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded text-sm link"
                  style={{
                    backgroundColor: isActive(link.path) ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
                    color: isActive(link.path) ? 'var(--accent)' : 'var(--text-primary)',
                    fontWeight: isActive(link.path) ? 600 : 500,
                    fontFamily: 'var(--font-ui)'
                  }}
                >
                  {link.name}
                </Link>
              ))}

              {!isAuthenticated && (
                <div className="pt-3 mt-2 flex flex-col gap-2" style={{ borderTop: '1px solid var(--border)' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal('login');
                    }}
                    className="btn-secondary w-full navbar-signin-btn"
                    style={{
                      height: '40px',
                      borderWidth: '1.5px',
                      borderColor: 'var(--border)',
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-ui)',
                      fontWeight: '600'
                    }}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal('signup');
                    }}
                    className="btn-primary w-full navbar-cta-btn"
                    style={{
                      height: '40px',
                      backgroundColor: 'var(--accent)',
                      color: 'var(--bg-base)',
                      borderColor: 'var(--accent)',
                      fontFamily: 'var(--font-ui)',
                      fontWeight: '600'
                    }}
                  >
                    Get started
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <style>{`
        .navbar-nav-link:hover {
          color: var(--accent) !important;
        }

        .navbar-logout-btn:hover {
          color: var(--error) !important;
        }

        .navbar-signin-btn:hover {
          background-color: rgba(242, 183, 5, 0.08) !important;
          border-color: var(--accent) !important;
          color: var(--accent) !important;
        }

        .navbar-cta-btn:hover {
          background-color: var(--accent-hover) !important;
          border-color: var(--accent-hover) !important;
        }
      `}</style>
    </header>
  );
}

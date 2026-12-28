import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, Bot, Users, Trophy, History, 
  UserPlus, Settings, LogOut, User, X
} from 'lucide-react';

export default function Sidebar({ isMobileMenuOpen, setIsMobileMenuOpen }) {
  const location = useLocation();
  const { user, logout } = useAuth();
  
  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/practice', icon: null, label: 'Practice', customIcon: 'T' },
    { path: '/ai-practice', icon: Bot, label: 'Ghost AI' },
    { path: '/multiplayer', icon: Users, label: 'Multiplayer' },
    { path: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
    { path: '/history', icon: History, label: 'History' },
    { path: '/friends', icon: UserPlus, label: 'Friends' },
    { path: '/profile', icon: User, label: 'Profile' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  const isActive = (path) => location.pathname === path;

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 z-50"
          onClick={closeMobileMenu}
        />
      )}

      {/* Sidebar - Desktop fixed, Mobile drawer */}
      <aside 
        className={`fixed left-0 top-0 h-screen w-64 flex flex-col z-50 transition-transform duration-300 lg:translate-x-0 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ 
          backgroundColor: 'var(--bg-surface)',
          borderRight: '1px solid var(--border)'
        }}
      >
        {/* Mobile Close Button */}
        <button
          onClick={closeMobileMenu}
          className="lg:hidden absolute top-4 right-4 btn-icon"
          aria-label="Close menu"
        >
          <X size={20} style={{ color: 'var(--text-muted)' }} />
        </button>

        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <Link to="/dashboard" className="flex items-center gap-2" onClick={closeMobileMenu}>
            <div className="w-7 h-7 rounded flex items-center justify-center" style={{ backgroundColor: 'var(--accent)' }}>
              <LayoutDashboard size={16} style={{ color: 'var(--bg-base)' }} />
            </div>
            <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>TypeVerse</span>
          </Link>
        </div>

        {/* User Info - Mobile Only */}
        <div className="lg:hidden px-3 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2 px-2">
            <div 
              className="w-8 h-8 rounded flex items-center justify-center text-sm font-semibold"
              style={{ 
                backgroundColor: 'var(--accent)',
                color: 'var(--bg-base)'
              }}
            >
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                {user?.name || 'User'}
              </div>
              <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                @{user?.username || 'user'}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeMobileMenu}
                className="flex items-center gap-3 px-3 py-2 mb-1 rounded text-sm font-medium transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'transparent',
                  color: active ? 'var(--bg-base)' : 'var(--text-muted)',
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.backgroundColor = 'var(--bg-base)';
                    e.currentTarget.style.color = 'var(--text-primary)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = 'var(--text-muted)';
                  }
                }}
              >
                {item.customIcon ? (
                  <div 
                    className="flex items-center justify-center font-mono font-bold"
                    style={{
                      width: '16px',
                      height: '16px',
                      fontSize: '11px',
                      border: '1.5px solid currentColor',
                      borderRadius: '3px',
                      paddingBottom: '1px'
                    }}
                  >
                    {item.customIcon}
                  </div>
                ) : (
                  <Icon size={16} />
                )}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-2 border-t" style={{ borderColor: 'var(--border)' }}>
          <button
            onClick={() => {
              closeMobileMenu();
              logout();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded text-sm font-medium transition-colors"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--bg-base)';
              e.currentTarget.style.color = 'var(--error)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--text-muted)';
            }}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}


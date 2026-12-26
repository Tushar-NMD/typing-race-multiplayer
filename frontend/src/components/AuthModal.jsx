import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Keyboard, ArrowRight, ShieldCheck, Mail, Lock, User, AtSign, AlertCircle } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';

export default function AuthModal() {
  const navigate = useNavigate();
  const { authModal, closeAuthModal, setAuthModal, login, signup, loginWithGoogle } = useAuth();
  
  const [activeTab, setActiveTab] = useState('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Form states
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
    remember: false
  });

  const [signupForm, setSignupForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  // Sync mode with authModal prop
  useEffect(() => {
    if (authModal?.isOpen) {
      setActiveTab(authModal.mode || 'login');
      setError('');
    }
  }, [authModal?.isOpen, authModal?.mode]);

  // Robust close handler that closes state and strips any ?auth= url params
  const handleClose = (clearRedirect = true) => {
    closeAuthModal();
    if (clearRedirect && typeof window !== 'undefined') {
      sessionStorage.removeItem('postAuthRedirect');
    }
    if (typeof window !== 'undefined' && window.location.search.includes('auth=')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('auth');
      window.history.replaceState({}, '', url.pathname + (url.search ? url.search : '') + url.hash);
    }
  };

  const navigateAfterAuth = () => {
    const pendingRedirect = typeof window !== 'undefined'
      ? sessionStorage.getItem('postAuthRedirect')
      : null;
    if (pendingRedirect) {
      sessionStorage.removeItem('postAuthRedirect');
    }
    handleClose(false);
    navigate(pendingRedirect || '/dashboard');
  };

  const pendingInviteCode = (() => {
    if (typeof window === 'undefined') return null;
    const pendingRedirect = sessionStorage.getItem('postAuthRedirect');
    if (!pendingRedirect) return null;
    const query = pendingRedirect.split('?')[1];
    if (!query) return null;
    return new URLSearchParams(query).get('code');
  })();

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && authModal?.isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [authModal?.isOpen]);

  if (!authModal?.isOpen) return null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login({
      email: loginForm.email,
      password: loginForm.password
    });

    setLoading(false);

    if (result.success) {
      navigateAfterAuth();
    } else {
      setError(result.error || 'Invalid credentials');
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (signupForm.password !== signupForm.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (signupForm.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    const result = await signup({
      name: signupForm.name,
      username: signupForm.username,
      email: signupForm.email,
      password: signupForm.password
    });

    setLoading(false);

    if (result.success) {
      navigateAfterAuth();
    } else {
      setError(result.error || 'Signup failed');
    }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setError('');
    setAuthModal((prev) => ({ ...prev, mode: tab }));
  };

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto overflow-x-hidden p-4 sm:p-6 flex items-center justify-center"
      style={{
        backgroundColor: 'rgba(15, 16, 18, 0.8)',
        backdropFilter: 'blur(6px)'
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) handleClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      {/* Modal Container */}
      <div
        className="panel relative w-full max-w-[500px] my-auto mx-auto max-h-[92vh] flex flex-col overflow-hidden p-5 sm:p-8"
        style={{
          borderWidth: '1.5px',
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border)'
        }}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 btn-icon rounded auth-modal-close"
          style={{ color: 'var(--text-muted)' }}
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {/* Scrollable Body */}
        <div className="overflow-y-auto pr-1 -mr-1 flex-1 max-h-[calc(92vh-4rem)] auth-modal-scroll">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center mb-5">
            <div
              className="w-12 h-12 rounded flex items-center justify-center mb-3"
              style={{
                backgroundColor: 'rgba(242, 183, 5, 0.12)',
                border: '1.5px solid var(--accent)'
              }}
            >
              <Keyboard size={22} style={{ color: 'var(--accent)' }} />
            </div>
            <h2
              className="text-2xl font-semibold"
              style={{
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}
            >
              TypeVerse
            </h2>
            <p
              className="text-xs mt-1"
              style={{
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-ui)'
              }}
            >
              {activeTab === 'login' ? 'Sign in to access your typing arena' : 'Create an account to start racing'}
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => switchTab('login')}
              className="py-2.5 rounded transition-all auth-modal-tab"
              style={{
                backgroundColor: activeTab === 'login' ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
                borderWidth: '1.5px',
                borderStyle: 'solid',
                borderColor: activeTab === 'login' ? 'var(--accent)' : 'var(--border)',
                color: activeTab === 'login' ? 'var(--accent)' : 'var(--text-primary)',
                fontFamily: 'var(--font-ui)',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchTab('signup')}
              className="py-2.5 rounded transition-all auth-modal-tab"
              style={{
                backgroundColor: activeTab === 'signup' ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
                borderWidth: '1.5px',
                borderStyle: 'solid',
                borderColor: activeTab === 'signup' ? 'var(--accent)' : 'var(--border)',
                color: activeTab === 'signup' ? 'var(--accent)' : 'var(--text-primary)',
                fontFamily: 'var(--font-ui)',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Sign Up
            </button>
          </div>

          {/* Invite Notice when redirected from a room invite link */}
          {pendingInviteCode && (
            <div
              className="panel mb-5 text-center"
              style={{
                padding: '10px 14px',
                backgroundColor: 'rgba(242, 183, 5, 0.1)',
                borderColor: 'var(--accent)',
                borderWidth: '1.5px',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)',
                fontSize: '13px'
              }}
            >
              Create an account or sign in to join room{' '}
              <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                #{pendingInviteCode.toUpperCase()}
              </span>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <div
              className="panel mb-5 flex items-center gap-2"
              style={{
                padding: '12px 16px',
                backgroundColor: 'rgba(229, 98, 106, 0.1)',
                borderColor: 'var(--error)',
                borderWidth: '1.5px'
              }}
            >
              <AlertCircle size={14} className="shrink-0" style={{ color: 'var(--error)' }} />
              <span className="text-sm" style={{ color: 'var(--error)', fontFamily: 'var(--font-ui)' }}>
                {error}
              </span>
            </div>
          )}

          {/* LOGIN FORM */}
          {activeTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    className="input-field w-full pl-11"
                    style={{
                      borderWidth: '1.5px',
                      fontFamily: 'var(--font-ui)'
                    }}
                    placeholder="racer@typeverse.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}
                >
                  Password
                </label>
                <div className="relative">
                  <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    className="input-field w-full pl-11"
                    style={{
                      borderWidth: '1.5px',
                      fontFamily: 'var(--font-ui)'
                    }}
                    placeholder="Enter your password"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer select-none" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-ui)' }}>
                  <input
                    type="checkbox"
                    checked={loginForm.remember}
                    onChange={(e) => setLoginForm({ ...loginForm, remember: e.target.checked })}
                    className="w-4 h-4 cursor-pointer"
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  <span>Remember me</span>
                </label>
                <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>Secure session</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 auth-modal-submit-btn"
                style={{
                  height: '48px',
                  fontSize: '15px',
                  fontWeight: '600',
                  backgroundColor: 'var(--accent)',
                  color: 'var(--bg-base)',
                  borderColor: 'var(--accent)',
                  fontFamily: 'var(--font-ui)'
                }}
              >
                <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
                <ArrowRight size={16} />
              </button>
            </form>
          )}

          {/* SIGNUP FORM */}
          {activeTab === 'signup' && (
            <form onSubmit={handleSignupSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    className="block text-sm font-medium mb-2"
                    style={{
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-ui)'
                    }}
                  >
                    Name
                  </label>
                  <div className="relative">
                    <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      value={signupForm.name}
                      onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                      className="input-field w-full pl-10"
                      style={{
                        borderWidth: '1.5px',
                        fontFamily: 'var(--font-ui)'
                      }}
                      placeholder="Alex Chen"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    className="block text-sm font-medium mb-2"
                    style={{
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-ui)'
                    }}
                  >
                    Username
                  </label>
                  <div className="relative">
                    <AtSign size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      value={signupForm.username}
                      onChange={(e) => setSignupForm({ ...signupForm, username: e.target.value })}
                      className="input-field w-full pl-10"
                      style={{
                        borderWidth: '1.5px',
                        fontFamily: 'var(--font-ui)'
                      }}
                      placeholder="speed_demon"
                      required
                      minLength={3}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="email"
                    value={signupForm.email}
                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    className="input-field w-full pl-10"
                    style={{
                      borderWidth: '1.5px',
                      fontFamily: 'var(--font-ui)'
                    }}
                    placeholder="racer@typeverse.com"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    className="block text-sm font-medium mb-2"
                    style={{
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-ui)'
                    }}
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                    <input
                      type="password"
                      value={signupForm.password}
                      onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                      className="input-field w-full pl-10"
                      style={{
                        borderWidth: '1.5px',
                        fontFamily: 'var(--font-ui)'
                      }}
                      placeholder="6+ chars"
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                <div>
                  <label
                    className="block text-sm font-medium mb-2"
                    style={{
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-ui)'
                    }}
                  >
                    Confirm
                  </label>
                  <div className="relative">
                    <ShieldCheck size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                    <input
                      type="password"
                      value={signupForm.confirmPassword}
                      onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                      className="input-field w-full pl-10"
                      style={{
                        borderWidth: '1.5px',
                        fontFamily: 'var(--font-ui)'
                      }}
                      placeholder="Repeat"
                      required
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 auth-modal-submit-btn"
                style={{
                  height: '48px',
                  fontSize: '15px',
                  fontWeight: '600',
                  backgroundColor: 'var(--accent)',
                  color: 'var(--bg-base)',
                  borderColor: 'var(--accent)',
                  fontFamily: 'var(--font-ui)'
                }}
              >
                <span>{loading ? 'Creating...' : 'Create Account'}</span>
                <ArrowRight size={16} />
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="relative my-5 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full" style={{ borderTop: '1px solid var(--border)' }} />
            </div>
            <span
              className="relative px-3 text-xs"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-ui)'
              }}
            >
              or continue with
            </span>
          </div>

          {/* Google OAuth Login Container */}
          <div className="flex justify-center w-full mb-4 overflow-hidden max-w-full">
            <GoogleLogin
              onSuccess={async (credentialResponse) => {
                setLoading(true);
                const result = await loginWithGoogle(credentialResponse.credential);
                setLoading(false);
                if (result.success) {
                  navigateAfterAuth();
                } else {
                  setError(result.error || 'Google login failed');
                }
              }}
              onError={() => {
                setError('Google authentication failed');
              }}
              useOneTap={false}
              theme="filled_black"
              shape="pill"
              size="medium"
            />
          </div>

          {/* Switcher Footer */}
          <div
            className="text-center text-xs pt-4"
            style={{
              borderTop: '1px solid var(--border)',
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-ui)'
            }}
          >
            {activeTab === 'login' ? (
              <p>
                New to TypeVerse?{' '}
                <button
                  type="button"
                  id="authmodal-switch-to-signup"
                  onClick={() => switchTab('signup')}
                  className="font-semibold underline underline-offset-4 ml-1 cursor-pointer auth-modal-link"
                  style={{ color: 'var(--accent)' }}
                >
                  Create Account
                </button>
              </p>
            ) : (
              <p>
                Already registered?{' '}
                <button
                  type="button"
                  id="authmodal-switch-to-login"
                  onClick={() => switchTab('login')}
                  className="font-semibold underline underline-offset-4 ml-1 cursor-pointer auth-modal-link"
                  style={{ color: 'var(--accent)' }}
                >
                  Sign In
                </button>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        .auth-modal-tab:focus-visible,
        .auth-modal-submit-btn:focus-visible,
        .auth-modal-close:focus-visible,
        .auth-modal-link:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        .auth-modal-tab:hover {
          background-color: rgba(242, 183, 5, 0.08) !important;
          border-color: var(--accent) !important;
        }

        .auth-modal-submit-btn:hover:not(:disabled) {
          background-color: var(--accent-hover) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(242, 183, 5, 0.3);
        }

        .auth-modal-submit-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .auth-modal-close:hover {
          color: var(--text-primary) !important;
          background-color: var(--bg-base) !important;
        }
      `}</style>
    </div>
  );
}


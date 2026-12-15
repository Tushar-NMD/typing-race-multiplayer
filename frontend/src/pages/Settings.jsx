import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import {
  Moon, Sun, Monitor, Volume2, VolumeX, LogOut,
  Keyboard, Shield
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const navigate = useNavigate();
  const { settings, setSettings } = useSettings();
  const { logout } = useAuth();

  const handleLogout = () => {
    if (logout) logout();
    navigate('/');
  };

  return (
    <DashboardLayout>
      <div className="p-6" style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}>
        {/* Header */}
        <div className="mb-5">
          <h1 className="text-3xl font-semibold mb-2" style={{
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-ui)'
          }}>
            Settings
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Customize your theme, typing audio, and keyboard preferences
          </p>
        </div>

        <div className="space-y-5">
          {/* Display & Theme Panel */}
          <div className="panel" style={{ padding: '32px', borderWidth: '1.5px' }}>
            <div className="flex items-center gap-2.5 pb-4 mb-5" style={{ borderBottom: '1px solid var(--border)' }}>
              <Sun size={18} style={{ color: 'var(--accent)' }} />
              <h2 className="text-lg font-semibold" style={{
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                Display & Theme
              </h2>
            </div>

            <div className="mb-5">
              <label className="block text-sm font-medium mb-3" style={{
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                Interface Theme
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'dark', label: 'Obsidian Dark', icon: Moon },
                  { id: 'light', label: 'Light Mode', icon: Sun },
                  { id: 'system', label: 'System Sync', icon: Monitor }
                ].map((t) => {
                  const Icon = t.icon;
                  const isSelected = settings.theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSettings({ ...settings, theme: t.id })}
                      className="flex items-center justify-center gap-2 py-3 rounded transition-all settings-btn"
                      style={{
                        backgroundColor: isSelected ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
                        borderWidth: '1.5px',
                        borderStyle: 'solid',
                        borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                        color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                        fontFamily: 'var(--font-ui)',
                        fontSize: '14px',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}
                    >
                      <Icon size={16} />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-3" style={{
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                Typing Prompt Font Size
              </label>
              <div className="grid grid-cols-3 gap-3">
                {['small', 'medium', 'large'].map((size) => {
                  const isSelected = settings.fontSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSettings({ ...settings, fontSize: size })}
                      className="py-3 rounded text-center capitalize transition-all settings-btn"
                      style={{
                        backgroundColor: isSelected ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
                        borderWidth: '1.5px',
                        borderStyle: 'solid',
                        borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                        color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                        fontFamily: 'var(--font-ui)',
                        fontSize: '14px',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Audio & Keybinds Panel */}
          <div className="panel" style={{ padding: '32px', borderWidth: '1.5px' }}>
            <div className="flex items-center gap-2.5 pb-4 mb-5" style={{ borderBottom: '1px solid var(--border)' }}>
              <Keyboard size={18} style={{ color: 'var(--accent)' }} />
              <h2 className="text-lg font-semibold" style={{
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                Audio & Keybinds
              </h2>
            </div>

            <div className="flex items-center justify-between gap-4 panel mb-5" style={{
              padding: '16px',
              borderWidth: '1.5px',
              backgroundColor: 'var(--bg-base)'
            }}>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded flex items-center justify-center shrink-0" style={{
                  backgroundColor: settings.typingSound ? 'rgba(242, 183, 5, 0.12)' : 'var(--bg-surface)',
                  border: `1.5px solid ${settings.typingSound ? 'var(--accent)' : 'var(--border)'}`,
                  color: settings.typingSound ? 'var(--accent)' : 'var(--text-muted)'
                }}>
                  {settings.typingSound ? <Volume2 size={18} /> : <VolumeX size={18} />}
                </div>
                <div>
                  <div className="text-sm font-semibold" style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    Mechanical Switch Audio
                  </div>
                  <div className="text-xs" style={{
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    Acoustic feedback on each keystroke
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={!!settings.typingSound}
                onClick={() => setSettings({ ...settings, typingSound: !settings.typingSound })}
                className="relative w-14 h-8 rounded-full transition-colors shrink-0 settings-toggle"
                style={{
                  backgroundColor: settings.typingSound ? 'var(--accent)' : 'var(--bg-surface)',
                  border: `1.5px solid ${settings.typingSound ? 'var(--accent)' : 'var(--border)'}`,
                  cursor: 'pointer'
                }}
              >
                <span
                  className="block w-5 h-5 rounded-full transition-transform duration-200"
                  style={{
                    backgroundColor: settings.typingSound ? 'var(--bg-base)' : 'var(--text-muted)',
                    transform: settings.typingSound ? 'translateX(28px)' : 'translateX(4px)'
                  }}
                />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium mb-3" style={{
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  Keyboard Layout
                </label>
                <select
                  value={settings.keyboardLayout || 'qwerty'}
                  onChange={(e) => setSettings({ ...settings, keyboardLayout: e.target.value })}
                  className="input-field w-full"
                  style={{
                    height: '44px',
                    borderWidth: '1.5px',
                    fontFamily: 'var(--font-ui)'
                  }}
                >
                  <option value="qwerty">QWERTY (Standard)</option>
                  <option value="dvorak">Dvorak (Ergonomic)</option>
                  <option value="colemak">Colemak (Flow)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-3" style={{
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  Default Practice Language
                </label>
                <select
                  value={settings.language || 'english'}
                  onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                  className="input-field w-full"
                  style={{
                    height: '44px',
                    borderWidth: '1.5px',
                    fontFamily: 'var(--font-ui)'
                  }}
                >
                  <option value="english">English</option>
                  <option value="spanish">Spanish</option>
                  <option value="french">French</option>
                  <option value="german">German</option>
                </select>
              </div>
            </div>
          </div>

          {/* Session Security Panel */}
          <div className="panel" style={{ padding: '32px', borderWidth: '1.5px' }}>
            <div className="flex items-center gap-2.5 pb-4 mb-4" style={{ borderBottom: '1px solid var(--border)' }}>
              <Shield size={18} style={{ color: 'var(--error)' }} />
              <h2 className="text-lg font-semibold" style={{
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                Session Security
              </h2>
            </div>

            <p className="text-sm mb-5" style={{
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-ui)'
            }}>
              Signing out terminates your active session and clears your authentication token on this device.
            </p>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 rounded transition-all settings-logout-btn"
              style={{
                height: '52px',
                fontSize: '15px',
                fontWeight: '600',
                backgroundColor: 'rgba(229, 98, 106, 0.1)',
                borderWidth: '1.5px',
                borderStyle: 'solid',
                borderColor: 'var(--error)',
                color: 'var(--error)',
                fontFamily: 'var(--font-ui)',
                cursor: 'pointer'
              }}
            >
              <LogOut size={18} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        .settings-btn:focus-visible,
        .settings-toggle:focus-visible,
        .settings-logout-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        .settings-btn:hover {
          background-color: rgba(242, 183, 5, 0.08) !important;
          border-color: var(--accent) !important;
        }

        .settings-logout-btn:hover {
          background-color: rgba(229, 98, 106, 0.18) !important;
          transform: translateY(-1px);
        }

        .settings-logout-btn:active {
          transform: translateY(0);
        }

        @media (max-width: 768px) {
          .settings-logout-btn {
            height: 48px !important;
            font-size: 14px !important;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}

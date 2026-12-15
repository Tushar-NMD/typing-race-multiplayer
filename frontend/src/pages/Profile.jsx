import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import {
  User, Edit2, Trophy, Flame, Target, Award,
  Calendar, Check, X, AlertCircle, Zap, Crown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });
  const [profileUser, setProfileUser] = useState(user);

  useEffect(() => {
    const fetchFreshData = async () => {
      try {
        const response = await authService.getCurrentUser();
        if (response.success && response.user) {
          setProfileUser(response.user);
          setFormData({
            name: response.user.name || '',
            email: response.user.email || ''
          });
        }
      } catch (err) {
        console.error('Failed to fetch fresh user data', err);
      }
    };
    fetchFreshData();
  }, []);

  const achievements = [
    { id: 1, name: 'Speed Demon', description: 'Surpass 100 WPM burst speed', icon: Zap, unlocked: (profileUser?.highestWPM || 0) >= 100 },
    { id: 2, name: 'Flawless Flow', description: 'Reach 100% accuracy in a match', icon: Target, unlocked: (profileUser?.accuracy || 0) >= 100 },
    { id: 3, name: 'Century Club', description: 'Complete 100 authenticated races', icon: Award, unlocked: (profileUser?.gamesPlayed || 0) >= 100 },
    { id: 4, name: 'Apex Winner', description: 'Win 50 multiplayer race matches', icon: Crown, unlocked: (profileUser?.wins || 0) >= 50 }
  ];

  const handleSave = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    const result = await updateUser(formData);

    if (result.success) {
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      setProfileUser(prev => ({ ...prev, ...formData }));
    } else {
      setError(result.error || 'Failed to update profile');
    }

    setLoading(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Active Contender';
    return new Date(dateString).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long' 
    });
  };

  return (
    <DashboardLayout>
      <div className="p-6" style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}>
        {/* Header */}
        <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold mb-2" style={{
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-ui)'
            }}>
              Profile
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Manage your account details, career metrics, and achievements
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className="btn-secondary flex items-center justify-center gap-2 profile-edit-btn self-start sm:self-auto"
            style={{
              height: '36px',
              fontSize: '13px',
              borderWidth: '1.5px',
              fontFamily: 'var(--font-ui)'
            }}
          >
            {isEditing ? <X size={14} /> : <Edit2 size={14} />}
            <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
          </button>
        </div>

        {error && (
          <div className="panel mb-5 flex items-center gap-2" style={{
            padding: '12px 16px',
            backgroundColor: 'rgba(229, 98, 106, 0.1)',
            borderColor: 'var(--error)',
            borderWidth: '1.5px'
          }}>
            <AlertCircle size={14} style={{ color: 'var(--error)' }} />
            <span className="text-sm" style={{ color: 'var(--error)', fontFamily: 'var(--font-ui)' }}>
              {error}
            </span>
          </div>
        )}

        {success && (
          <div className="panel mb-5 flex items-center gap-2" style={{
            padding: '12px 16px',
            backgroundColor: 'rgba(242, 183, 5, 0.12)',
            borderColor: 'var(--accent)',
            borderWidth: '1.5px'
          }}>
            <Check size={14} style={{ color: 'var(--accent)' }} />
            <span className="text-sm" style={{ color: 'var(--accent)', fontFamily: 'var(--font-ui)' }}>
              {success}
            </span>
          </div>
        )}

        {/* Profile Identity Panel */}
        <div className="panel mb-5" style={{ padding: '32px', borderWidth: '1.5px' }}>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <div className="w-20 h-20 rounded flex items-center justify-center shrink-0 font-bold text-3xl" style={{
              backgroundColor: 'rgba(242, 183, 5, 0.12)',
              border: '1.5px solid var(--accent)',
              color: 'var(--accent)',
              fontFamily: 'var(--font-ui)'
            }}>
              {profileUser?.name?.[0]?.toUpperCase() || 'R'}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-semibold truncate" style={{
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                {profileUser?.name || 'Racer'}
              </h2>
              <p className="text-sm mt-0.5" style={{
                color: 'var(--accent)',
                fontFamily: 'var(--font-mono)'
              }}>
                @{profileUser?.username}
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-2 text-xs mt-2" style={{
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-ui)'
              }}>
                <Calendar size={13} />
                <span>Joined {formatDate(profileUser?.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Edit Form */}
          {isEditing && (
            <div className="mt-6 pt-6 space-y-5" style={{ borderTop: '1px solid var(--border)' }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium mb-3" style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field w-full"
                    style={{
                      borderWidth: '1.5px',
                      fontFamily: 'var(--font-ui)'
                    }}
                    placeholder="Your Name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-3" style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input-field w-full"
                    style={{
                      borderWidth: '1.5px',
                      fontFamily: 'var(--font-ui)'
                    }}
                    placeholder="racer@typeverse.com"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 profile-save-btn"
                style={{
                  height: '52px',
                  fontSize: '15px',
                  fontWeight: '600',
                  backgroundColor: 'var(--accent)',
                  color: 'var(--bg-base)',
                  borderColor: 'var(--accent)',
                  fontFamily: 'var(--font-ui)'
                }}
              >
                <Check size={18} />
                <span>{loading ? 'Saving Changes...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Aggregate Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-5">
          <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Flame size={12} style={{ color: 'var(--accent)' }} />
              <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                Peak
              </span>
            </div>
            <div className="text-2xl font-bold" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              {profileUser?.highestWPM || 0}
            </div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>WPM</div>
          </div>

          <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Zap size={12} style={{ color: 'var(--accent)' }} />
              <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                Average
              </span>
            </div>
            <div className="text-2xl font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              {profileUser?.averageWPM || 0}
            </div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>WPM</div>
          </div>

          <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Target size={12} style={{ color: 'var(--accent)' }} />
              <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                Accuracy
              </span>
            </div>
            <div className="text-2xl font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              {profileUser?.accuracy || 0}%
            </div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>Lifetime</div>
          </div>

          <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <User size={12} style={{ color: 'var(--accent)' }} />
              <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                Races
              </span>
            </div>
            <div className="text-2xl font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              {profileUser?.gamesPlayed || 0}
            </div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>Total Run</div>
          </div>

          <div className="panel text-center col-span-2 sm:col-span-1" style={{ padding: '16px', borderWidth: '1.5px' }}>
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Award size={12} style={{ color: 'var(--accent)' }} />
              <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                Wins
              </span>
            </div>
            <div className="text-2xl font-bold" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              {profileUser?.wins || 0}
            </div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>Victories</div>
          </div>
        </div>

        {/* Achievements Panel */}
        <div className="panel" style={{ padding: '32px', borderWidth: '1.5px' }}>
          <div className="flex items-center gap-3 mb-5">
            <Trophy size={20} style={{ color: 'var(--accent)' }} />
            <div>
              <h2 className="text-lg font-semibold" style={{
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                Achievements & Milestones
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                Unlock milestones through speed and accuracy challenges
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {achievements.map((ach) => {
              const Icon = ach.icon;
              return (
                <div
                  key={ach.id}
                  className="flex items-center gap-4 panel"
                  style={{
                    padding: '16px',
                    borderWidth: '1.5px',
                    backgroundColor: 'var(--bg-base)',
                    borderColor: ach.unlocked ? 'var(--accent)' : 'var(--border)',
                    opacity: ach.unlocked ? 1 : 0.55
                  }}
                >
                  <div
                    className="w-11 h-11 rounded flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: ach.unlocked ? 'rgba(242, 183, 5, 0.12)' : 'var(--bg-surface)',
                      border: `1.5px solid ${ach.unlocked ? 'var(--accent)' : 'var(--border)'}`,
                      color: ach.unlocked ? 'var(--accent)' : 'var(--text-muted)'
                    }}
                  >
                    <Icon size={20} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm" style={{
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-ui)'
                      }}>
                        {ach.name}
                      </span>
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded"
                        style={{
                          backgroundColor: ach.unlocked ? 'rgba(242, 183, 5, 0.12)' : 'var(--bg-surface)',
                          border: `1px solid ${ach.unlocked ? 'var(--accent)' : 'var(--border)'}`,
                          color: ach.unlocked ? 'var(--accent)' : 'var(--text-muted)',
                          fontFamily: 'var(--font-mono)'
                        }}
                      >
                        {ach.unlocked ? 'UNLOCKED' : 'LOCKED'}
                      </span>
                    </div>
                    <p className="text-xs mt-1" style={{
                      color: 'var(--text-muted)',
                      fontFamily: 'var(--font-ui)'
                    }}>
                      {ach.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        .profile-edit-btn:focus-visible,
        .profile-save-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        .profile-edit-btn:hover:not(:disabled) {
          background-color: var(--bg-base) !important;
          border-color: var(--text-muted) !important;
        }

        .profile-save-btn:hover:not(:disabled) {
          background-color: var(--accent-hover) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(242, 183, 5, 0.3);
        }

        .profile-save-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        @media (max-width: 768px) {
          .profile-save-btn {
            height: 48px !important;
            font-size: 14px !important;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}

import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { Users, Lock, PlusCircle, LogIn, Globe, RefreshCw } from 'lucide-react';
import { roomService } from '../services/roomService';
import { useAuth } from '../context/AuthContext';

export default function Multiplayer() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('create');
  const [roomCode, setRoomCode] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [publicRooms, setPublicRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [joiningInvite, setJoiningInvite] = useState(false);
  const [error, setError] = useState('');
  const handledInviteRef = useRef('');
  const [createForm, setCreateForm] = useState({
    maxPlayers: 4,
    password: '',
    duration: 60,
    language: 'english',
    isPrivate: false
  });

  // Log user state changes
  useEffect(() => {
    console.log('👤 User state changed:', user ? `${user.username} (${user._id || user.id})` : 'null');
  }, [user]);

  // Handle invite link (?code=ABC123)
  useEffect(() => {
    const inviteCode = searchParams.get('code')?.trim().toUpperCase();
    
    // No invite code in URL
    if (!inviteCode) return;
    
    // User not loaded yet - wait for authentication
    if (!user) return;
    
    // Already handled this invite code for this user
    const handledKey = `${inviteCode}-${user._id || user.id}`;
    if (handledInviteRef.current === handledKey) return;
    
    console.log(`🔗 Processing invite code: ${inviteCode} for user:`, user.username);
    handledInviteRef.current = handledKey;

    const handleInviteJoin = async () => {
      setJoiningInvite(true);
      setError('');

      try {
        const roomRes = await roomService.getRoom(inviteCode);
        if (!roomRes?.success || !roomRes.room) {
          setError(`Room #${inviteCode} was not found.`);
          setActiveTab('join');
          setRoomCode(inviteCode);
          setJoiningInvite(false);
          // Keep code in URL for manual retry
          return;
        }

        const targetRoom = roomRes.room;
        const currentUserId = String(user._id || user.id);
        const alreadyInRoom = targetRoom.players?.some(
          (p) => String(p.userId?._id || p.userId) === currentUserId
        );

        if (alreadyInRoom) {
          console.log('✅ User already in room, navigating to waiting room');
          navigate(`/multiplayer/waiting?code=${inviteCode}`, { replace: true });
          return;
        }

        if (targetRoom.status !== 'waiting') {
          setError(`Match in room #${inviteCode} is already in progress. Try another room or create one.`);
          setActiveTab('public');
          setJoiningInvite(false);
          // Remove invalid code from URL
          const nextParams = new URLSearchParams(searchParams);
          nextParams.delete('code');
          setSearchParams(nextParams, { replace: true });
          return;
        }

        if (targetRoom.players.length >= targetRoom.maxPlayers) {
          setError(`Room #${inviteCode} is already full (${targetRoom.players.length}/${targetRoom.maxPlayers} players).`);
          setActiveTab('public');
          setJoiningInvite(false);
          // Remove invalid code from URL
          const nextParams = new URLSearchParams(searchParams);
          nextParams.delete('code');
          setSearchParams(nextParams, { replace: true });
          return;
        }

        if (targetRoom.hasPassword) {
          console.log('🔒 Room requires password');
          setActiveTab('join');
          setRoomCode(inviteCode);
          setRequiresPassword(true);
          setError(`Room #${inviteCode} is password-protected. Enter the password to join.`);
          setJoiningInvite(false);
          // Keep code in URL for password entry
          return;
        }

        // Attempt to join the room
        console.log(`🚀 Attempting to join room: ${inviteCode}`);
        const joinRes = await roomService.joinRoom(inviteCode);
        
        console.log('📥 Join response:', joinRes);
        
        if (joinRes.success) {
          console.log('✅ Successfully joined room, navigating to waiting room');
          
          // Verify the join by fetching room again
          const verifyRes = await roomService.getRoom(inviteCode);
          if (verifyRes.success && verifyRes.room) {
            const userInRoom = verifyRes.room.players?.some(
              (p) => String(p.userId?._id || p.userId) === String(user._id || user.id)
            );
            
            if (userInRoom) {
              console.log('✅ Verified user is in room players list');
            } else {
              console.warn('⚠️ User not found in room players list after join');
            }
          }
          
          navigate(`/multiplayer/waiting?code=${inviteCode}`, { replace: true });
        } else {
          throw new Error(joinRes.message || 'Failed to join room');
        }
      } catch (err) {
        console.error('❌ Error joining invited room:', err);
        const status = err.response?.status;
        const msg = err.response?.data?.message || 'Failed to join invited room';
        
        if (status === 401 || err.response?.data?.requiresPassword) {
          setActiveTab('join');
          setRoomCode(inviteCode);
          setRequiresPassword(true);
          setError(`Room #${inviteCode} requires a password to join.`);
        } else {
          setError(msg);
          setActiveTab('join');
          setRoomCode(inviteCode);
        }
        setJoiningInvite(false);
      }
    };

    handleInviteJoin();
  }, [searchParams, setSearchParams, navigate, user]);

  useEffect(() => {
    if (activeTab === 'public') {
      fetchPublicRooms();
    }
  }, [activeTab]);

  const fetchPublicRooms = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await roomService.getPublicRooms();
      if (response.success) {
        setPublicRooms(response.rooms || []);
      }
    } catch (err) {
      setError('Failed to load public rooms');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await roomService.createRoom(createForm);
      if (response.success && response.room) {
        navigate(`/multiplayer/waiting?code=${response.room.roomCode}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create room');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    setError('');

    const code = roomCode.trim().toUpperCase();
    if (code.length !== 6) {
      setError('Room code must be exactly 6 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await roomService.joinRoom(code, joinPassword);
      if (response.success) {
        navigate(`/multiplayer/waiting?code=${code}`);
      }
    } catch (err) {
      if (err.response?.status === 401 || err.response?.data?.requiresPassword) {
        setRequiresPassword(true);
      }
      setError(err.response?.data?.message || 'Failed to join room');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinPublicRoom = async (code, hasPassword) => {
    if (hasPassword) {
      const password = prompt('Enter room password:');
      if (!password) return;
      
      try {
        const response = await roomService.joinRoom(code, password);
        if (response.success) {
          navigate(`/multiplayer/waiting?code=${code}`);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Invalid password');
      }
    } else {
      try {
        const response = await roomService.joinRoom(code);
        if (response.success) {
          navigate(`/multiplayer/waiting?code=${code}`);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to join room');
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6" style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}>
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2" style={{ 
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-ui)'
            }}>
              Multiplayer Lobby
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Create a room, join with code, or find public matches
            </p>
          </div>
          
          {activeTab === 'public' && (
            <button
              onClick={fetchPublicRooms}
              disabled={loading}
              className="btn-secondary flex items-center gap-2 multiplayer-refresh-btn"
              style={{
                height: '36px',
                fontSize: '13px',
                borderWidth: '1.5px',
                fontFamily: 'var(--font-ui)'
              }}
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
          )}
        </div>

        {joiningInvite && (
          <div className="panel mb-5 flex items-center gap-3" style={{
            padding: '12px 16px',
            backgroundColor: 'rgba(242, 183, 5, 0.12)',
            borderColor: 'var(--accent)',
            borderWidth: '1.5px'
          }}>
            <RefreshCw size={14} className="animate-spin" style={{ color: 'var(--accent)' }} />
            <span className="text-sm" style={{ color: 'var(--accent)', fontFamily: 'var(--font-ui)' }}>
              Joining invited room...
            </span>
          </div>
        )}

        {error && (
          <div className="panel mb-5 flex items-center gap-2" style={{ 
            padding: '12px 16px',
            backgroundColor: 'rgba(229, 98, 106, 0.1)',
            borderColor: 'var(--error)',
            borderWidth: '1.5px'
          }}>
            <Lock size={14} style={{ color: 'var(--error)' }} />
            <span className="text-sm" style={{ color: 'var(--error)', fontFamily: 'var(--font-ui)' }}>
              {error}
            </span>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { id: 'create', label: 'Create Room', icon: PlusCircle },
            { id: 'join', label: 'Join Room', icon: LogIn },
            { id: 'public', label: 'Public Rooms', icon: Globe }
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center justify-center gap-2 py-3 rounded transition-all multiplayer-tab"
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
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div>
          {/* Tab 1: Create Room */}
          {activeTab === 'create' && (
            <form onSubmit={handleCreateRoom} className="panel" style={{ 
              padding: '32px',
              borderWidth: '1.5px'
            }}>
              <div className="mb-5">
                <label className="block text-sm font-medium mb-3" style={{ 
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  Max Players
                </label>
                <div className="grid grid-cols-4 gap-3">
                  {[2, 4, 6, 8].map((num) => {
                    const isSelected = createForm.maxPlayers === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setCreateForm({ ...createForm, maxPlayers: num })}
                        className="py-3 rounded text-center transition-all multiplayer-btn"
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
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <label className="block text-sm font-medium mb-3" style={{ 
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    Duration
                  </label>
                  <div className="flex rounded overflow-hidden" style={{
                    borderWidth: '1.5px',
                    borderStyle: 'solid',
                    borderColor: 'var(--border)'
                  }}>
                    {[15, 30, 60, 120].map((t, index) => {
                      const isSelected = createForm.duration === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setCreateForm({ ...createForm, duration: t })}
                          className="flex-1 py-2.5 text-center text-sm font-medium transition-all"
                          style={{
                            backgroundColor: isSelected ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
                            color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                            borderRight: index < 3 ? '1.5px solid var(--border)' : 'none',
                            fontFamily: 'var(--font-ui)',
                            cursor: 'pointer'
                          }}
                        >
                          {t}s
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
                    Language
                  </label>
                  <select
                    value={createForm.language}
                    onChange={(e) => setCreateForm({ ...createForm, language: e.target.value })}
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
                  </select>
                </div>
              </div>

              <div className="mb-5">
                <label className="block text-sm font-medium mb-3" style={{ 
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  Password (Optional)
                </label>
                <div className="relative">
                  <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="password"
                    value={createForm.password}
                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                    placeholder="Leave empty for public access"
                    className="input-field w-full pl-11"
                    style={{
                      borderWidth: '1.5px',
                      fontFamily: 'var(--font-ui)'
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 mb-5 panel" style={{ 
                padding: '12px',
                backgroundColor: 'var(--bg-base)',
                borderWidth: '1px'
              }}>
                <input
                  type="checkbox"
                  id="publicCheckbox"
                  checked={!createForm.isPrivate}
                  onChange={(e) => setCreateForm({ ...createForm, isPrivate: !e.target.checked })}
                  className="w-4 h-4 cursor-pointer"
                  style={{ accentColor: 'var(--accent)' }}
                />
                <label htmlFor="publicCheckbox" className="text-sm cursor-pointer select-none" style={{ 
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  List publicly in room browser
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 multiplayer-submit-btn"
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
                <PlusCircle size={18} />
                <span>{loading ? 'Creating Room...' : 'Create Room'}</span>
              </button>
            </form>
          )}

          {/* Tab 2: Join Room */}
          {activeTab === 'join' && (
            <form onSubmit={handleJoinRoom} className="panel text-center" style={{ 
              padding: '48px 32px',
              borderWidth: '1.5px'
            }}>
              <h3 className="text-xl font-semibold mb-2" style={{ 
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                Enter Room Code
              </h3>
              <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                Enter the 6-character code from the room host
              </p>

              <input
                type="text"
                value={roomCode}
                onChange={(e) => {
                  setRoomCode(e.target.value.toUpperCase());
                  setRequiresPassword(false);
                }}
                placeholder="ABC123"
                maxLength={6}
                required
                className="input-field w-full mb-5 text-center text-3xl font-bold tracking-widest uppercase"
                style={{
                  borderWidth: '1.5px',
                  fontFamily: 'var(--font-mono)',
                  letterSpacing: '0.3em'
                }}
              />

              {requiresPassword && (
                <div className="relative mb-5 text-left">
                  <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="password"
                    value={joinPassword}
                    onChange={(e) => setJoinPassword(e.target.value)}
                    placeholder="Enter room password"
                    required
                    className="input-field w-full pl-11"
                    style={{
                      borderWidth: '1.5px',
                      fontFamily: 'var(--font-ui)'
                    }}
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading || roomCode.length !== 6}
                className="btn-primary w-full flex items-center justify-center gap-2 multiplayer-submit-btn"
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
                <LogIn size={18} />
                <span>{loading ? 'Joining...' : 'Join Room'}</span>
              </button>
            </form>
          )}

          {/* Tab 3: Public Rooms */}
          {activeTab === 'public' && (
            <div className="panel" style={{ 
              padding: '32px',
              borderWidth: '1.5px'
            }}>
              {loading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-10 w-10 mx-auto mb-3" style={{ 
                    border: '2px solid var(--border)',
                    borderTopColor: 'var(--accent)'
                  }} />
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    Loading public rooms...
                  </p>
                </div>
              ) : publicRooms.length > 0 ? (
                <div className="space-y-3">
                  {publicRooms.map((room) => {
                    const isFull = room.players.length >= room.maxPlayers;
                    const isWaiting = room.status === 'waiting';

                    return (
                      <div 
                        key={room._id} 
                        className="flex flex-col md:flex-row md:items-center justify-between gap-4 panel"
                        style={{
                          padding: '16px',
                          borderWidth: '1.5px',
                          backgroundColor: 'var(--bg-surface)'
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded flex items-center justify-center shrink-0" style={{ 
                            backgroundColor: 'rgba(242, 183, 5, 0.12)',
                            border: '1.5px solid var(--accent)'
                          }}>
                            <Users size={20} style={{ color: 'var(--accent)' }} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-bold text-base" style={{ 
                                color: 'var(--text-primary)',
                                fontFamily: 'var(--font-mono)'
                              }}>
                                {room.roomCode}
                              </span>
                              {room.password && (
                                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded" style={{
                                  color: 'var(--accent)',
                                  backgroundColor: 'rgba(242, 183, 5, 0.1)',
                                  border: '1px solid var(--accent)'
                                }}>
                                  <Lock size={10} /> Locked
                                </span>
                              )}
                            </div>
                            <div className="text-xs" style={{ 
                              color: 'var(--text-muted)',
                              fontFamily: 'var(--font-ui)'
                            }}>
                              {room.players.length}/{room.maxPlayers} Players · {room.duration}s · {room.language}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => handleJoinPublicRoom(room.roomCode, !!room.password)}
                          disabled={isFull || !isWaiting}
                          className="btn-primary flex items-center justify-center gap-2 multiplayer-join-btn"
                          style={{ 
                            height: '40px',
                            fontSize: '14px',
                            fontWeight: '600',
                            backgroundColor: 'var(--accent)',
                            color: 'var(--bg-base)',
                            borderColor: 'var(--accent)',
                            fontFamily: 'var(--font-ui)',
                            opacity: (isFull || !isWaiting) ? '0.4' : '1',
                            cursor: (isFull || !isWaiting) ? 'not-allowed' : 'pointer',
                            minWidth: '120px'
                          }}
                        >
                          {isFull ? 'Full' : !isWaiting ? 'In Progress' : 'Join'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-14">
                  <div className="w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4" style={{ 
                    backgroundColor: 'rgba(242, 183, 5, 0.12)',
                    border: '1.5px solid var(--accent)'
                  }}>
                    <Users size={28} style={{ color: 'var(--accent)' }} />
                  </div>
                  <h4 className="text-base font-semibold mb-2" style={{ 
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    No Public Rooms
                  </h4>
                  <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                    There are no public rooms available. Create one to start!
                  </p>
                  <button
                    onClick={() => setActiveTab('create')}
                    className="btn-primary inline-flex items-center gap-2"
                    style={{ 
                      height: '40px',
                      fontSize: '14px',
                      fontWeight: '600',
                      backgroundColor: 'var(--accent)',
                      color: 'var(--bg-base)',
                      borderColor: 'var(--accent)',
                      fontFamily: 'var(--font-ui)',
                      padding: '0 24px'
                    }}
                  >
                    <PlusCircle size={16} />
                    <span>Create Room</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        /* Keyboard Focus States */
        .multiplayer-tab:focus-visible,
        .multiplayer-btn:focus-visible,
        .multiplayer-submit-btn:focus-visible,
        .multiplayer-join-btn:focus-visible,
        .multiplayer-refresh-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        /* Hover States */
        .multiplayer-tab:hover,
        .multiplayer-btn:hover {
          background-color: rgba(242, 183, 5, 0.08) !important;
          border-color: var(--accent) !important;
        }

        .multiplayer-submit-btn:hover:not(:disabled),
        .multiplayer-join-btn:hover:not(:disabled) {
          background-color: var(--accent-hover) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(242, 183, 5, 0.3);
        }

        .multiplayer-submit-btn:active:not(:disabled),
        .multiplayer-join-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .multiplayer-refresh-btn:hover:not(:disabled) {
          background-color: var(--bg-base) !important;
          border-color: var(--text-muted) !important;
        }

        /* Responsive Adjustments */
        @media (max-width: 768px) {
          .multiplayer-submit-btn,
          .multiplayer-join-btn {
            height: 48px !important;
            font-size: 14px !important;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}

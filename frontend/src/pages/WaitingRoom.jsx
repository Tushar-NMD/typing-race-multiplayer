import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { Copy, Check, Crown, Users, AlertCircle, LogOut, Play } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { roomService } from '../services/roomService';

export default function WaitingRoom() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roomCode = searchParams.get('code');
  const { socket, connected } = useSocket();
  const { user } = useAuth();
  
  const [copied, setCopied] = useState(false);
  const [ready, setReady] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [canStart, setCanStart] = useState(false);
  const [isMember, setIsMember] = useState(false);

  // Helper functions
  const getUserId = () => {
    if (!user) return null;
    return String(user._id || user.id);
  };

  const getHostId = () => {
    const rawHost = room?.hostId ?? room?.host;
    if (!rawHost) return null;
    return String(typeof rawHost === 'object' ? rawHost._id : rawHost);
  };

  const inviteLink = `${window.location.origin}/multiplayer?code=${roomCode}`;
  const isHost = getHostId() === getUserId();

  // Keep canStart synced with players list
  useEffect(() => {
    const readyCount = players.filter((p) => p.ready).length;
    setCanStart(players.length >= 2 && readyCount === players.length);
  }, [players]);

  // Fetch room data (and auto-join if user opened /multiplayer/waiting?code= directly)
  useEffect(() => {
    if (!roomCode) {
      navigate('/multiplayer');
      return;
    }

    if (!user) return;

    const normalizedCode = roomCode.trim().toUpperCase();
    const currentUserId = String(user._id || user.id || '');

    const fetchAndEnsureMember = async () => {
      try {
        console.log(`🔍 Fetching room: ${normalizedCode} for user: ${currentUserId}`);
        
        const response = await roomService.getRoom(normalizedCode);
        if (!response.success || !response.room) {
          console.error('❌ Room not found');
          setError('Room not found');
          setLoading(false);
          return;
        }

        let activeRoom = response.room;
        console.log(`✅ Room fetched:`, activeRoom);
        console.log(`👥 Room players:`, activeRoom.players);
        
        let currentPlayer = activeRoom.players.find(
          (p) => String(p.userId?._id || p.userId) === currentUserId
        );

        if (!currentPlayer) {
          console.warn('⚠️ User not in room players list, attempting to join...');
          
          if (activeRoom.status !== 'waiting') {
            console.error('❌ Match already in progress');
            setError('Match is already in progress.');
            setLoading(false);
            setTimeout(() => navigate('/multiplayer'), 2000);
            return;
          }
          if (activeRoom.players.length >= activeRoom.maxPlayers) {
            console.error('❌ Room is full');
            setError(`Room is full (${activeRoom.players.length}/${activeRoom.maxPlayers} players).`);
            setLoading(false);
            setTimeout(() => navigate('/multiplayer'), 2000);
            return;
          }
          if (activeRoom.hasPassword) {
            console.warn('🔒 Room requires password, redirecting to multiplayer');
            navigate(`/multiplayer?code=${normalizedCode}`, { replace: true });
            return;
          }

          console.log(`🚀 Attempting to join room...`);
          const joinRes = await roomService.joinRoom(normalizedCode);
          
          if (joinRes.success && joinRes.room) {
            console.log('✅ Successfully joined room');
            activeRoom = joinRes.room;
            currentPlayer = activeRoom.players.find(
              (p) => String(p.userId?._id || p.userId) === currentUserId
            );
            console.log('👤 Current player:', currentPlayer);
          } else {
            console.error('❌ Failed to join room:', joinRes);
          }
        } else {
          console.log('✅ User already in room players list');
        }

        setRoom(activeRoom);
        setPlayers(activeRoom.players || []);
        if (currentPlayer) {
          setReady(Boolean(currentPlayer.ready));
          setIsMember(true);
          console.log(`✅ User is a member, ready status: ${currentPlayer.ready}`);
        } else {
          console.error('❌ Failed to become a member of the room');
        }
        setLoading(false);
      } catch (err) {
        console.error('❌ Error in fetchAndEnsureMember:', err);
        if (err.response?.status === 401) {
          navigate(`/multiplayer?code=${normalizedCode}`, { replace: true });
          return;
        }
        setError(err.response?.data?.message || 'Failed to load room');
        setLoading(false);
        setTimeout(() => navigate('/multiplayer'), 2000);
      }
    };

    fetchAndEnsureMember();
  }, [roomCode, navigate, user]);

  // Socket.IO event handlers
  useEffect(() => {
    if (!socket) {
      console.log('⏳ Socket not available yet');
      return;
    }
    
    if (!connected) {
      console.log('⏳ Socket not connected yet');
      return;
    }
    
    if (!roomCode) {
      console.log('⏳ No room code');
      return;
    }
    
    if (!isMember) {
      console.log('⏳ User is not a member of the room yet');
      return;
    }

    console.log(`🔌 Socket connected and ready, emitting join-room for: ${roomCode}`);

    // Join the socket room
    socket.emit('join-room', { roomCode });

    // Listen for room state updates
    socket.on('room-state', (data) => {
      console.log('📡 Received room-state:', data);
      setRoom(data);
      setPlayers(data.players || []);
    });

    // Player joined
    socket.on('player-joined', (data) => {
      console.log('📡 Player joined:', data);
      roomService.getRoom(roomCode).then(res => {
        if (res.success && res.room) {
          setRoom(res.room);
          setPlayers(res.room.players || []);
        }
      });
    });

    // Player left
    socket.on('player-left', (data) => {
      console.log('📡 Player left:', data);
      setPlayers(prev => prev.filter(p => String(p.userId?._id || p.userId) !== String(data.userId)));
    });

    // Player ready status changed
    socket.on('player-ready-status', (data) => {
      console.log('📡 Player ready status:', data);
      setPlayers(prev =>
        prev.map(p =>
          String(p.userId?._id || p.userId) === String(data.userId)
            ? { ...p, ready: data.isReady }
            : p
        )
      );
    });

    // All players ready
    socket.on('all-players-ready', (data) => {
      console.log('📡 All players ready:', data);
      setCanStart(data.canStart);
    });

    // Game starting countdown
    socket.on('game-starting', () => {
      console.log('📡 Game starting countdown');
      startCountdown();
    });

    // Error from server
    socket.on('error', (data) => {
      console.error('📡 Socket error:', data);
      setError(data.message);
    });

    // Cleanup
    return () => {
      console.log(`🔌 Cleaning up socket listeners for room: ${roomCode}`);
      socket.off('room-state');
      socket.off('player-joined');
      socket.off('player-left');
      socket.off('player-ready-status');
      socket.off('all-players-ready');
      socket.off('game-starting');
      socket.off('error');
    };
  }, [socket, connected, roomCode, isMember]);

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleReady = () => {
    if (!socket) return;
    
    const newReadyState = !ready;
    console.log(`Toggling ready: ${ready} → ${newReadyState}`);
    setReady(newReadyState);
    socket.emit('toggle-ready', { roomCode, isReady: newReadyState });
  };

  const handleStart = () => {
    if (!socket || !isHost) {
      console.log('Cannot start: no socket or not host');
      return;
    }
    
    const readyCount = players.filter(p => p.ready).length;
    console.log(`Attempting to start game. Ready players: ${readyCount}/${players.length}, canStart: ${canStart}`);
    
    if (readyCount < 2) {
      setError('Need at least 2 ready players to start');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (!canStart) {
      setError('Not all players are ready yet');
      setTimeout(() => setError(''), 3000);
      return;
    }

    console.log(`✅ Starting game for room: ${roomCode}`);
    socket.emit('start-game', { roomCode });
  };

  const startCountdown = () => {
    let count = 3;
    setCountdown(count);
    
    const timer = setInterval(() => {
      count--;
      if (count === 0) {
        setCountdown('GO!');
        setTimeout(() => {
          clearInterval(timer);
          navigate(`/multiplayer/game?code=${roomCode}`);
        }, 500);
      } else {
        setCountdown(count);
      }
    }, 1000);
  };

  const handleLeave = async () => {
    try {
      if (socket) {
        socket.emit('leave-room', { roomCode });
      }
      await roomService.leaveRoom(roomCode);
      navigate('/multiplayer');
    } catch (err) {
      console.error('Error leaving room:', err);
      navigate('/multiplayer');
    }
  };

  // Countdown screen
  if (countdown !== null) {
    return (
      <DashboardLayout>
        <div className="p-6 flex items-center justify-center" style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}>
          <div className="text-center">
            <h1 className="text-9xl font-bold animate-pulse" style={{
              color: 'var(--accent)',
              fontFamily: 'var(--font-mono)'
            }}>
              {countdown}
            </h1>
            <p className="text-xl mt-6" style={{
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-ui)'
            }}>
              Get ready to type!
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Loading screen
  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6 flex items-center justify-center" style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}>
          <div className="panel text-center" style={{
            padding: '48px 32px',
            borderWidth: '1.5px',
            minWidth: '300px'
          }}>
            <div className="animate-spin rounded-full h-10 w-10 mx-auto mb-3" style={{
              border: '2px solid var(--border)',
              borderTopColor: 'var(--accent)'
            }} />
            <p className="text-sm" style={{
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-ui)'
            }}>
              Connecting to room...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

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
              Waiting Room
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Share the room code and mark ready to start the race
            </p>
          </div>

          <button
            type="button"
            onClick={handleLeave}
            className="btn-secondary flex items-center justify-center gap-2 waiting-leave-btn"
            style={{
              height: '36px',
              fontSize: '13px',
              borderWidth: '1.5px',
              fontFamily: 'var(--font-ui)'
            }}
          >
            <LogOut size={14} />
            <span>Leave Room</span>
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

        {/* Room Info Panel */}
        <div className="panel mb-5" style={{
          padding: '32px',
          borderWidth: '1.5px'
        }}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-5">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-medium uppercase tracking-wider" style={{
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  Room Code
                </span>
                {isHost && (
                  <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded font-medium" style={{
                    color: 'var(--accent)',
                    backgroundColor: 'rgba(242, 183, 5, 0.12)',
                    border: '1px solid var(--accent)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    <Crown size={11} /> Host
                  </span>
                )}
              </div>
              <div className="text-3xl font-bold tracking-widest uppercase" style={{
                color: 'var(--accent)',
                fontFamily: 'var(--font-mono)',
                letterSpacing: '0.2em'
              }}>
                {roomCode}
              </div>
              <div className="text-xs mt-2" style={{
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-ui)'
              }}>
                {room?.duration || 60}s · {room?.language || 'english'} · Max {room?.maxPlayers || 4} Players
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="btn-secondary flex items-center justify-center gap-2 waiting-copy-btn"
              style={{
                height: '42px',
                fontSize: '14px',
                borderWidth: '1.5px',
                borderColor: copied ? 'var(--accent)' : 'var(--border)',
                color: copied ? 'var(--accent)' : 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? 'Link Copied!' : 'Copy Invite Link'}</span>
            </button>
          </div>

          <div className="rounded px-4 py-3 text-xs truncate" style={{
            backgroundColor: 'var(--bg-base)',
            border: '1.5px solid var(--border)',
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono)'
          }}>
            {inviteLink}
          </div>
        </div>

        {/* Players Panel */}
        <div className="panel mb-5" style={{
          padding: '32px',
          borderWidth: '1.5px'
        }}>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <Users size={18} style={{ color: 'var(--accent)' }} />
              <h2 className="text-lg font-semibold" style={{
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                Players ({players.length}/{room?.maxPlayers || 4})
              </h2>
            </div>

            {!connected && (
              <span className="text-xs px-2.5 py-1 rounded animate-pulse" style={{
                color: 'var(--accent)',
                backgroundColor: 'rgba(242, 183, 5, 0.12)',
                border: '1px solid var(--accent)',
                fontFamily: 'var(--font-ui)'
              }}>
                Reconnecting socket...
              </span>
            )}
          </div>

          <div className="space-y-3">
            {players.map((player, index) => {
              const hostId = getHostId();
              const userId = getUserId();
              const playerId = String(player.userId?._id || player.userId || '');
              const playerIsHost = Boolean(hostId && playerId === hostId);
              const isCurrentUser = Boolean(userId && playerId === userId);

              return (
                <div
                  key={player.userId || index}
                  className="flex items-center justify-between gap-4 panel"
                  style={{
                    padding: '16px',
                    borderWidth: '1.5px',
                    backgroundColor: 'var(--bg-base)'
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded flex items-center justify-center shrink-0 font-bold text-base" style={{
                      backgroundColor: 'rgba(242, 183, 5, 0.12)',
                      border: '1.5px solid var(--accent)',
                      color: 'var(--accent)',
                      fontFamily: 'var(--font-ui)'
                    }}>
                      {player.username?.[0]?.toUpperCase() || 'P'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-base" style={{
                          color: 'var(--text-primary)',
                          fontFamily: 'var(--font-ui)'
                        }}>
                          {player.username}
                        </span>
                        {playerIsHost && (
                          <Crown size={14} style={{ color: 'var(--accent)' }} />
                        )}
                        {isCurrentUser && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded" style={{
                            color: 'var(--accent)',
                            backgroundColor: 'rgba(242, 183, 5, 0.12)',
                            border: '1px solid var(--accent)',
                            fontFamily: 'var(--font-ui)'
                          }}>
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="text-xs mt-0.5" style={{
                        color: 'var(--text-muted)',
                        fontFamily: 'var(--font-ui)'
                      }}>
                        {playerIsHost ? 'Room Host' : 'Player'}
                      </div>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold" style={{
                    backgroundColor: player.ready ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
                    border: `1px solid ${player.ready ? 'var(--accent)' : 'var(--border)'}`,
                    color: player.ready ? 'var(--accent)' : 'var(--text-muted)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{
                      backgroundColor: player.ready ? 'var(--accent)' : 'var(--text-muted)'
                    }} />
                    {player.ready ? 'Ready' : 'Not Ready'}
                  </span>
                </div>
              );
            })}

            {/* Empty slots */}
            {Array.from({ length: Math.max(0, (room?.maxPlayers || 4) - players.length) }).map((_, index) => (
              <div
                key={`empty-${index}`}
                className="flex items-center justify-between rounded"
                style={{
                  padding: '16px',
                  borderWidth: '1.5px',
                  borderStyle: 'dashed',
                  borderColor: 'var(--border)',
                  opacity: 0.55
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded flex items-center justify-center shrink-0 text-sm font-medium" style={{
                    border: '1.5px dashed var(--border)',
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    ?
                  </div>
                  <span className="text-sm" style={{
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    Waiting for player to connect...
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Controls */}
        <div className={`grid grid-cols-1 ${isHost ? 'md:grid-cols-2' : ''} gap-3`}>
          <button
            type="button"
            onClick={handleToggleReady}
            className="w-full flex items-center justify-center gap-2 rounded transition-all waiting-ready-btn"
            style={{
              height: '52px',
              fontSize: '15px',
              fontWeight: '600',
              backgroundColor: ready ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
              borderWidth: '1.5px',
              borderStyle: 'solid',
              borderColor: ready ? 'var(--accent)' : 'var(--border)',
              color: ready ? 'var(--accent)' : 'var(--text-primary)',
              fontFamily: 'var(--font-ui)',
              cursor: 'pointer'
            }}
          >
            {ready ? <Check size={18} /> : null}
            <span>{ready ? 'Locked In Ready' : 'Mark Ready to Race'}</span>
          </button>

          {isHost && (
            <button
              type="button"
              onClick={handleStart}
              disabled={!canStart || players.length < 2}
              className="btn-primary w-full flex items-center justify-center gap-2 waiting-start-btn"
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
              <Play size={18} />
              <span>
                {players.length < 2
                  ? 'Need 2+ Players'
                  : !canStart
                    ? `Waiting (${players.filter(p => p.ready).length}/${players.length} Ready)`
                    : 'Start Match'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        /* Keyboard Focus States */
        .waiting-leave-btn:focus-visible,
        .waiting-copy-btn:focus-visible,
        .waiting-ready-btn:focus-visible,
        .waiting-start-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        /* Hover States */
        .waiting-leave-btn:hover {
          background-color: rgba(229, 98, 106, 0.12) !important;
          border-color: var(--error) !important;
          color: var(--error) !important;
        }

        .waiting-copy-btn:hover {
          background-color: var(--bg-base) !important;
          border-color: var(--text-muted) !important;
        }

        .waiting-ready-btn:hover {
          background-color: rgba(242, 183, 5, 0.08) !important;
          border-color: var(--accent) !important;
          transform: translateY(-1px);
        }

        .waiting-start-btn:hover:not(:disabled) {
          background-color: var(--accent-hover) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(242, 183, 5, 0.3);
        }

        .waiting-ready-btn:active,
        .waiting-start-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        /* Responsive Adjustments */
        @media (max-width: 768px) {
          .waiting-ready-btn,
          .waiting-start-btn {
            height: 48px !important;
            font-size: 14px !important;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}

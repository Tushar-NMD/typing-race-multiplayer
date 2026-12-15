import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import {
  Search, UserPlus, Users, Trash2, Check, X,
  RefreshCw, AlertCircle, Sparkles, Mail
} from 'lucide-react';
import { friendService } from '../services/friendService';

export default function Friends() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [friendsList, setFriendsList] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  const loadFriendsData = async () => {
    try {
      setLoading(true);
      setError('');
      const [requestsRes, friendsRes, suggestionsRes] = await Promise.all([
        friendService.getPendingRequests().catch(() => ({ success: false })),
        friendService.getFriends().catch(() => ({ success: false })),
        friendService.getFriendSuggestions().catch(() => ({ success: false }))
      ]);

      if (requestsRes.success) setPendingRequests(requestsRes.data || []);
      if (friendsRes.success) setFriendsList(friendsRes.data || []);
      if (suggestionsRes.success) setSuggestions(suggestionsRes.data || []);
    } catch (err) {
      console.error('Failed to load friends data:', err);
      setError('Failed to load friends data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFriendsData();
  }, []);

  useEffect(() => {
    const performSearch = async () => {
      if (searchQuery.trim().length < 2) {
        setSearchResults([]);
        return;
      }

      try {
        setSearching(true);
        const response = await friendService.searchUsers(searchQuery);
        if (response.success) {
          setSearchResults(response.data || []);
        }
      } catch (error) {
        console.error('Search failed:', error);
      } finally {
        setSearching(false);
      }
    };

    const debounceTimer = setTimeout(performSearch, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  const handleSendRequest = async (userId) => {
    try {
      setError('');
      const response = await friendService.sendFriendRequest(userId);
      if (response.success) {
        setSearchResults(prev => prev.filter(u => u._id !== userId));
        setSuggestions(prev => prev.filter(u => u._id !== userId));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send friend request');
    }
  };

  const handleAccept = async (requestId) => {
    try {
      setError('');
      const response = await friendService.acceptFriendRequest(requestId);
      if (response.success) {
        setPendingRequests(prev => prev.filter(r => r._id !== requestId));
        const friendsResponse = await friendService.getFriends();
        if (friendsResponse.success) {
          setFriendsList(friendsResponse.data || []);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to accept request');
    }
  };

  const handleReject = async (requestId) => {
    try {
      setError('');
      const response = await friendService.rejectFriendRequest(requestId);
      if (response.success) {
        setPendingRequests(prev => prev.filter(r => r._id !== requestId));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject request');
    }
  };

  const handleRemove = async (friendId) => {
    if (confirm('Remove this friend from your circle?')) {
      try {
        setError('');
        const response = await friendService.removeFriend(friendId);
        if (response.success) {
          setFriendsList(prev => prev.filter(f => f._id !== friendId));
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to remove friend');
      }
    }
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
              Friends
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Search racers, manage friend requests, and track your circle
            </p>
          </div>

          <button
            type="button"
            onClick={loadFriendsData}
            disabled={loading}
            className="btn-secondary flex items-center justify-center gap-2 friends-refresh-btn self-start sm:self-auto"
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

        <div className="space-y-5">
          {/* User Search Panel */}
          <div className="panel" style={{ padding: '32px', borderWidth: '1.5px' }}>
            <label className="block text-sm font-medium mb-3" style={{
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-ui)'
            }}>
              Find Racers
            </label>
            <div className="relative">
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search racers by username (min 2 chars)..."
                className="input-field w-full pl-11 pr-24"
                style={{
                  borderWidth: '1.5px',
                  fontFamily: 'var(--font-ui)'
                }}
              />
              {searching ? (
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs" style={{
                  color: 'var(--accent)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  Searching...
                </span>
              ) : searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs px-2 py-1 rounded"
                  style={{ color: 'var(--text-muted)', cursor: 'pointer' }}
                >
                  ✕
                </button>
              ) : null}
            </div>

            {/* Live Search Results */}
            {searchResults.length > 0 && (
              <div className="mt-5 pt-5 space-y-3" style={{ borderTop: '1px solid var(--border)' }}>
                <div className="text-xs font-medium uppercase" style={{
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  Search Results ({searchResults.length})
                </div>
                {searchResults.map((foundUser) => (
                  <div
                    key={foundUser._id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 panel"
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
                        {foundUser.username?.[0]?.toUpperCase() || 'R'}
                      </div>
                      <div>
                        <div className="font-semibold text-base" style={{
                          color: 'var(--text-primary)',
                          fontFamily: 'var(--font-ui)'
                        }}>
                          {foundUser.username}
                        </div>
                        <div className="text-xs" style={{
                          color: 'var(--text-muted)',
                          fontFamily: 'var(--font-mono)'
                        }}>
                          Avg Speed: {foundUser.averageWPM || 0} WPM
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSendRequest(foundUser._id)}
                      className="btn-primary flex items-center justify-center gap-2 friends-primary-btn"
                      style={{
                        height: '40px',
                        fontSize: '13px',
                        fontWeight: '600',
                        backgroundColor: 'var(--accent)',
                        color: 'var(--bg-base)',
                        borderColor: 'var(--accent)',
                        fontFamily: 'var(--font-ui)'
                      }}
                    >
                      <UserPlus size={15} />
                      <span>Send Request</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Friend Requests */}
          {pendingRequests.length > 0 && (
            <div className="panel" style={{
              padding: '32px',
              borderWidth: '1.5px',
              borderColor: 'var(--accent)'
            }}>
              <div className="flex items-center gap-2.5 mb-5">
                <Mail size={18} style={{ color: 'var(--accent)' }} />
                <h2 className="text-lg font-semibold" style={{
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  Incoming Requests ({pendingRequests.length})
                </h2>
              </div>

              <div className="space-y-3">
                {pendingRequests.map((req) => (
                  <div
                    key={req._id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 panel"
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
                        {req.from?.username?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <div>
                        <div className="font-semibold text-base" style={{
                          color: 'var(--text-primary)',
                          fontFamily: 'var(--font-ui)'
                        }}>
                          {req.from?.username || 'Unknown Racer'}
                        </div>
                        <div className="text-xs" style={{
                          color: 'var(--text-muted)',
                          fontFamily: 'var(--font-ui)'
                        }}>
                          Sent you a friend request
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAccept(req._id)}
                        className="btn-primary flex-1 sm:flex-none flex items-center justify-center gap-1.5 friends-primary-btn"
                        style={{
                          height: '38px',
                          fontSize: '13px',
                          fontWeight: '600',
                          backgroundColor: 'var(--accent)',
                          color: 'var(--bg-base)',
                          borderColor: 'var(--accent)',
                          fontFamily: 'var(--font-ui)'
                        }}
                      >
                        <Check size={14} />
                        <span>Accept</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReject(req._id)}
                        className="btn-secondary flex-1 sm:flex-none flex items-center justify-center gap-1.5 friends-danger-btn"
                        style={{
                          height: '38px',
                          fontSize: '13px',
                          borderWidth: '1.5px',
                          fontFamily: 'var(--font-ui)'
                        }}
                      >
                        <X size={14} />
                        <span>Decline</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Connected Friends List */}
          <div className="panel" style={{ padding: '32px', borderWidth: '1.5px' }}>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <Users size={18} style={{ color: 'var(--accent)' }} />
                <h2 className="text-lg font-semibold" style={{
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  Friends Circle ({friendsList.length})
                </h2>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-10 w-10 mx-auto mb-3" style={{
                  border: '2px solid var(--border)',
                  borderTopColor: 'var(--accent)'
                }} />
                <p className="text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                  Loading friends...
                </p>
              </div>
            ) : friendsList.length > 0 ? (
              <div className="space-y-3">
                {friendsList.map((friend) => (
                  <div
                    key={friend._id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 panel"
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
                        {friend.username?.[0]?.toUpperCase() || 'F'}
                      </div>
                      <div>
                        <div className="font-semibold text-base" style={{
                          color: 'var(--text-primary)',
                          fontFamily: 'var(--font-ui)'
                        }}>
                          {friend.username}
                        </div>
                        <div className="text-xs" style={{
                          color: 'var(--text-muted)',
                          fontFamily: 'var(--font-mono)'
                        }}>
                          Peak: <strong style={{ color: 'var(--accent)' }}>{friend.highestWPM || 0} WPM</strong> · Avg: {friend.averageWPM || 0} WPM
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemove(friend._id)}
                      className="btn-secondary flex items-center justify-center gap-1.5 friends-danger-btn self-end sm:self-auto"
                      style={{
                        height: '36px',
                        fontSize: '13px',
                        borderWidth: '1.5px',
                        fontFamily: 'var(--font-ui)'
                      }}
                      title="Remove from friends"
                    >
                      <Trash2 size={14} />
                      <span>Remove</span>
                    </button>
                  </div>
                ))}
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
                  No Friends Yet
                </h4>
                <p className="text-sm max-w-sm mx-auto" style={{ color: 'var(--text-muted)' }}>
                  Search for racers above or add suggested players to build your circle.
                </p>
              </div>
            )}
          </div>

          {/* Friend Suggestions */}
          {suggestions.length > 0 && (
            <div className="panel" style={{ padding: '32px', borderWidth: '1.5px' }}>
              <div className="mb-5">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles size={16} style={{ color: 'var(--accent)' }} />
                  <h2 className="text-lg font-semibold" style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    Suggested Racers
                  </h2>
                </div>
                <p className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                  Typists with similar speed metrics
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {suggestions.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between gap-3 panel"
                    style={{
                      padding: '16px',
                      borderWidth: '1.5px',
                      backgroundColor: 'var(--bg-base)'
                    }}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate" style={{
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-ui)'
                      }}>
                        {item.username}
                      </div>
                      <div className="text-xs mt-0.5" style={{
                        color: 'var(--text-muted)',
                        fontFamily: 'var(--font-mono)'
                      }}>
                        {item.averageWPM || 0} WPM · {item.gamesPlayed || 0} races
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSendRequest(item._id)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded text-xs font-semibold transition-all shrink-0 friends-add-btn"
                      style={{
                        backgroundColor: 'rgba(242, 183, 5, 0.12)',
                        border: '1.5px solid var(--accent)',
                        color: 'var(--accent)',
                        fontFamily: 'var(--font-ui)',
                        cursor: 'pointer'
                      }}
                    >
                      <UserPlus size={13} />
                      <span>Add</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        .friends-refresh-btn:focus-visible,
        .friends-primary-btn:focus-visible,
        .friends-danger-btn:focus-visible,
        .friends-add-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        .friends-refresh-btn:hover:not(:disabled) {
          background-color: var(--bg-base) !important;
          border-color: var(--text-muted) !important;
        }

        .friends-primary-btn:hover:not(:disabled) {
          background-color: var(--accent-hover) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(242, 183, 5, 0.3);
        }

        .friends-primary-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .friends-danger-btn:hover:not(:disabled) {
          background-color: rgba(229, 98, 106, 0.12) !important;
          border-color: var(--error) !important;
          color: var(--error) !important;
        }

        .friends-add-btn:hover {
          background-color: var(--accent) !important;
          color: var(--bg-base) !important;
        }
      `}</style>
    </DashboardLayout>
  );
}

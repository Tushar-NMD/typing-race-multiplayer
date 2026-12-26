import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import DashboardLayout from '../components/DashboardLayout';
import {
  Trophy, Crown, Flame, Globe, Users, Calendar,
  Zap, Search, Target, RefreshCw
} from 'lucide-react';
import { matchService } from '../services/matchService';
import { useAuth } from '../context/AuthContext';

export default function Leaderboard() {
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('global');
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('avgWpm'); // 'avgWpm' | 'bestWpm' | 'avgAccuracy' | 'winRate'

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      let response;

      if (activeTab === 'friends') {
        response = await matchService.getFriendLeaderboard();
      } else {
        const period = activeTab === 'global' ? 'all' : activeTab === 'weekly' ? 'week' : 'month';
        response = await matchService.getLeaderboard(period, 50);
      }

      if (response && response.success && Array.isArray(response.data)) {
        setLeaderboardData(response.data);
      } else {
        setLeaderboardData([]);
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
      setLeaderboardData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [activeTab]);

  // Filter and sort data
  const filteredAndSortedData = useMemo(() => {
    let result = [...leaderboardData];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(item => item.username?.toLowerCase().includes(q));
    }

    result.sort((a, b) => {
      const valA = Number(a[sortBy] ?? a.avgWpm ?? 0);
      const valB = Number(b[sortBy] ?? b.avgWpm ?? 0);
      if (valB !== valA) return valB - valA;

      // Tie-breaker: higher accuracy ranks first when WPM (or primary metric) matches
      const accDiff = Number(b.avgAccuracy ?? 0) - Number(a.avgAccuracy ?? 0);
      if (accDiff !== 0) return accDiff;

      const avgWpmDiff = Number(b.avgWpm ?? 0) - Number(a.avgWpm ?? 0);
      if (avgWpmDiff !== 0) return avgWpmDiff;

      const bestWpmDiff = Number(b.bestWpm ?? 0) - Number(a.bestWpm ?? 0);
      if (bestWpmDiff !== 0) return bestWpmDiff;

      return Number(b.games ?? 0) - Number(a.games ?? 0);
    });

    return result;
  }, [leaderboardData, searchQuery, sortBy]);

  // Top 3 Podium typists
  const topThree = useMemo(() => {
    return filteredAndSortedData.slice(0, 3);
  }, [filteredAndSortedData]);

  // Global high stats
  const stats = useMemo(() => {
    if (!leaderboardData.length) return { highestWpm: 0, avgAccuracy: 0, totalRacers: 0 };
    const maxWpm = Math.max(...leaderboardData.map(d => Number(d.bestWpm || d.avgWpm || 0)));
    const avgAcc = Math.round(
      leaderboardData.reduce((acc, curr) => acc + Number(curr.avgAccuracy || 0), 0) / leaderboardData.length
    );
    return {
      highestWpm: maxWpm || 0,
      avgAccuracy: avgAcc || 0,
      totalRacers: leaderboardData.length
    };
  }, [leaderboardData]);

  const tabs = [
    { id: 'global', label: 'All-Time Global', icon: Globe },
    { id: 'weekly', label: 'Weekly Sprint', icon: Flame },
    { id: 'monthly', label: 'Monthly Season', icon: Calendar },
    { id: 'friends', label: 'Friends Circle', icon: Users, protected: true },
  ];

  const content = (
    <div
      className={isAuthenticated ? 'p-6' : 'pt-24 pb-12 px-6 max-w-6xl mx-auto'}
      style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}
    >
      {/* Header */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold mb-2" style={{
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-ui)'
          }}>
            Leaderboard
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Global speed rankings and top typists across all seasons
          </p>
        </div>

        <button
          onClick={fetchLeaderboard}
          disabled={loading}
          className="btn-secondary flex items-center justify-center gap-2 leaderboard-refresh-btn self-start sm:self-auto"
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

      {/* Quick Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <Flame size={13} style={{ color: 'var(--accent)' }} />
            <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
              Peak Burst
            </span>
          </div>
          <div className="text-2xl font-bold" style={{
            color: 'var(--accent)',
            fontFamily: 'var(--font-mono)'
          }}>
            {stats.highestWpm} <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>WPM</span>
          </div>
        </div>

        <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <Target size={13} style={{ color: 'var(--accent)' }} />
            <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
              Avg Accuracy
            </span>
          </div>
          <div className="text-2xl font-bold" style={{
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)'
          }}>
            {stats.avgAccuracy}%
          </div>
        </div>

        <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <Users size={13} style={{ color: 'var(--accent)' }} />
            <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
              Ranked Typists
            </span>
          </div>
          <div className="text-2xl font-bold" style={{
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)'
          }}>
            {stats.totalRacers}
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          const isDisabled = tab.protected && !isAuthenticated;

          return (
            <button
              key={tab.id}
              onClick={() => !isDisabled && setActiveTab(tab.id)}
              disabled={isDisabled}
              className="flex items-center justify-center gap-2 py-3 px-3 rounded transition-all leaderboard-tab"
              style={{
                backgroundColor: isSelected ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
                borderWidth: '1.5px',
                borderStyle: 'solid',
                borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                color: isSelected ? 'var(--accent)' : isDisabled ? 'var(--text-muted)' : 'var(--text-primary)',
                fontFamily: 'var(--font-ui)',
                fontSize: '14px',
                fontWeight: '600',
                opacity: isDisabled ? 0.45 : 1,
                cursor: isDisabled ? 'not-allowed' : 'pointer'
              }}
            >
              <Icon size={16} />
              <span className="truncate">{tab.label}</span>
              {tab.protected && !isAuthenticated && (
                <span className="text-[10px] px-1.5 py-0.5 rounded" style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-muted)'
                }}>
                  Login
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Top 3 Podium */}
      {!loading && topThree.length > 0 && !searchQuery && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
          {/* 2nd Place */}
          <div className="order-2 md:order-1">
            {topThree[1] ? (
              <div className="panel text-center h-full flex flex-col justify-between" style={{
                padding: '24px',
                borderWidth: '1.5px'
              }}>
                <div>
                  <div className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded mb-3" style={{
                    backgroundColor: 'var(--bg-base)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    #2 Runner-Up
                  </div>
                  <div className="w-14 h-14 mx-auto mb-3 rounded flex items-center justify-center font-bold text-xl" style={{
                    backgroundColor: 'var(--bg-base)',
                    border: '1.5px solid var(--border)',
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    {topThree[1].username?.[0]?.toUpperCase() || '2'}
                  </div>
                  <h3 className="font-semibold text-base truncate" style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    {topThree[1].username}
                  </h3>
                  <div className="text-2xl font-bold mt-1" style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    {topThree[1].avgWpm || topThree[1].bestWpm} <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>WPM</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 flex justify-center gap-4 text-xs" style={{
                  borderTop: '1px solid var(--border)',
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)'
                }}>
                  <span>Acc: <strong style={{ color: 'var(--text-primary)' }}>{topThree[1].avgAccuracy}%</strong></span>
                  <span>Races: <strong style={{ color: 'var(--text-primary)' }}>{topThree[1].games}</strong></span>
                </div>
              </div>
            ) : (
              <div className="rounded flex items-center justify-center h-full min-h-[180px] text-xs" style={{
                border: '1.5px dashed var(--border)',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-ui)'
              }}>
                #2 Spot Available
              </div>
            )}
          </div>

          {/* 1st Place */}
          <div className="order-1 md:order-2">
            {topThree[0] ? (
              <div className="panel text-center h-full flex flex-col justify-between" style={{
                padding: '24px',
                borderWidth: '1.5px',
                borderColor: 'var(--accent)'
              }}>
                <div>
                  <div className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded mb-3" style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--bg-base)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    <Crown size={12} />
                    <span>#1 Champion</span>
                  </div>
                  <div className="w-16 h-16 mx-auto mb-3 rounded flex items-center justify-center font-bold text-2xl" style={{
                    backgroundColor: 'rgba(242, 183, 5, 0.12)',
                    border: '1.5px solid var(--accent)',
                    color: 'var(--accent)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    {topThree[0].username?.[0]?.toUpperCase() || '1'}
                  </div>
                  <h3 className="font-bold text-lg truncate" style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    {topThree[0].username}
                  </h3>
                  <div className="text-3xl font-bold mt-1" style={{
                    color: 'var(--accent)',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    {topThree[0].avgWpm || topThree[0].bestWpm} <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>WPM</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 flex justify-center gap-4 text-xs" style={{
                  borderTop: '1px solid var(--border)',
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)'
                }}>
                  <span>Acc: <strong style={{ color: 'var(--accent)' }}>{topThree[0].avgAccuracy}%</strong></span>
                  <span>Win: <strong style={{ color: 'var(--text-primary)' }}>{topThree[0].winRate || 100}%</strong></span>
                  <span>Races: <strong style={{ color: 'var(--text-primary)' }}>{topThree[0].games}</strong></span>
                </div>
              </div>
            ) : null}
          </div>

          {/* 3rd Place */}
          <div className="order-3">
            {topThree[2] ? (
              <div className="panel text-center h-full flex flex-col justify-between" style={{
                padding: '24px',
                borderWidth: '1.5px'
              }}>
                <div>
                  <div className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded mb-3" style={{
                    backgroundColor: 'var(--bg-base)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    #3 Third Place
                  </div>
                  <div className="w-14 h-14 mx-auto mb-3 rounded flex items-center justify-center font-bold text-xl" style={{
                    backgroundColor: 'var(--bg-base)',
                    border: '1.5px solid var(--border)',
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    {topThree[2].username?.[0]?.toUpperCase() || '3'}
                  </div>
                  <h3 className="font-semibold text-base truncate" style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    {topThree[2].username}
                  </h3>
                  <div className="text-2xl font-bold mt-1" style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    {topThree[2].avgWpm || topThree[2].bestWpm} <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>WPM</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 flex justify-center gap-4 text-xs" style={{
                  borderTop: '1px solid var(--border)',
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)'
                }}>
                  <span>Acc: <strong style={{ color: 'var(--text-primary)' }}>{topThree[2].avgAccuracy}%</strong></span>
                  <span>Races: <strong style={{ color: 'var(--text-primary)' }}>{topThree[2].games}</strong></span>
                </div>
              </div>
            ) : (
              <div className="rounded flex items-center justify-center h-full min-h-[180px] text-xs" style={{
                border: '1.5px dashed var(--border)',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-ui)'
              }}>
                #3 Spot Available
              </div>
            )}
          </div>
        </div>
      )}

      {/* Search & Sort Controls */}
      <div className="panel mb-5" style={{ padding: '20px', borderWidth: '1.5px' }}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search username..."
              className="input-field w-full pl-10 pr-8"
              style={{
                borderWidth: '1.5px',
                fontFamily: 'var(--font-ui)'
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs px-1.5 py-0.5 rounded"
                style={{ color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                ✕
              </button>
            )}
          </div>

          {/* Sort Toggle */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium uppercase mr-1" style={{
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-ui)'
            }}>
              Sort By:
            </span>
            {[
              { id: 'avgWpm', label: 'Avg WPM' },
              { id: 'bestWpm', label: 'Peak WPM' },
              { id: 'avgAccuracy', label: 'Accuracy' },
              { id: 'games', label: 'Races' }
            ].map((opt) => {
              const isSelected = sortBy === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => setSortBy(opt.id)}
                  className="px-3 py-1.5 rounded text-xs font-semibold transition-all leaderboard-sort-btn"
                  style={{
                    backgroundColor: isSelected ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
                    borderWidth: '1.5px',
                    borderStyle: 'solid',
                    borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                    color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)',
                    cursor: 'pointer'
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="panel overflow-hidden" style={{ padding: 0, borderWidth: '1.5px' }}>
        {loading ? (
          <div className="text-center py-14">
            <div className="animate-spin rounded-full h-10 w-10 mx-auto mb-3" style={{
              border: '2px solid var(--border)',
              borderTopColor: 'var(--accent)'
            }} />
            <p className="text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
              Loading leaderboard...
            </p>
          </div>
        ) : filteredAndSortedData.length === 0 ? (
          <div className="text-center py-14 px-4">
            <div className="w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4" style={{
              backgroundColor: 'rgba(242, 183, 5, 0.12)',
              border: '1.5px solid var(--accent)'
            }}>
              <Trophy size={28} style={{ color: 'var(--accent)' }} />
            </div>
            <h4 className="text-base font-semibold mb-2" style={{
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-ui)'
            }}>
              {searchQuery ? 'No Matching Racers' : 'No Leaderboard Data'}
            </h4>
            <p className="text-sm mb-6 max-w-sm mx-auto" style={{ color: 'var(--text-muted)' }}>
              {searchQuery
                ? 'Try clearing your search query to view all racers.'
                : 'No races recorded for this period yet. Start racing to claim #1!'}
            </p>
            <Link
              to="/ai-practice"
              className="btn-primary inline-flex items-center gap-2 leaderboard-cta-btn"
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
              <Zap size={16} />
              <span>Race Now</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr style={{
                  borderBottom: '1.5px solid var(--border)',
                  backgroundColor: 'var(--bg-base)',
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '12px'
                }}>
                  <th className="py-3.5 px-4 sm:px-6 w-20 text-center font-medium uppercase">Rank</th>
                  <th className="py-3.5 px-4 sm:px-6 font-medium uppercase">Player</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right font-medium uppercase">Avg Speed</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right font-medium uppercase">Peak WPM</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right font-medium uppercase">Accuracy</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right font-medium uppercase hidden sm:table-cell">Races</th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedData.map((player, index) => {
                  const rank = index + 1;
                  const isTopOne = rank === 1;
                  const isCurrentUser = user?.username && player.username === user.username;

                  const avgWpm = player.avgWpm || player.bestWpm || 0;
                  const peakWpm = player.bestWpm || avgWpm;
                  const accuracy = player.avgAccuracy || 100;

                  return (
                    <tr
                      key={player.userId || player.username || index}
                      className="leaderboard-row transition-colors"
                      style={{
                        borderBottom: index < filteredAndSortedData.length - 1 ? '1px solid var(--border)' : 'none',
                        backgroundColor: isCurrentUser
                          ? 'rgba(242, 183, 5, 0.08)'
                          : isTopOne
                            ? 'rgba(242, 183, 5, 0.04)'
                            : 'transparent'
                      }}
                    >
                      <td className="py-3.5 px-4 sm:px-6 text-center" style={{ fontFamily: 'var(--font-mono)' }}>
                        {isTopOne ? (
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded" style={{
                            backgroundColor: 'rgba(242, 183, 5, 0.14)',
                            border: '1px solid var(--accent)',
                            color: 'var(--accent)'
                          }}>
                            <Crown size={14} />
                          </span>
                        ) : (
                          <span className="text-xs font-semibold" style={{
                            color: rank <= 3 ? 'var(--text-primary)' : 'var(--text-muted)'
                          }}>
                            #{rank}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded flex items-center justify-center font-bold text-sm shrink-0" style={{
                            backgroundColor: (isTopOne || isCurrentUser) ? 'rgba(242, 183, 5, 0.12)' : 'var(--bg-base)',
                            border: `1px solid ${(isTopOne || isCurrentUser) ? 'var(--accent)' : 'var(--border)'}`,
                            color: (isTopOne || isCurrentUser) ? 'var(--accent)' : 'var(--text-primary)',
                            fontFamily: 'var(--font-ui)'
                          }}>
                            {player.username?.[0]?.toUpperCase() || 'R'}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-sm truncate" style={{
                                color: isCurrentUser ? 'var(--accent)' : 'var(--text-primary)',
                                fontFamily: 'var(--font-ui)'
                              }}>
                                {player.username}
                              </span>
                              {isCurrentUser && (
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded" style={{
                                  backgroundColor: 'rgba(242, 183, 5, 0.12)',
                                  border: '1px solid var(--accent)',
                                  color: 'var(--accent)',
                                  fontFamily: 'var(--font-ui)'
                                }}>
                                  YOU
                                </span>
                              )}
                            </div>
                            <div className="text-xs" style={{
                              color: 'var(--text-muted)',
                              fontFamily: 'var(--font-ui)'
                            }}>
                              Win Rate: {player.winRate || 0}% · {player.wins || 0} Wins
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 sm:px-6 text-right" style={{ fontFamily: 'var(--font-mono)' }}>
                        <span className="text-base font-bold" style={{ color: 'var(--accent)' }}>
                          {avgWpm}
                        </span>
                        <span className="text-xs ml-1" style={{ color: 'var(--text-muted)' }}>WPM</span>
                      </td>

                      <td className="py-3.5 px-4 sm:px-6 text-right text-sm font-medium" style={{
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-mono)'
                      }}>
                        {peakWpm}
                      </td>

                      <td className="py-3.5 px-4 sm:px-6 text-right" style={{ fontFamily: 'var(--font-mono)' }}>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold" style={{
                          backgroundColor: accuracy >= 95 ? 'rgba(242, 183, 5, 0.12)' : 'var(--bg-base)',
                          border: `1px solid ${accuracy >= 95 ? 'var(--accent)' : 'var(--border)'}`,
                          color: accuracy >= 95 ? 'var(--accent)' : 'var(--text-primary)'
                        }}>
                          {accuracy}%
                        </span>
                      </td>

                      <td className="py-3.5 px-4 sm:px-6 text-right text-xs hidden sm:table-cell" style={{
                        color: 'var(--text-muted)',
                        fontFamily: 'var(--font-mono)'
                      }}>
                        {player.games}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Custom Styles */}
      <style>{`
        .leaderboard-tab:focus-visible,
        .leaderboard-sort-btn:focus-visible,
        .leaderboard-refresh-btn:focus-visible,
        .leaderboard-cta-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        .leaderboard-tab:hover:not(:disabled),
        .leaderboard-sort-btn:hover:not(:disabled) {
          background-color: rgba(242, 183, 5, 0.08) !important;
          border-color: var(--accent) !important;
        }

        .leaderboard-refresh-btn:hover:not(:disabled) {
          background-color: var(--bg-base) !important;
          border-color: var(--text-muted) !important;
        }

        .leaderboard-cta-btn:hover {
          background-color: var(--accent-hover) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(242, 183, 5, 0.3);
        }

        .leaderboard-row:hover {
          background-color: rgba(242, 183, 5, 0.05) !important;
        }
      `}</style>
    </div>
  );

  if (isAuthenticated) {
    return <DashboardLayout>{content}</DashboardLayout>;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}>
      <Navbar />
      {content}
    </div>
  );
}

import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import {
  Clock, Award, TrendingUp, RefreshCw, Target, Zap,
  AlertCircle, History as HistoryIcon, Bot, Users
} from 'lucide-react';
import { matchService } from '../services/matchService';

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await matchService.getUserHistory(50);
      if (response.success && Array.isArray(response.data)) {
        setHistory(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch history:', err);
      setError('Failed to load match history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filteredHistory = useMemo(() => {
    if (activeFilter === 'all') return history;
    return history.filter((item) => {
      const mode = (item.mode || 'practice').toLowerCase();
      if (activeFilter === 'practice') return mode.includes('practice') || mode === 'solo';
      if (activeFilter === 'ai') return mode.includes('ai') || mode.includes('bot') || mode.includes('ghost');
      if (activeFilter === 'multiplayer') return mode.includes('multi');
      return true;
    });
  }, [history, activeFilter]);

  const stats = useMemo(() => {
    if (!history.length) return { total: 0, bestWpm: 0, avgAccuracy: 0 };
    const bestWpm = Math.max(...history.map((item) => Number(item.wpm || 0)));
    const avgAccuracy = Math.round(
      history.reduce((sum, item) => sum + Number(item.accuracy || 0), 0) / history.length
    );
    return { total: history.length, bestWpm, avgAccuracy };
  }, [history]);

  const filterTabs = [
    { id: 'all', label: 'All Matches', icon: HistoryIcon },
    { id: 'practice', label: 'Practice', icon: Target },
    { id: 'ai', label: 'Ghost AI', icon: Bot },
    { id: 'multiplayer', label: 'Multiplayer', icon: Users }
  ];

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
              Match History
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              View all your past typing races and performance
            </p>
          </div>

          <button
            onClick={fetchHistory}
            disabled={loading}
            className="btn-secondary flex items-center justify-center gap-2 history-refresh-btn self-start sm:self-auto"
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

        {/* Quick Stats Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
          <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Clock size={13} style={{ color: 'var(--accent)' }} />
              <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                Total Races
              </span>
            </div>
            <div className="text-2xl font-bold" style={{
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)'
            }}>
              {stats.total}
            </div>
          </div>

          <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Zap size={13} style={{ color: 'var(--accent)' }} />
              <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                Best Speed
              </span>
            </div>
            <div className="text-2xl font-bold" style={{
              color: 'var(--accent)',
              fontFamily: 'var(--font-mono)'
            }}>
              {stats.bestWpm} <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>WPM</span>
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
        </div>

        {/* Mode Filter Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {filterTabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className="flex items-center justify-center gap-2 py-3 px-3 rounded transition-all history-tab"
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

        {/* History Table Panel */}
        <div className="panel overflow-hidden" style={{ padding: 0, borderWidth: '1.5px' }}>
          {loading ? (
            <div className="text-center py-14">
              <div className="animate-spin rounded-full h-10 w-10 mx-auto mb-3" style={{
                border: '2px solid var(--border)',
                borderTopColor: 'var(--accent)'
              }} />
              <p className="text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                Loading match history...
              </p>
            </div>
          ) : filteredHistory.length > 0 ? (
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
                    <th className="py-3.5 px-4 sm:px-6 font-medium uppercase">Date</th>
                    <th className="py-3.5 px-4 sm:px-6 font-medium uppercase">Mode</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right font-medium uppercase">Speed</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right font-medium uppercase">Accuracy</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right font-medium uppercase">Rank</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((result, index) => (
                    <tr
                      key={result._id || index}
                      className="history-row transition-colors"
                      style={{
                        borderBottom: index < filteredHistory.length - 1 ? '1px solid var(--border)' : 'none'
                      }}
                    >
                      <td className="py-3.5 px-4 sm:px-6 text-sm" style={{
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-mono)'
                      }}>
                        <span className="inline-flex items-center gap-2">
                          <Clock size={14} style={{ color: 'var(--text-muted)' }} />
                          <span>{new Date(result.createdAt).toLocaleDateString()}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 sm:px-6">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold capitalize" style={{
                          backgroundColor: 'rgba(242, 183, 5, 0.12)',
                          border: '1px solid var(--accent)',
                          color: 'var(--accent)',
                          fontFamily: 'var(--font-ui)'
                        }}>
                          {result.mode || 'Practice'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 sm:px-6 text-right" style={{ fontFamily: 'var(--font-mono)' }}>
                        <span className="inline-flex items-center gap-1.5 font-bold text-base" style={{ color: 'var(--accent)' }}>
                          <TrendingUp size={14} />
                          <span>{result.wpm}</span>
                        </span>
                        <span className="text-xs ml-1" style={{ color: 'var(--text-muted)' }}>WPM</span>
                      </td>

                      <td className="py-3.5 px-4 sm:px-6 text-right" style={{ fontFamily: 'var(--font-mono)' }}>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold" style={{
                          backgroundColor: result.accuracy >= 95 ? 'rgba(242, 183, 5, 0.12)' : 'var(--bg-base)',
                          border: `1px solid ${result.accuracy >= 95 ? 'var(--accent)' : 'var(--border)'}`,
                          color: result.accuracy >= 95 ? 'var(--accent)' : 'var(--text-primary)'
                        }}>
                          {result.accuracy}%
                        </span>
                      </td>

                      <td className="py-3.5 px-4 sm:px-6 text-right" style={{ fontFamily: 'var(--font-mono)' }}>
                        {result.position === 1 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold" style={{
                            backgroundColor: 'var(--accent)',
                            color: 'var(--bg-base)',
                            fontFamily: 'var(--font-ui)'
                          }}>
                            <Award size={12} />
                            <span>Winner</span>
                          </span>
                        ) : (
                          <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                            #{result.position || '-'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-14 px-4">
              <div className="w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4" style={{
                backgroundColor: 'rgba(242, 183, 5, 0.12)',
                border: '1.5px solid var(--accent)'
              }}>
                <HistoryIcon size={28} style={{ color: 'var(--accent)' }} />
              </div>
              <h4 className="text-base font-semibold mb-2" style={{
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                No Matches Found
              </h4>
              <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                {activeFilter === 'all'
                  ? 'No matches recorded yet. Start racing to build your history!'
                  : 'No matches found for this mode yet.'}
              </p>
              <Link
                to="/practice"
                className="btn-primary inline-flex items-center gap-2 history-cta-btn"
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
                <span>Start Practice</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        .history-tab:focus-visible,
        .history-refresh-btn:focus-visible,
        .history-cta-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        .history-tab:hover {
          background-color: rgba(242, 183, 5, 0.08) !important;
          border-color: var(--accent) !important;
        }

        .history-refresh-btn:hover:not(:disabled) {
          background-color: var(--bg-base) !important;
          border-color: var(--text-muted) !important;
        }

        .history-cta-btn:hover {
          background-color: var(--accent-hover) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(242, 183, 5, 0.3);
        }

        .history-row:hover {
          background-color: rgba(242, 183, 5, 0.05);
        }
      `}</style>
    </DashboardLayout>
  );
}
             
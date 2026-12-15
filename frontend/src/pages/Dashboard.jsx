import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { 
  Users, Trophy, Activity, Target, Bot, TrendingUp, 
  Clock, CheckCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { matchService } from '../services/matchService';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        const statsResponse = await matchService.getUserStats();
        if (statsResponse.success) {
          setStats(statsResponse.data);
        }

        const historyResponse = await matchService.getUserHistory(10);
        if (historyResponse.success) {
          setHistory(historyResponse.data);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  return (
    <DashboardLayout>
      <div className="p-6" style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
            Welcome back, {user?.name || 'User'}
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Track your performance and start racing
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="panel" style={{ padding: '24px' }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Highest WPM</span>
              <TrendingUp size={20} style={{ color: 'var(--accent)' }} />
            </div>
            <div className="text-4xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {stats?.highestWPM || 0}
            </div>
          </div>

          <div className="panel" style={{ padding: '24px' }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Average WPM</span>
              <Activity size={20} style={{ color: 'var(--accent)' }} />
            </div>
            <div className="text-4xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {stats?.averageWPM || 0}
            </div>
          </div>

          <div className="panel" style={{ padding: '24px' }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Accuracy</span>
              <CheckCircle size={20} style={{ color: 'var(--accent)' }} />
            </div>
            <div className="text-4xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {stats?.avgAccuracy || 0}%
            </div>
          </div>

          <div className="panel" style={{ padding: '24px' }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Games Played</span>
              <Trophy size={20} style={{ color: 'var(--accent)' }} />
            </div>
            <div className="text-4xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {stats?.gamesPlayed || 0}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Link to="/practice" className="panel p-6 dashboard-action-card" style={{ cursor: 'pointer', borderWidth: '1.5px' }}>
            <Target size={32} style={{ color: 'var(--accent)', marginBottom: '16px' }} />
            <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              Solo Practice
            </h3>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Practice alone to improve your speed
            </p>
          </Link>

          <Link to="/ai-practice" className="panel p-6 dashboard-action-card" style={{ cursor: 'pointer', borderWidth: '1.5px' }}>
            <Bot size={32} style={{ color: 'var(--accent)', marginBottom: '16px' }} />
            <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              Ghost AI
            </h3>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Race against AI opponents
            </p>
          </Link>

          <Link to="/multiplayer" className="panel p-6 dashboard-action-card" style={{ cursor: 'pointer', borderWidth: '1.5px' }}>
            <Users size={32} style={{ color: 'var(--accent)', marginBottom: '16px' }} />
            <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              Multiplayer
            </h3>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Race with friends in real-time
            </p>
          </Link>
        </div>

        {/* Recent Matches */}
        <div className="panel">
          <div className="p-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                Recent Matches
              </h2>
              <Link 
                to="/history" 
                className="text-sm font-medium link"
              >
                View all
              </Link>
            </div>
          </div>

          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {!loading && history.length > 0 ? (
              history.slice(0, 5).map((match, index) => (
                <div key={index} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Clock size={16} style={{ color: 'var(--text-muted)' }} />
                    <div>
                      <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        {match.mode || 'Practice'} Mode
                      </div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {new Date(match.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {match.wpm} WPM
                      </div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {match.accuracy}% accuracy
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : !loading ? (
              <div className="p-12 text-center">
                <Activity size={32} style={{ color: 'var(--text-muted)', margin: '0 auto 8px' }} />
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  No matches yet. Start racing to build your history!
                </p>
              </div>
            ) : (
              <div className="p-12 text-center">
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Loading...
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .dashboard-action-card {
          transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
        }

        .dashboard-action-card:hover {
          background-color: rgba(242, 183, 5, 0.08) !important;
          border-color: var(--accent) !important;
          transform: translateY(-1px);
        }

        .dashboard-action-card:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }
      `}</style>
    </DashboardLayout>
  );
}

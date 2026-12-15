import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import {
  Target, Zap, Trophy, Bot, Activity, ShieldCheck,
  ArrowLeft, ArrowRight, Terminal, CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function About() {
  const { isAuthenticated, openAuthModal } = useAuth();

  const corePillars = [
    {
      icon: Bot,
      title: 'Adaptive Ghost AI Rivalry',
      tag: 'Neural Model',
      description: 'Unlike static computer bots that type at fixed intervals, our Ghost AI analyzes your real-time burst velocity and adapts its pace to push your speed further.'
    },
    {
      icon: Activity,
      title: 'Low-Latency WebSocket Netcode',
      tag: 'Real-Time Sync',
      description: 'WebSocket streaming keeps every keystroke synchronized instantaneously across multiplayer rooms with live progress and accuracy tracking.'
    },
    {
      icon: Target,
      title: 'Per-Keystroke Telemetry Engine',
      tag: 'Precision Metrics',
      description: 'Every keystroke is tracked for WPM velocity, accuracy ratios, and consistency, visualized in real-time performance charts.'
    },
    {
      icon: Trophy,
      title: 'Global Seasons & Matchmaking',
      tag: 'Competitive Arena',
      description: 'Climb global leaderboards, create private or public multiplayer rooms with shareable codes, and race friends head-to-head.'
    }
  ];

  const techSpecs = [
    { label: 'Frontend Engine', value: 'React 19 + Vite' },
    { label: 'Netcode Protocol', value: 'Socket.IO Real-Time Rooms' },
    { label: 'Telemetry Charts', value: 'Apache ECharts' },
    { label: 'Security & Auth', value: 'JWT + Google OAuth 2.0' },
    { label: 'Design System', value: 'TypeVerse Dark + Accent Tokens' },
    { label: 'Anti-Cheat Audit', value: 'Server-Validated Match Results' }
  ];

  const comparisonFeatures = [
    {
      title: 'Self-Tuning AI Rivals',
      us: 'Dynamically mirrors human typing fatigue and burst pacing',
      them: 'Rigid static timer that types at flat robotic speeds'
    },
    {
      title: 'WebSocket Netcode',
      us: 'Real-time Socket.IO streaming with instant room updates',
      them: 'Polling or delayed REST updates with noticeable lag'
    },
    {
      title: 'Keystroke Telemetry',
      us: 'Live WPM velocity curves, accuracy tracking, and charts',
      them: 'Only basic overall WPM and error count at the end'
    },
    {
      title: 'Competitive Matchmaking',
      us: 'Ranked global leaderboards, private rooms, and friend circles',
      them: 'Isolated single-player modes with generic leaderboards'
    }
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 pt-24 pb-16">
        {/* Back Breadcrumb */}
        <div className="mb-5">
          <Link
            to="/"
            className="btn-secondary inline-flex items-center gap-2 about-back-btn"
            style={{
              height: '36px',
              fontSize: '13px',
              borderWidth: '1.5px',
              fontFamily: 'var(--font-ui)'
            }}
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-semibold mb-2" style={{
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-ui)'
          }}>
            About <span style={{ color: 'var(--accent)' }}>TypeVerse</span>
          </h1>
          <p className="text-sm sm:text-base max-w-2xl" style={{
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-ui)'
          }}>
            A competitive typing arena built for speed, accuracy, adaptive Ghost AI duels, and real-time multiplayer races.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 mt-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium" style={{
              backgroundColor: 'rgba(242, 183, 5, 0.12)',
              border: '1px solid var(--accent)',
              color: 'var(--accent)',
              fontFamily: 'var(--font-ui)'
            }}>
              <Zap size={13} />
              Real-Time Matchmaking
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium" style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-ui)'
            }}>
              <Bot size={13} style={{ color: 'var(--accent)' }} />
              Adaptive Ghost AI
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium" style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-ui)'
            }}>
              <ShieldCheck size={13} style={{ color: 'var(--accent)' }} />
              Verified Telemetry
            </span>
          </div>
        </div>

        {/* Mission Statement Panel */}
        <div className="panel mb-6" style={{ padding: '32px', borderWidth: '1.5px' }}>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded text-xs font-medium mb-4" style={{
            backgroundColor: 'var(--bg-base)',
            border: '1px solid var(--border)',
            color: 'var(--accent)',
            fontFamily: 'var(--font-mono)'
          }}>
            <Terminal size={13} />
            <span>ORIGIN & MISSION</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-semibold mb-3" style={{
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-ui)'
          }}>
            Why We Built TypeVerse
          </h2>

          <p className="text-sm leading-relaxed mb-3" style={{
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-ui)'
          }}>
            Traditional typing tests are rigid and disconnected. They treat typing speed as an isolated number rather than a competitive flow state.
          </p>
          <p className="text-sm leading-relaxed" style={{
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-ui)'
          }}>
            We built TypeVerse for developers, gamers, and fast typists who want to push past plateaus—pairing adaptive Ghost AI practice with real-time multiplayer rooms and live performance charts.
          </p>
        </div>

        {/* Core Features */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-4" style={{
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-ui)'
          }}>
            Core Features
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {corePillars.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={index}
                  className="panel"
                  style={{ padding: '24px', borderWidth: '1.5px' }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded flex items-center justify-center shrink-0" style={{
                      backgroundColor: 'rgba(242, 183, 5, 0.12)',
                      border: '1.5px solid var(--accent)',
                      color: 'var(--accent)'
                    }}>
                      <Icon size={20} />
                    </div>
                    <span className="text-xs px-2.5 py-0.5 rounded" style={{
                      backgroundColor: 'var(--bg-base)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-muted)',
                      fontFamily: 'var(--font-mono)'
                    }}>
                      {pillar.tag}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold mb-2" style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    {pillar.title}
                  </h3>

                  <p className="text-sm leading-relaxed" style={{
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Comparison Panel */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-4" style={{
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-ui)'
          }}>
            Why TypeVerse
          </h2>

          <div className="panel overflow-hidden" style={{ padding: 0, borderWidth: '1.5px' }}>
            {comparisonFeatures.map((item, idx) => (
              <div
                key={idx}
                className="p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                style={{
                  borderBottom: idx < comparisonFeatures.length - 1 ? '1px solid var(--border)' : 'none'
                }}
              >
                <div className="md:col-span-4 font-semibold text-sm" style={{
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  {item.title}
                </div>

                <div className="md:col-span-4 text-xs sm:text-sm flex items-start gap-2 p-3 rounded" style={{
                  backgroundColor: 'rgba(242, 183, 5, 0.08)',
                  border: '1px solid var(--accent)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  <CheckCircle2 size={15} className="shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                  <span>{item.us}</span>
                </div>

                <div className="md:col-span-4 text-xs sm:text-sm flex items-start gap-2 p-3 rounded" style={{
                  backgroundColor: 'var(--bg-base)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  <span className="shrink-0 font-bold" style={{ color: 'var(--error)' }}>✕</span>
                  <span>{item.them}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Engineering Stack */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-4" style={{
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-ui)'
          }}>
            Under the Hood
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {techSpecs.map((spec, i) => (
              <div
                key={i}
                className="panel"
                style={{ padding: '20px', borderWidth: '1.5px' }}
              >
                <div className="text-xs uppercase mb-1" style={{
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  {spec.label}
                </div>
                <div className="text-sm font-semibold" style={{
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)'
                }}>
                  {spec.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Call to Action Panel */}
        <div className="panel text-center" style={{
          padding: '32px',
          borderWidth: '1.5px',
          borderColor: 'var(--accent)'
        }}>
          <h3 className="text-2xl font-semibold mb-2" style={{
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-ui)'
          }}>
            Ready to Test Your Typing Speed?
          </h3>
          <p className="text-sm max-w-xl mx-auto mb-6" style={{
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-ui)'
          }}>
            Challenge Ghost AI, race friends in real-time multiplayer rooms, and climb the global leaderboard.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/ai-practice"
                className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 about-cta-btn"
                style={{
                  height: '44px',
                  padding: '0 24px',
                  fontSize: '14px',
                  fontWeight: '600',
                  backgroundColor: 'var(--accent)',
                  color: 'var(--bg-base)',
                  borderColor: 'var(--accent)',
                  fontFamily: 'var(--font-ui)'
                }}
              >
                <span>Duel Ghost AI</span>
                <ArrowRight size={15} />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 about-cta-btn"
                style={{
                  height: '44px',
                  padding: '0 24px',
                  fontSize: '14px',
                  fontWeight: '600',
                  backgroundColor: 'var(--accent)',
                  color: 'var(--bg-base)',
                  borderColor: 'var(--accent)',
                  fontFamily: 'var(--font-ui)'
                }}
              >
                <span>Get Started</span>
                <ArrowRight size={15} />
              </button>
            )}

            <Link
              to="/leaderboard"
              className="btn-secondary w-full sm:w-auto flex items-center justify-center gap-2 about-secondary-btn"
              style={{
                height: '44px',
                padding: '0 24px',
                fontSize: '14px',
                fontWeight: '600',
                borderWidth: '1.5px',
                fontFamily: 'var(--font-ui)'
              }}
            >
              <Trophy size={15} />
              <span>Explore Leaderboard</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        .about-back-btn:focus-visible,
        .about-cta-btn:focus-visible,
        .about-secondary-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        .about-back-btn:hover,
        .about-secondary-btn:hover {
          background-color: var(--bg-surface) !important;
          border-color: var(--text-muted) !important;
        }

        .about-cta-btn:hover {
          background-color: var(--accent-hover) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(242, 183, 5, 0.3);
        }

        .about-cta-btn:active {
          transform: translateY(0);
        }
      `}</style>
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import ResultChart from '../components/ResultChart';
import { useSettings } from '../context/SettingsContext';
import { Bot, User, Trophy, RotateCcw, LayoutDashboard, Clock, Target, AlertCircle, Flame } from 'lucide-react';
import api from '../services/api';

export default function AIGame() {
  const navigate = useNavigate();
  const location = useLocation();
  const { playTypingSound } = useSettings();
  const settings = location.state || { topic: 'random', difficulty: 'medium', botSpeed: 'adaptive' };

  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [input, setInput] = useState('');
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [mistakes, setMistakes] = useState(0);
  const [chartData, setChartData] = useState({ time: [], wpm: [], raw: [] });

  const [coachFeedback, setCoachFeedback] = useState(null);
  const [coachLoading, setCoachLoading] = useState(false);
  const missedKeysMap = useRef({});

  const [botProgress, setBotProgress] = useState(0);
  const [botWpm, setBotWpm] = useState(0);
  
  const inputRef = useRef(null);

  // Refs for timer interval to access latest state without resetting interval
  const latestInputLength = useRef(input.length);
  const latestTimeElapsed = useRef(timeElapsed);
  
  const statsRef = useRef({ wpm: 0, accuracy: 100, mistakes: 0 });
  useEffect(() => {
    statsRef.current = { wpm, accuracy, mistakes };
  }, [wpm, accuracy, mistakes]);

  useEffect(() => {
    latestInputLength.current = input.length;
    latestTimeElapsed.current = timeElapsed;
  }, [input.length, timeElapsed]);

  // Fetch AI generated text
  useEffect(() => {
    const fetchPrompt = async () => {
      try {
        const res = await api.get('/ai/prompt', {
          params: { topic: settings.topic, difficulty: settings.difficulty }
        });
        if (res.data.success) {
          setText(res.data.text);
        } else {
          setText("Failed to load AI text. The quick brown fox jumps over the lazy dog.");
        }
      } catch (err) {
        console.error(err);
        setText("Error connecting to AI server. Please check your API key.");
      } finally {
        setLoading(false);
      }
    };
    fetchPrompt();
  }, [settings.topic, settings.difficulty]);

  // Timer and Bot Logic
  useEffect(() => {
    let timer;
    if (started && !finished) {
      timer = setInterval(() => {
        setTimeElapsed(prev => {
          const newTime = prev + 1;
          // Record chart data
          setChartData(prevData => ({
            time: [...prevData.time, `${newTime}s`],
            wpm: [...prevData.wpm, statsRef.current.wpm],
            raw: [...prevData.raw, statsRef.current.accuracy]
          }));
          return newTime;
        });
        
        // Bot Logic
        setBotProgress(prev => {
          if (prev >= text.length) return text.length;
          
          let charsPerSecond = 0;
          if (settings.botSpeed === 'fixed-60') {
            charsPerSecond = (60 * 5) / 60; // 60 WPM * 5 chars per word / 60 seconds
          } else {
            // Adaptive: tries to stay slightly ahead or behind the player's current speed
            const playerCharsPerSec = latestInputLength.current / (latestTimeElapsed.current || 1);
            charsPerSecond = Math.max(1, playerCharsPerSec * (Math.random() * 0.4 + 0.85)); 
          }
          
          const newProgress = Math.min(text.length, prev + charsPerSecond);
          
          // Update bot WPM display
          const botWords = newProgress / 5;
          const currentBotWpm = latestTimeElapsed.current > 0 ? Math.round((botWords / latestTimeElapsed.current) * 60) : 0;
          setBotWpm(currentBotWpm);
          
          return newProgress;
        });

      }, 1000);
    }
    return () => clearInterval(timer);
  }, [started, finished, text.length, settings.botSpeed]);

  // Player Stats calculation
  useEffect(() => {
    if (input.length > 0) {
      const words = input.trim().split(' ').length;
      const minutes = timeElapsed / 60;
      const calculatedWpm = minutes > 0 ? Math.round(words / minutes) : 0;
      setWpm(calculatedWpm);

      let correct = 0;
      const newMissedKeys = {};
      for (let i = 0; i < input.length; i++) {
        if (input[i] === text[i]) {
          correct++;
        } else {
          const char = text[i]?.toLowerCase();
          if (char) {
            newMissedKeys[char] = (newMissedKeys[char] || 0) + 1;
          }
        }
      }
      missedKeysMap.current = newMissedKeys;
      
      const calculatedAccuracy = Math.round((correct / input.length) * 100);
      setAccuracy(calculatedAccuracy);
      setMistakes(input.length - correct);
      
      if (input.length === text.length) {
         setFinished(true);
      }
    }
  }, [input, timeElapsed, text]);

  // Fetch Coach Feedback on finish
  useEffect(() => {
    if (finished) {
      setCoachLoading(true);
      api.post('/ai/coach', {
        wpm,
        accuracy,
        missedKeys: missedKeysMap.current,
        difficulty: settings.difficulty
      }).then(res => {
        if (res.data.success) {
          setCoachFeedback(res.data);
        }
      }).catch(err => {
        console.error('Failed to get coach feedback', err);
      }).finally(() => {
        setCoachLoading(false);
      });
    }
  }, [finished, wpm, accuracy, settings.difficulty]);

  const handleInputChange = (e) => {
    if (!started) setStarted(true);
    const val = e.target.value;
    
    // Prevent typing past the length
    if (val.length <= text.length) {
      if (val.length > input.length) playTypingSound();
      setInput(val);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6 flex items-center justify-center" style={{ 
          minHeight: '100vh', 
          backgroundColor: 'var(--bg-base)' 
        }}>
          <div className="panel text-center" style={{ 
            padding: '48px 32px',
            borderWidth: '1.5px',
            maxWidth: '480px'
          }}>
            <Bot size={48} style={{ 
              color: 'var(--accent)',
              margin: '0 auto 16px',
              animation: 'pulse 2s ease-in-out infinite'
            }} />
            <h2 className="text-2xl font-semibold mb-2" style={{ 
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-ui)'
            }}>
              Generating AI Text
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Creating a {settings.topic} prompt for your race...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (finished) {
    const playerWon = input.length === text.length && botProgress < text.length;
    return (
      <DashboardLayout>
        <div className="p-6" style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}>
          {/* Header */}
          <div className="mb-5">
            <h1 className="text-3xl font-semibold mb-2" style={{ 
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-ui)'
            }}>
              Race Complete
            </h1>
            <div className="flex items-center gap-2 text-sm" style={{ 
              color: playerWon ? 'var(--accent)' : 'var(--error)',
              fontWeight: '600'
            }}>
              {playerWon ? (
                <>
                  <Trophy size={16} style={{ color: 'var(--accent)' }} />
                  <span>You beat the AI!</span>
                </>
              ) : (
                <>
                  <Bot size={16} style={{ color: 'var(--error)' }} />
                  <span>AI won this round</span>
                </>
              )}
            </div>
          </div>

          {/* Results Container - Full Width */}
          <div>
            {/* Stats Icon */}
            {/* <div className="flex justify-center mb-6">
              <div 
                className="w-16 h-16 rounded-lg flex items-center justify-center"
                style={{ 
                  backgroundColor: 'rgba(242, 183, 5, 0.12)',
                  border: '1.5px solid var(--accent)'
                }}
              >
                <Trophy size={32} style={{ color: 'var(--accent)' }} />
              </div>
            </div> */}

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="panel text-center" style={{ padding: '20px', borderWidth: '1.5px' }}>
                <div className="flex items-center justify-center gap-1.5 mb-2">
                  <User size={14} style={{ color: 'var(--accent)' }} />
                  <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                    Your Speed
                  </span>
                </div>
                <div className="text-3xl font-bold mb-1" style={{ 
                  color: 'var(--accent)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  {wpm}
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>WPM</div>
              </div>

              <div className="panel text-center" style={{ padding: '20px', borderWidth: '1.5px' }}>
                <div className="flex items-center justify-center gap-1.5 mb-2">
                  <Bot size={14} style={{ color: 'var(--text-primary)' }} />
                  <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                    Bot Speed
                  </span>
                </div>
                <div className="text-3xl font-bold mb-1" style={{ 
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  {botWpm}
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>WPM</div>
              </div>

              <div className="panel text-center" style={{ padding: '20px', borderWidth: '1.5px' }}>
                <div className="flex items-center justify-center gap-1.5 mb-2">
                  <Target size={14} style={{ color: 'var(--success)' }} />
                  <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                    Accuracy
                  </span>
                </div>
                <div className="text-3xl font-bold mb-1" style={{ 
                  color: 'var(--success)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  {accuracy}%
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Precision</div>
              </div>

              <div className="panel text-center" style={{ padding: '20px', borderWidth: '1.5px' }}>
                <div className="flex items-center justify-center gap-1.5 mb-2">
                  <Clock size={14} style={{ color: 'var(--text-primary)' }} />
                  <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                    Time
                  </span>
                </div>
                <div className="text-3xl font-bold mb-1" style={{ 
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  {timeElapsed}
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Seconds</div>
              </div>
            </div>

            {/* Chart */}
            <div className="panel mb-6" style={{ padding: '24px', borderWidth: '1.5px' }}>
              <h3 className="text-sm font-semibold mb-4" style={{ 
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                Performance Over Time
              </h3>
              <ResultChart data={{
                series1Name: 'WPM',
                series2Name: 'Accuracy (%)',
                time: chartData.time,
                wpm: chartData.wpm,
                raw: chartData.raw
              }} />
            </div>

            {/* AI Coach Feedback */}
            {(coachLoading || coachFeedback) && (
              <div className="panel mb-6" style={{ padding: '24px', borderWidth: '1.5px' }}>
                <div className="flex items-center gap-2 mb-4">
                  <Bot size={20} style={{ color: 'var(--accent)' }} />
                  <h3 className="text-sm font-semibold" style={{ 
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    AI Coach Feedback
                  </h3>
                </div>
                
                {coachLoading ? (
                  <div className="space-y-2">
                    <div className="h-4 rounded" style={{ backgroundColor: 'var(--bg-base)', width: '75%' }} />
                    <div className="h-4 rounded" style={{ backgroundColor: 'var(--bg-base)', width: '50%' }} />
                  </div>
                ) : coachFeedback ? (
                  <>
                    <p className="text-sm mb-4 italic" style={{ 
                      color: 'var(--text-primary)',
                      borderLeft: '2px solid var(--accent)',
                      paddingLeft: '12px',
                      lineHeight: '1.6'
                    }}>
                      "{coachFeedback.feedback}"
                    </p>
                    
                    {coachFeedback.practiceText && (
                      <div className="panel" style={{ 
                        padding: '16px',
                        backgroundColor: 'var(--bg-base)',
                        borderWidth: '1px'
                      }}>
                        <h4 className="text-xs font-semibold mb-2" style={{ 
                          color: 'var(--accent)',
                          fontFamily: 'var(--font-ui)'
                        }}>
                          Targeted Practice Drill
                        </h4>
                        <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
                          Custom text focusing on your weak keys
                        </p>
                        <button
                          onClick={() => {
                            setText(coachFeedback.practiceText);
                            setInput('');
                            setStarted(false);
                            setFinished(false);
                            setTimeElapsed(0);
                            setBotProgress(0);
                            setCoachFeedback(null);
                            missedKeysMap.current = {};
                          }}
                          className="btn-primary w-full ai-game-drill-btn"
                          style={{ 
                            height: '40px',
                            fontSize: '14px',
                            fontWeight: '600',
                            backgroundColor: 'var(--accent)',
                            color: 'var(--bg-base)',
                            borderColor: 'var(--accent)',
                            fontFamily: 'var(--font-ui)'
                          }}
                        >
                          Start Drill Race
                        </button>
                      </div>
                    )}
                  </>
                ) : null}
              </div>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                onClick={() => navigate('/ai-practice')}
                className="btn-primary flex items-center justify-center gap-2 ai-game-btn"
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
                <RotateCcw size={18} />
                <span>Race Again</span>
              </button>

              <button
                onClick={() => navigate('/dashboard')}
                className="btn-secondary flex items-center justify-center gap-2 ai-game-btn-secondary"
                style={{ 
                  height: '52px',
                  fontSize: '15px',
                  fontWeight: '600',
                  borderWidth: '1.5px',
                  fontFamily: 'var(--font-ui)'
                }}
              >
                <LayoutDashboard size={18} />
                <span>Back to Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const playerProgressPct = text.length > 0 ? (input.length / text.length) * 100 : 0;
  const botProgressPct = text.length > 0 ? (botProgress / text.length) * 100 : 0;

  return (
    <DashboardLayout>
      <div className="p-6" style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}>
        {/* Header */}
        <div className="mb-5">
          <h1 className="text-3xl font-semibold mb-2" style={{ 
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-ui)'
          }}>
            AI Race
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Race against the Ghost AI - {settings.botSpeed === 'adaptive' ? 'Adaptive Mode' : 'Fixed 60 WPM'}
          </p>
        </div>

        {/* Game Container - Full Width */}
        <div>
          {/* Progress Bars */}
          <div className="panel mb-5" style={{ padding: '20px', borderWidth: '1.5px' }}>
            <div className="mb-4">
              <div className="flex justify-between text-xs mb-2 font-medium" style={{ 
                color: 'var(--accent)',
                fontFamily: 'var(--font-ui)'
              }}>
                <div className="flex items-center gap-1.5">
                  <User size={12} /> You
                </div>
                <div>{wpm} WPM</div>
              </div>
              <div className="w-full h-3 rounded-full overflow-hidden" style={{ 
                backgroundColor: 'var(--bg-base)',
                border: '1px solid var(--border)'
              }}>
                <div 
                  className="h-full transition-all duration-200" 
                  style={{ 
                    width: `${playerProgressPct}%`,
                    backgroundColor: 'var(--accent)'
                  }} 
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-2 font-medium" style={{ 
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                <div className="flex items-center gap-1.5">
                  <Bot size={12} /> Ghost AI
                </div>
                <div>{botWpm} WPM</div>
              </div>
              <div className="w-full h-3 rounded-full overflow-hidden" style={{ 
                backgroundColor: 'var(--bg-base)',
                border: '1px solid var(--border)'
              }}>
                <div 
                  className="h-full transition-all duration-500" 
                  style={{ 
                    width: `${botProgressPct}%`,
                    backgroundColor: 'var(--text-muted)'
                  }} 
                />
              </div>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
            <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Clock size={12} style={{ color: 'var(--text-primary)' }} />
                <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                  Time
                </span>
              </div>
              <div className="text-2xl font-bold" style={{ 
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                {timeElapsed}s
              </div>
            </div>

            <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Flame size={12} style={{ color: 'var(--accent)' }} />
                <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                  Speed
                </span>
              </div>
              <div className="text-2xl font-bold" style={{ 
                color: 'var(--accent)',
                fontFamily: 'var(--font-ui)'
              }}>
                {wpm}
              </div>
            </div>

            <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Target size={12} style={{ color: 'var(--success)' }} />
                <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                  Accuracy
                </span>
              </div>
              <div className="text-2xl font-bold" style={{ 
                color: 'var(--success)',
                fontFamily: 'var(--font-ui)'
              }}>
                {accuracy}%
              </div>
            </div>

            <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <AlertCircle size={12} style={{ color: 'var(--error)' }} />
                <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                  Mistakes
                </span>
              </div>
              <div className="text-2xl font-bold" style={{ 
                color: 'var(--error)',
                fontFamily: 'var(--font-ui)'
              }}>
                {mistakes}
              </div>
            </div>
          </div>

          {/* Text Display */}
          <div className="panel mb-5" style={{ 
            padding: '32px',
            borderWidth: '1.5px'
          }}>
            <p className="text-xl leading-relaxed select-none" style={{ 
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-primary)'
            }}>
              {text.split('').map((char, index) => {
                let colorStyle = { color: 'var(--text-untyped)' };
                let bgStyle = {};
                
                if (index < input.length) {
                  if (input[index] === char) {
                    colorStyle = { color: 'var(--accent)', fontWeight: '600' };
                  } else {
                    colorStyle = { color: 'var(--error)' };
                    bgStyle = { 
                      backgroundColor: 'rgba(229, 98, 106, 0.15)',
                      borderRadius: '3px',
                      padding: '2px 1px'
                    };
                  }
                }
                
                const isPlayerCursor = index === input.length;
                const isBotCursor = index === Math.floor(botProgress);
                
                return (
                  <span key={index} className="relative" style={{ ...colorStyle, ...bgStyle }}>
                    {isBotCursor && (
                      <span 
                        className="absolute w-1.5 h-1.5 rounded-full"
                        style={{ 
                          backgroundColor: 'var(--text-muted)',
                          left: '-4px',
                          bottom: '-2px',
                          opacity: '0.6'
                        }} 
                      />
                    )}
                    {isPlayerCursor && (
                      <span
                        className="cursor-blink absolute -left-0.5 top-0 bottom-0 w-0.5"
                        style={{ backgroundColor: 'var(--accent)' }}
                        aria-hidden="true"
                      />
                    )}
                    {char}
                  </span>
                );
              })}
            </p>
          </div>

          {/* Input Area */}
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            disabled={finished}
            placeholder="Start typing to race against the AI..."
            className="input-field w-full resize-none ai-game-input"
            style={{
              borderWidth: '1.5px',
              fontFamily: 'var(--font-mono)',
              fontSize: '16px',
              lineHeight: '1.6'
            }}
            rows={4}
            autoFocus
          />
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        /* Keyboard Focus States */
        .ai-game-input:focus-visible,
        .ai-game-btn:focus-visible,
        .ai-game-btn-secondary:focus-visible,
        .ai-game-drill-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        /* Hover States */
        .ai-game-btn:hover:not(:disabled),
        .ai-game-drill-btn:hover:not(:disabled) {
          background-color: var(--accent-hover) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(242, 183, 5, 0.3);
        }

        .ai-game-btn:active:not(:disabled),
        .ai-game-drill-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .ai-game-btn-secondary:hover:not(:disabled) {
          background-color: var(--bg-base) !important;
          border-color: var(--text-muted) !important;
        }

        /* Input Focus */
        .ai-game-input:focus {
          border-color: var(--accent) !important;
          background-color: var(--bg-surface) !important;
        }

        /* Custom Scrollbar for Input */
        .ai-game-input::-webkit-scrollbar {
          width: 8px;
        }

        .ai-game-input::-webkit-scrollbar-track {
          background: var(--bg-base);
          border-radius: 4px;
        }

        .ai-game-input::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 4px;
        }

        .ai-game-input::-webkit-scrollbar-thumb:hover {
          background: var(--text-muted);
        }

        /* Responsive Adjustments */
        @media (max-width: 768px) {
          .ai-game-btn,
          .ai-game-btn-secondary {
            height: 48px !important;
            font-size: 14px !important;
          }
          
          .ai-game-drill-btn {
            height: 36px !important;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}

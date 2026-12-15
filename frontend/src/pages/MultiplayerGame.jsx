import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import ResultChart from '../components/ResultChart';
import { getRandomParagraph, calculateWPM, calculateAccuracy } from '../utils/typingParagraphs';
import { roomService } from '../services/roomService';
import {
  Trophy,
  Zap,
  Target,
  Clock,
  RotateCcw,
  LayoutDashboard,
  Users,
  AlertCircle,
  CheckCircle2,
  Crown,
  Flag,
  WifiOff
} from 'lucide-react';

export default function MultiplayerGame() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roomCode = searchParams.get('code');
  const { socket, connected } = useSocket();
  const { user } = useAuth();
  const { playTypingSound } = useSettings();
  
  const [paragraph, setParagraph] = useState('');
  const [input, setInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameDuration, setGameDuration] = useState(60);
  const [gameStartTime, setGameStartTime] = useState(null);
  const [finished, setFinished] = useState(false);
  const [myStats, setMyStats] = useState({ wpm: 0, accuracy: 100, progress: 0 });
  const [players, setPlayers] = useState([]);
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [errors, setErrors] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [chartData, setChartData] = useState({ time: [], wpm: [], raw: [] });
  
  const myStatsRef = useRef(myStats);
  useEffect(() => {
    myStatsRef.current = myStats;
  }, [myStats]);
  
  const inputRef = useRef(null);
  const lastEmitTime = useRef(0);
  const finishedPlayers = useRef(new Set());

  // Initialize game
  useEffect(() => {
    if (!roomCode || !socket) {
      navigate('/multiplayer');
      return;
    }

    const initializeGame = async () => {
      let duration = 60;
      let language = 'english';
      try {
        // Fetch room to get duration
        const roomResponse = await roomService.getRoom(roomCode);
        if (roomResponse.success) {
          duration = roomResponse.room.duration || 60;
          language = roomResponse.room.language || 'english';
          setGameDuration(duration);
          setTimeLeft(duration);
        }
      } catch (error) {
        console.error('Failed to fetch room duration:', error);
      }

      // Generate random paragraph
      const newParagraph = getRandomParagraph(language, duration);
      setParagraph(newParagraph);
      setGameStartTime(Date.now());
    };

    initializeGame();

    // Focus input
    inputRef.current?.focus();

    // Socket event listeners
    socket.on('player-progress', (data) => {
      setPlayers(prev => {
        const existing = prev.find(p => p.userId === data.userId);
        if (existing) {
          return prev.map(p => p.userId === data.userId ? { ...p, ...data } : p);
        }
        return [...prev, data];
      });
    });

    socket.on('player-finished', (data) => {
      console.log('Player finished:', data);
      
      // Track finished players
      finishedPlayers.current.add(data.userId);
      
      setResults(prev => {
        const exists = prev.find(r => r.userId === data.userId);
        if (exists) return prev;
        const newResults = [...prev, data].sort((a, b) => b.wpm - a.wpm);
        return newResults;
      });
    });

    socket.on('game-ended', () => {
      console.log('Game ended signal received');
      setShowResults(true);
    });

    return () => {
      socket.off('player-progress');
      socket.off('player-finished');
      socket.off('game-ended');
    };
  }, [roomCode, socket, navigate]);

  // Timer countdown
  useEffect(() => {
    if (finished || showResults) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        const newTime = prev - 1;
        
        // Record stats for graph
        setChartData(c => ({
          time: [...c.time, `${gameDuration - newTime}s`],
          wpm: [...c.wpm, myStatsRef.current.wpm],
          raw: [...c.raw, myStatsRef.current.accuracy]
        }));

        if (newTime <= 0) {
          // Time's up - force finish
          if (!finished) {
            setFinished(true);
            const elapsed = gameDuration; // Use actual game duration
            const finalWpm = myStatsRef.current.wpm;
            const finalAccuracy = myStatsRef.current.accuracy;
            
            socket?.emit('game-complete', {
              roomCode,
              wpm: finalWpm,
              accuracy: finalAccuracy,
              timeTaken: elapsed,
              paragraph
            });
          }
          
          // End game after timer runs out
          setTimeout(() => {
            socket?.emit('end-game', { roomCode });
          }, 2000);
          
          return 0;
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [finished, showResults, gameDuration, paragraph, roomCode, socket]);

  // Handle typing
  const handleTyping = (e) => {
    if (finished || showResults) return;

    const value = e.target.value;
    
    // Prevent typing beyond paragraph length
    if (value.length > paragraph.length) {
      return;
    }
    
    // Play sound if input increased
    if (value.length > input.length) {
      playTypingSound();
    }

    setInput(value);

    // Calculate stats
    const progress = Math.min((value.length / paragraph.length) * 100, 100);
    let correct = 0;
    let currentErrors = 0;
    
    for (let i = 0; i < value.length; i++) {
      if (value[i] === paragraph[i]) {
        correct++;
      } else {
        currentErrors++;
      }
    }
    
    setCorrectChars(correct);
    setErrors(currentErrors);
    
    const elapsed = Math.max((Date.now() - gameStartTime) / 1000, 1);
    const wpm = calculateWPM(correct, elapsed);
    const accuracy = calculateAccuracy(correct, value.length);

    setMyStats({ wpm, accuracy, progress });

    // Emit progress (throttled to every 100ms for smoother updates)
    const now = Date.now();
    if (now - lastEmitTime.current > 100) {
      socket?.emit('typing-progress', {
        roomCode,
        progress,
        wpm,
        accuracy
      });
      lastEmitTime.current = now;
    }

    // Check if finished
    if (value.length === paragraph.length && currentErrors === 0) {
      handleFinish();
    }
  };

  const handleFinish = () => {
    if (finished) return;
    
    setFinished(true);
    const elapsed = (Date.now() - gameStartTime) / 1000;
    
    // Calculate final stats
    const finalWpm = calculateWPM(correctChars, elapsed);
    const finalAccuracy = calculateAccuracy(correctChars, input.length);
    
    socket?.emit('game-complete', {
      roomCode,
      wpm: finalWpm,
      accuracy: finalAccuracy,
      timeTaken: elapsed,
      paragraph: paragraph // Send paragraph for database storage
    });

    console.log(`Finished! WPM: ${finalWpm}, Accuracy: ${finalAccuracy}%`);
  };

  // Results screen
  if (showResults) {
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
                Race Results
              </h1>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Final standings for Room <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontWeight: '600' }}>#{roomCode}</span>
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded self-start sm:self-auto" style={{
              backgroundColor: 'rgba(242, 183, 5, 0.12)',
              border: '1px solid var(--accent)',
              color: 'var(--accent)',
              fontFamily: 'var(--font-ui)',
              fontSize: '12px',
              fontWeight: '600'
            }}>
              <Trophy size={14} />
              <span>Match Concluded</span>
            </div>
          </div>

          {/* Standings Panel */}
          <div className="panel mb-5" style={{ padding: '32px', borderWidth: '1.5px' }}>
            <h2 className="text-lg font-semibold mb-5" style={{
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-ui)'
            }}>
              Final Standings
            </h2>

            {results.length > 0 ? (
              <div className="space-y-3">
                {results.map((result, index) => {
                  const isCurrentUser = result.userId === user?.id || result.userId === user?._id;
                  const isWinner = index === 0;

                  return (
                    <div
                      key={result.userId || index}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 panel"
                      style={{
                        padding: '16px',
                        borderWidth: '1.5px',
                        backgroundColor: 'var(--bg-base)',
                        borderColor: (isWinner || isCurrentUser) ? 'var(--accent)' : 'var(--border)'
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-11 h-11 rounded flex items-center justify-center shrink-0 font-bold text-base"
                          style={{
                            backgroundColor: isWinner ? 'rgba(242, 183, 5, 0.16)' : 'var(--bg-surface)',
                            border: `1.5px solid ${isWinner ? 'var(--accent)' : 'var(--border)'}`,
                            color: isWinner ? 'var(--accent)' : 'var(--text-primary)',
                            fontFamily: 'var(--font-mono)'
                          }}
                        >
                          {isWinner ? <Crown size={18} /> : `#${index + 1}`}
                        </div>

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-base" style={{
                              color: 'var(--text-primary)',
                              fontFamily: 'var(--font-ui)'
                            }}>
                              {result.username}
                            </span>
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
                            {isWinner && (
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded" style={{
                                color: 'var(--bg-base)',
                                backgroundColor: 'var(--accent)',
                                fontFamily: 'var(--font-ui)'
                              }}>
                                WINNER
                              </span>
                            )}
                          </div>
                          <div className="text-xs mt-0.5" style={{
                            color: 'var(--text-muted)',
                            fontFamily: 'var(--font-ui)'
                          }}>
                            Completed in {Math.round(result.timeTaken || 0)}s
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 justify-between sm:justify-end pt-3 sm:pt-0" style={{
                        borderTop: 'none',
                        fontFamily: 'var(--font-mono)'
                      }}>
                        <div className="text-center sm:text-right">
                          <div className="text-[11px] uppercase mb-0.5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                            Speed
                          </div>
                          <div className="text-lg font-bold" style={{ color: 'var(--accent)' }}>
                            {result.wpm} <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>WPM</span>
                          </div>
                        </div>

                        <div className="text-center sm:text-right">
                          <div className="text-[11px] uppercase mb-0.5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                            Accuracy
                          </div>
                          <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                            {result.accuracy}%
                          </div>
                        </div>

                        <div className="text-center sm:text-right">
                          <div className="text-[11px] uppercase mb-0.5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                            Time
                          </div>
                          <div className="text-lg font-bold" style={{ color: 'var(--text-muted)' }}>
                            {Math.round(result.timeTaken || 0)}s
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users size={32} className="mx-auto mb-3" style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
                <p className="text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                  Aggregating race results...
                </p>
              </div>
            )}
          </div>

          {/* Personal Performance Graph */}
          <div className="panel mb-5" style={{ padding: '24px', borderWidth: '1.5px' }}>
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

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/multiplayer')}
              className="btn-primary flex items-center justify-center gap-2 mp-game-btn"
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
              <span>Queue Another Match</span>
            </button>

            <button
              onClick={() => navigate('/dashboard')}
              className="btn-secondary flex items-center justify-center gap-2 mp-game-btn-secondary"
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

        <style>{`
          .mp-game-btn:focus-visible,
          .mp-game-btn-secondary:focus-visible {
            outline: 2px solid var(--accent);
            outline-offset: 2px;
          }

          .mp-game-btn:hover:not(:disabled) {
            background-color: var(--accent-hover) !important;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(242, 183, 5, 0.3);
          }

          .mp-game-btn:active:not(:disabled) {
            transform: translateY(0);
          }

          .mp-game-btn-secondary:hover:not(:disabled) {
            background-color: var(--bg-base) !important;
            border-color: var(--text-muted) !important;
          }

          @media (max-width: 768px) {
            .mp-game-btn,
            .mp-game-btn-secondary {
              height: 48px !important;
              font-size: 14px !important;
            }
          }
        `}</style>
      </DashboardLayout>
    );
  }

  // Active Game Screen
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
              Multiplayer Race
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Room <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontWeight: '600' }}>#{roomCode}</span> · {gameDuration}s sprint
            </p>
          </div>

          {!connected && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded animate-pulse self-start sm:self-auto" style={{
              backgroundColor: 'rgba(242, 183, 5, 0.12)',
              border: '1px solid var(--accent)',
              color: 'var(--accent)',
              fontFamily: 'var(--font-ui)',
              fontSize: '12px',
              fontWeight: '600'
            }}>
              <WifiOff size={14} />
              <span>Reconnecting socket...</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          {/* Main typing arena */}
          <div className="lg:col-span-3 space-y-5">
            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="panel text-center" style={{
                padding: '16px',
                borderWidth: '1.5px',
                borderColor: timeLeft <= 10 ? 'var(--error)' : 'var(--border)',
                backgroundColor: timeLeft <= 10 ? 'rgba(229, 98, 106, 0.08)' : 'var(--bg-surface)'
              }}>
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <Clock size={12} style={{ color: timeLeft <= 10 ? 'var(--error)' : 'var(--text-primary)' }} />
                  <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                    Time
                  </span>
                </div>
                <div className="text-2xl font-bold" style={{
                  color: timeLeft <= 10 ? 'var(--error)' : 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  {timeLeft}s
                </div>
              </div>

              <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <Zap size={12} style={{ color: 'var(--accent)' }} />
                  <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                    Speed
                  </span>
                </div>
                <div className="text-2xl font-bold" style={{
                  color: 'var(--accent)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  {myStats.wpm}
                </div>
              </div>

              <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <Target size={12} style={{ color: 'var(--accent)' }} />
                  <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                    Accuracy
                  </span>
                </div>
                <div className="text-2xl font-bold" style={{
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  {myStats.accuracy}%
                </div>
              </div>

              <div className="panel text-center" style={{ padding: '16px', borderWidth: '1.5px' }}>
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <Flag size={12} style={{ color: 'var(--accent)' }} />
                  <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                    Progress
                  </span>
                </div>
                <div className="text-2xl font-bold" style={{
                  color: 'var(--accent)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  {Math.round(myStats.progress)}%
                </div>
              </div>
            </div>

            {/* Text Display */}
            <div className="panel" style={{ padding: '32px', borderWidth: '1.5px' }}>
              <div className="flex items-center justify-between mb-4 pb-3" style={{
                borderBottom: '1px solid var(--border)'
              }}>
                <span className="text-xs font-medium uppercase tracking-wider" style={{
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  Target Passage
                </span>
                <span className="text-xs" style={{
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)'
                }}>
                  {input.length} / {paragraph.length} chars
                </span>
              </div>

              <p className="text-xl leading-relaxed select-none whitespace-pre-wrap break-words min-h-[120px] max-h-56 overflow-y-auto pr-2 mp-game-passage" style={{
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-primary)'
              }}>
                {paragraph.split('').map((char, index) => {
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

                  const isCursor = index === input.length;

                  return (
                    <span key={index} className="relative" style={{ ...colorStyle, ...bgStyle }}>
                      {isCursor && (
                        <span
                          className="cursor-blink absolute -left-0.5 top-0 bottom-0 w-0.5"
                          style={{ backgroundColor: 'var(--accent)' }}
                          aria-hidden="true"
                        />
                      )}
                      {char === ' ' ? '\u00A0' : char}
                    </span>
                  );
                })}
                {input.length === paragraph.length && (
                  <span
                    className="cursor-blink ml-0.5 w-0.5 inline-block"
                    style={{
                      height: '1.25em',
                      backgroundColor: 'var(--accent)'
                    }}
                    aria-hidden="true"
                  />
                )}
              </p>

              {errors > 0 && (
                <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded text-xs" style={{
                  backgroundColor: 'rgba(229, 98, 106, 0.1)',
                  border: '1px solid var(--error)',
                  color: 'var(--error)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{errors} typo{errors !== 1 ? 's' : ''} detected — correct to finish</span>
                </div>
              )}
            </div>

            {/* Input Area */}
            <textarea
              ref={inputRef}
              value={input}
              onChange={handleTyping}
              disabled={finished}
              placeholder={finished ? 'Finished! Waiting for final race rankings...' : 'Start typing to race...'}
              className="input-field w-full resize-none mp-game-input"
              style={{
                borderWidth: '1.5px',
                fontFamily: 'var(--font-mono)',
                fontSize: '16px',
                lineHeight: '1.6'
              }}
              rows={4}
              spellCheck="false"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
            />

            {finished && (
              <div className="panel flex items-center justify-center gap-2" style={{
                padding: '16px',
                backgroundColor: 'rgba(242, 183, 5, 0.12)',
                borderColor: 'var(--accent)',
                borderWidth: '1.5px',
                color: 'var(--accent)',
                fontFamily: 'var(--font-ui)'
              }}>
                <CheckCircle2 size={18} />
                <span className="text-sm font-semibold">
                  Track Finished! Awaiting other players to cross the finish line...
                </span>
              </div>
            )}

            {/* Live Performance Graph */}
            {!finished && chartData.time.length > 2 && (
              <div className="panel hidden md:block" style={{ padding: '24px', borderWidth: '1.5px' }}>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-semibold" style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    Live Performance
                  </span>
                  <span className="text-xs" style={{
                    color: 'var(--accent)',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    Real-time
                  </span>
                </div>
                <div className="h-48">
                  <ResultChart
                    className="h-full"
                    data={{
                      series1Name: 'WPM',
                      series2Name: 'Accuracy (%)',
                      time: chartData.time,
                      wpm: chartData.wpm,
                      raw: chartData.raw
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Players Live Sidebar */}
          <div className="lg:col-span-1">
            <div className="panel sticky top-6" style={{ padding: '20px', borderWidth: '1.5px' }}>
              <div className="flex items-center justify-between pb-3 mb-4" style={{
                borderBottom: '1px solid var(--border)'
              }}>
                <div className="flex items-center gap-2">
                  <Users size={16} style={{ color: 'var(--accent)' }} />
                  <h3 className="text-base font-semibold" style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    Live Grid
                  </h3>
                </div>
                <span className="text-xs px-2 py-0.5 rounded" style={{
                  backgroundColor: 'var(--bg-base)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)'
                }}>
                  {players.length + 1} Racers
                </span>
              </div>

              <div className="space-y-3">
                {/* Current user */}
                <div className="rounded p-3" style={{
                  backgroundColor: 'var(--bg-base)',
                  border: '1.5px solid var(--accent)'
                }}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold truncate" style={{
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-ui)'
                      }}>
                        {user?.username}
                      </span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0" style={{
                        backgroundColor: 'rgba(242, 183, 5, 0.12)',
                        border: '1px solid var(--accent)',
                        color: 'var(--accent)',
                        fontFamily: 'var(--font-ui)'
                      }}>
                        YOU
                      </span>
                    </div>
                    <span className="text-xs font-bold shrink-0" style={{
                      color: 'var(--accent)',
                      fontFamily: 'var(--font-mono)'
                    }}>
                      {Math.round(myStats.progress)}%
                    </span>
                  </div>

                  <div className="w-full h-2.5 rounded-full overflow-hidden mb-2" style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border)'
                  }}>
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${myStats.progress}%`,
                        backgroundColor: 'var(--accent)'
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs" style={{
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--text-muted)'
                  }}>
                    <span style={{ color: 'var(--accent)', fontWeight: '600' }}>{myStats.wpm} WPM</span>
                    <span>{myStats.accuracy}% ACC</span>
                  </div>

                  {finished && (
                    <div className="mt-2 text-xs font-semibold flex items-center gap-1" style={{
                      color: 'var(--accent)',
                      fontFamily: 'var(--font-ui)'
                    }}>
                      <CheckCircle2 size={13} />
                      <span>Finished!</span>
                    </div>
                  )}
                </div>

                {/* Other players */}
                {players.filter(p => p.userId !== user?.id && p.userId !== user?._id).length > 0 ? (
                  players.filter(p => p.userId !== user?.id && p.userId !== user?._id).map((player, index) => {
                    const isOpponentFinished = finishedPlayers.current.has(player.userId);
                    return (
                      <div key={player.userId || index} className="rounded p-3" style={{
                        backgroundColor: 'var(--bg-base)',
                        border: '1px solid var(--border)'
                      }}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium truncate max-w-[140px]" style={{
                            color: 'var(--text-primary)',
                            fontFamily: 'var(--font-ui)'
                          }}>
                            {player.username}
                          </span>
                          <span className="text-xs font-bold" style={{
                            color: 'var(--text-primary)',
                            fontFamily: 'var(--font-mono)'
                          }}>
                            {Math.round(player.progress || 0)}%
                          </span>
                        </div>

                        <div className="w-full h-2 rounded-full overflow-hidden mb-2" style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border)'
                        }}>
                          <div
                            className="h-full transition-all duration-300"
                            style={{
                              width: `${player.progress || 0}%`,
                              backgroundColor: 'var(--text-muted)'
                            }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-xs" style={{
                          fontFamily: 'var(--font-mono)',
                          color: 'var(--text-muted)'
                        }}>
                          <span>{player.wpm || 0} WPM</span>
                          <span>{player.accuracy || 100}% ACC</span>
                        </div>

                        {isOpponentFinished && (
                          <div className="mt-1.5 text-xs font-semibold flex items-center gap-1" style={{
                            color: 'var(--accent)',
                            fontFamily: 'var(--font-ui)'
                          }}>
                            <CheckCircle2 size={12} />
                            <span>Finished!</span>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-6 text-xs" style={{
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    Waiting for other racers...
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        .mp-game-input:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        .mp-game-input:focus {
          border-color: var(--accent) !important;
          background-color: var(--bg-surface) !important;
        }

        .mp-game-input::-webkit-scrollbar,
        .mp-game-passage::-webkit-scrollbar {
          width: 8px;
        }

        .mp-game-input::-webkit-scrollbar-track,
        .mp-game-passage::-webkit-scrollbar-track {
          background: var(--bg-base);
          border-radius: 4px;
        }

        .mp-game-input::-webkit-scrollbar-thumb,
        .mp-game-passage::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 4px;
        }

        .mp-game-input::-webkit-scrollbar-thumb:hover,
        .mp-game-passage::-webkit-scrollbar-thumb:hover {
          background: var(--text-muted);
        }
      `}</style>
    </DashboardLayout>
  );
}

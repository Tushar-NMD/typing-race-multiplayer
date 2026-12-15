import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import ResultChart from '../components/ResultChart';
import { useSettings } from '../context/SettingsContext';
import { matchService } from '../services/matchService';
import { getRandomParagraph } from '../utils/typingParagraphs';
import { Clock, Flame, Target, AlertCircle, RotateCcw, LayoutDashboard, Trophy } from 'lucide-react';

export default function PracticeGame() {
  const navigate = useNavigate();
  const location = useLocation();
  const { playTypingSound } = useSettings();
  const settings = location.state || { time: 60, difficulty: 'medium', language: 'english' };
  const [sampleText, setSampleText] = useState(() => {
    if (settings.customText && settings.customText.trim()) {
      return settings.customText.trim();
    }
    return getRandomParagraph(settings.language, settings.time);
  });

  const [timeLeft, setTimeLeft] = useState(settings.time);
  const [input, setInput] = useState('');
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [mistakes, setMistakes] = useState(0);
  const [chartData, setChartData] = useState({ time: [], wpm: [], raw: [] });
  const inputRef = useRef(null);

  const statsRef = useRef({ wpm: 0, accuracy: 100, mistakes: 0 });
  useEffect(() => {
    statsRef.current = { wpm, accuracy, mistakes };
  }, [wpm, accuracy, mistakes]);

  useEffect(() => {
    if (started && timeLeft > 0 && !finished) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
        setChartData(prev => ({
          time: [...prev.time, `${settings.time - timeLeft + 1}s`],
          wpm: [...prev.wpm, statsRef.current.wpm],
          raw: [...prev.raw, statsRef.current.accuracy]
        }));
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !finished) {
      setFinished(true);
      matchService.savePracticeResult({
        wpm: statsRef.current.wpm,
        accuracy: statsRef.current.accuracy,
        mistakes: statsRef.current.mistakes
      }).catch(err => console.error("Failed to save practice result:", err));
    }
  }, [started, timeLeft, finished, settings.time]);

  useEffect(() => {
    if (input.length > 0) {
      const words = input.trim().split(/\s+/).length;
      const minutes = (settings.time - timeLeft) / 60;
      const calculatedWpm = minutes > 0 ? Math.round(words / minutes) : 0;
      setWpm(calculatedWpm);

      let correct = 0;
      for (let i = 0; i < input.length; i++) {
        if (input[i] === sampleText[i]) correct++;
      }
      const calculatedAccuracy = Math.round((correct / input.length) * 100);
      setAccuracy(calculatedAccuracy);
      setMistakes(input.length - correct);
    }
  }, [input, timeLeft, settings.time, sampleText]);

  const handleInputChange = (e) => {
    if (!started) setStarted(true);
    if (e.target.value.length > input.length) {
      playTypingSound();
    }
    setInput(e.target.value);
  };

  const handleRestart = () => {
    setTimeLeft(settings.time);
    setInput('');
    setStarted(false);
    setFinished(false);
    setWpm(0);
    setAccuracy(100);
    setMistakes(0);
    setChartData({ time: [], wpm: [], raw: [] });
    if (settings.customText && settings.customText.trim()) {
      setSampleText(settings.customText.trim());
    } else {
      setSampleText(getRandomParagraph(settings.language, settings.time));
    }
  };

  if (finished) {
    return (
      <DashboardLayout>
        <div className="p-6" style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}>
          {/* Header */}
          <div className="mb-5">
            <h1 className="text-3xl font-semibold mb-2" style={{ 
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-ui)'
            }}>
              Practice Complete
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Your performance has been saved
            </p>
          </div>

          {/* Results Container */}
          {/* <div style={{ maxWidth: '880px' }}> */}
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
                  <Flame size={14} style={{ color: 'var(--accent)' }} />
                  <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                    Speed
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
                  <AlertCircle size={14} style={{ color: 'var(--error)' }} />
                  <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                    Mistakes
                  </span>
                </div>
                <div className="text-3xl font-bold mb-1" style={{ 
                  color: 'var(--error)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  {mistakes}
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Errors</div>
              </div>

              <div className="panel text-center" style={{ padding: '20px', borderWidth: '1.5px' }}>
                <div className="flex items-center justify-center gap-1.5 mb-2">
                  <Clock size={14} style={{ color: 'var(--text-primary)' }} />
                  <span className="text-xs font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                    Duration
                  </span>
                </div>
                <div className="text-3xl font-bold mb-1" style={{ 
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  {settings.time}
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

            {/* Action Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                onClick={handleRestart}
                className="btn-primary flex items-center justify-center gap-2 practice-game-btn"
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
                <span>Restart Practice</span>
              </button>

              <button
                onClick={() => navigate('/dashboard')}
                className="btn-secondary flex items-center justify-center gap-2 practice-game-btn-secondary"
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
        {/* </div> */}
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6" style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}>
        {/* Header */}
        <div className="mb-5">
          <h1 className="text-3xl font-semibold mb-2" style={{ 
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-ui)'
          }}>
            Practice Session
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Type the text below as fast and accurately as you can
          </p>
        </div>

        {/* Game Container - Full Width */}
        <div>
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
                {timeLeft}s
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
              {sampleText.split('').map((char, index) => {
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
                    {char}
                  </span>
                );
              })}
              {input.length === sampleText.length && (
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
          </div>

          {/* Input Area */}
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            disabled={finished}
            placeholder="Start typing to begin..."
            className="input-field w-full resize-none practice-game-input"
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
        .practice-game-input:focus-visible,
        .practice-game-btn:focus-visible,
        .practice-game-btn-secondary:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        /* Hover States */
        .practice-game-btn:hover:not(:disabled) {
          background-color: var(--accent-hover) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(242, 183, 5, 0.3);
        }

        .practice-game-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .practice-game-btn-secondary:hover:not(:disabled) {
          background-color: var(--bg-base) !important;
          border-color: var(--text-muted) !important;
        }

        /* Input Focus */
        .practice-game-input:focus {
          border-color: var(--accent) !important;
          background-color: var(--bg-surface) !important;
        }

        /* Custom Scrollbar for Input */
        .practice-game-input::-webkit-scrollbar {
          width: 8px;
        }

        .practice-game-input::-webkit-scrollbar-track {
          background: var(--bg-base);
          border-radius: 4px;
        }

        .practice-game-input::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 4px;
        }

        .practice-game-input::-webkit-scrollbar-thumb:hover {
          background: var(--text-muted);
        }

        /* Responsive Adjustments */
        @media (max-width: 768px) {
          .practice-game-btn,
          .practice-game-btn-secondary {
            height: 48px !important;
            font-size: 14px !important;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}

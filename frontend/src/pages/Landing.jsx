import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { RotateCcw, Eye, EyeOff } from 'lucide-react';
import Navbar from '../components/Navbar';
import ResultChart from '../components/ResultChart';
import { useAuth } from '../context/AuthContext';
import { getRandomParagraph, calculateWPM, calculateAccuracy } from '../utils/typingParagraphs';

const KEYBOARD_LAYOUT = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm']
];

export default function Landing() {
  const { openAuthModal, isAuthenticated, authModal } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Auto-trigger auth modal
  useEffect(() => {
    const authParam = searchParams.get('auth');
    if (authParam === 'login' || authParam === 'signup') {
      openAuthModal(authParam);
      searchParams.delete('auth');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, openAuthModal, setSearchParams]);

  // Test state
  const [mode, setMode] = useState('time');
  const [duration, setDuration] = useState(30);
  const [sampleText, setSampleText] = useState(() => getRandomParagraph('english', 30));
  const [userInput, setUserInput] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [mistakes, setMistakes] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [pressedKey, setPressedKey] = useState(null);
  const [wrongKey, setWrongKey] = useState(null);
  const [keyboardVisible, setKeyboardVisible] = useState(true);
  const [chartData, setChartData] = useState({ time: [], wpm: [], raw: [] });
  const inputRef = useRef(null);
  const textContainerRef = useRef(null);
  const startTimeRef = useRef(null);
  const statsRef = useRef({ correct: 0, total: 0, wpm: 0, accuracy: 100, mistakes: 0 });

  // Auto-focus
  useEffect(() => {
    if (!authModal?.isOpen) {
      inputRef.current?.focus();
    }
  }, [authModal?.isOpen]);

  // Click anywhere to focus
  useEffect(() => {
    const handleClick = (e) => {
      if (authModal?.isOpen) return;
      if (
        !e.target.closest('.navbar') &&
        !e.target.closest('[role="dialog"]') &&
        !e.target.closest('button, a, input, textarea, select, label')
      ) {
        inputRef.current?.focus();
      }
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [authModal?.isOpen]);

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (document.activeElement !== inputRef.current) return;
      
      if (e.key === 'Tab') {
        e.preventDefault();
        handleReset();
        return;
      }

      const key = e.key.toLowerCase();
      if (key.length === 1 || key === ' ') {
        setPressedKey(key);
        
        if (userInput.length < sampleText.length) {
          const expectedChar = sampleText[userInput.length];
          if (key !== expectedChar) {
            setWrongKey(key);
            setTimeout(() => setWrongKey(null), 300);
          }
        }
      }
    };

    const handleKeyUp = (e) => {
      const key = e.key.toLowerCase();
      if (key.length === 1 || key === ' ') {
        setPressedKey(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [userInput, sampleText]);

  // Timer and real-time WPM + chart tracking (does NOT reset on keystrokes)
  useEffect(() => {
    if (!startTime || isComplete) return;

    const timer = setInterval(() => {
      const elapsed = Math.max(Math.floor((Date.now() - startTime) / 1000), 1);
      const remaining = Math.max(duration - elapsed, 0);
      const liveWpm = calculateWPM(statsRef.current.correct, elapsed);

      statsRef.current.wpm = liveWpm;
      setWpm(liveWpm);
      setTimeLeft(remaining);

      setChartData(prev => ({
        time: [...prev.time, `${elapsed}s`],
        wpm: [...prev.wpm, liveWpm],
        raw: [...prev.raw, statsRef.current.accuracy]
      }));

      if (remaining <= 0) {
        setIsComplete(true);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime, isComplete, duration]);

  // Handle scrolling (responsive to actual container width & font size)
  useEffect(() => {
    if (!textContainerRef.current) return;

    const computed = window.getComputedStyle(textContainerRef.current);
    const fontSize = parseFloat(computed.fontSize) || 28;
    const lineHeight = parseFloat(computed.lineHeight) || fontSize * 1.6;
    const containerWidth = textContainerRef.current.clientWidth || 320;
    const textBeforeCursor = sampleText.substring(0, userInput.length);

    const tempSpan = document.createElement('span');
    tempSpan.style.font = computed.font || `${fontSize}px "JetBrains Mono", monospace`;
    tempSpan.style.lineHeight = computed.lineHeight || '1.6';
    tempSpan.style.position = 'absolute';
    tempSpan.style.visibility = 'hidden';
    tempSpan.style.whiteSpace = 'pre-wrap';
    tempSpan.style.wordBreak = 'break-word';
    tempSpan.style.width = `${containerWidth}px`;
    tempSpan.textContent = textBeforeCursor;
    document.body.appendChild(tempSpan);

    const cursorHeight = tempSpan.offsetHeight;
    document.body.removeChild(tempSpan);

    const currentLine = Math.floor(cursorHeight / lineHeight);

    if (currentLine >= 2) {
      setScrollOffset((currentLine - 1) * lineHeight);
    } else {
      setScrollOffset(0);
    }
  }, [userInput, sampleText]);

  const handleInputChange = (e) => {
    if (isComplete) return;
    const value = e.target.value;

    if (value.length > sampleText.length) {
      return;
    }

    let activeStart = startTimeRef.current;
    if (!activeStart && value.length > 0) {
      activeStart = Date.now();
      startTimeRef.current = activeStart;
      setStartTime(activeStart);
      setChartData({ time: [], wpm: [], raw: [] });
    }

    setUserInput(value);

    if (value.length === 0) {
      statsRef.current = { correct: 0, total: 0, wpm: 0, accuracy: 100, mistakes: 0 };
      setWpm(0);
      setAccuracy(100);
      setMistakes(0);
      return;
    }

    let correct = 0;
    let errorCount = 0;
    for (let i = 0; i < value.length; i++) {
      if (value[i] === sampleText[i]) {
        correct++;
      } else {
        errorCount++;
      }
    }

    const elapsedSec = activeStart ? Math.max((Date.now() - activeStart) / 1000, 1) : 1;
    const currentWpm = calculateWPM(correct, elapsedSec);
    const currentAccuracy = calculateAccuracy(correct, value.length);

    statsRef.current = {
      correct,
      total: value.length,
      wpm: currentWpm,
      accuracy: currentAccuracy,
      mistakes: errorCount
    };

    setWpm(currentWpm);
    setAccuracy(currentAccuracy);
    setMistakes(errorCount);

    if (value.length >= sampleText.length) {
      const finalSec = Math.max(Math.round((Date.now() - activeStart) / 1000), 1);
      setChartData(prev => {
        const label = `${finalSec}s`;
        if (prev.time[prev.time.length - 1] === label) {
          return prev;
        }
        return {
          time: [...prev.time, label],
          wpm: [...prev.wpm, currentWpm],
          raw: [...prev.raw, currentAccuracy]
        };
      });
      setIsComplete(true);
    }
  };

  const handleReset = (targetDuration = duration) => {
    setUserInput('');
    startTimeRef.current = null;
    statsRef.current = { correct: 0, total: 0, wpm: 0, accuracy: 100, mistakes: 0 };
    setStartTime(null);
    setTimeLeft(targetDuration);
    setWpm(0);
    setAccuracy(100);
    setMistakes(0);
    setIsComplete(false);
    setScrollOffset(0);
    setChartData({ time: [], wpm: [], raw: [] });
    setSampleText(getRandomParagraph('english', targetDuration));
    inputRef.current?.focus();
  };

  const handleDurationChange = (newDuration) => {
    setDuration(newDuration);
    handleReset(newDuration);
  };

  const getNextExpectedKey = () => {
    if (userInput.length < sampleText.length) {
      return sampleText[userInput.length].toLowerCase();
    }
    return null;
  };

  const nextKey = getNextExpectedKey();
  const isTyping = startTime && !isComplete;

  // Render words with proper spaces
  const renderText = () => {
    const words = sampleText.split(' ');
    let charIndex = 0;
    
    return words.map((word, wordIndex) => {
      const wordStart = charIndex;
      
      const wordChars = word.split('').map((char, i) => {
        const globalIndex = wordStart + i;
        let color = 'var(--text-untyped)';
        
        if (globalIndex < userInput.length) {
          if (userInput[globalIndex] === char) {
            color = 'var(--text-primary)';
          } else {
            color = 'var(--error)';
          }
        }
        
        const isCursor = globalIndex === userInput.length;
        
        return (
          <span 
            key={i}
            style={{
              color,
              position: 'relative',
              borderLeft: isCursor ? '2px solid var(--accent)' : 'none',
              paddingLeft: isCursor ? '2px' : '0'
            }}
          >
            {char}
          </span>
        );
      });
      
      charIndex += word.length;
      
      // Space character
      if (wordIndex < words.length - 1) {
        const spaceIndex = charIndex;
        let spaceColor = 'var(--text-untyped)';
        
        if (spaceIndex < userInput.length) {
          if (userInput[spaceIndex] === ' ') {
            spaceColor = 'var(--text-primary)';
          } else {
            spaceColor = 'var(--error)';
          }
        }
        
        const isSpaceCursor = spaceIndex === userInput.length;
        
        charIndex += 1; // increment for space
        
        return (
          <span key={wordIndex} style={{ display: 'inline-block' }}>
            {wordChars}
            <span
              style={{
                color: spaceColor,
                position: 'relative',
                borderLeft: isSpaceCursor ? '2px solid var(--accent)' : 'none',
                paddingLeft: isSpaceCursor ? '2px' : '0'
              }}
            >
              {' '}
            </span>
          </span>
        );
      }
      
      return <span key={wordIndex} style={{ display: 'inline-block' }}>{wordChars}</span>;
    });
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100vh' }}>
      <div style={{ opacity: isTyping ? 0.3 : 1, transition: 'opacity 0.3s' }}>
        <Navbar />
      </div>

      <main 
        className="px-4 sm:px-6 py-6 sm:py-8"
        style={{ 
          marginTop: '64px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'calc(100vh - 64px)'
        }}
      >
        <div style={{ maxWidth: '1000px', width: '100%' }}>
          {/* Mode Bar */}
          <div 
            className="px-4 py-3 sm:px-6 mb-6 sm:mb-8 flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-6"
            style={{ 
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-panel)',
              opacity: isTyping ? 0.3 : 1,
              transition: 'opacity 0.3s'
            }}
          >
            {/* Mode selector */}
            <div className="flex items-center gap-2 sm:gap-4">
              {['time', 'words', 'quote'].map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: mode === m ? 'var(--accent)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontFamily: 'var(--font-ui)',
                    padding: '4px 8px',
                    transition: 'color 0.1s'
                  }}
                >
                  {m}
                </button>
              ))}
            </div>

            <div className="hidden sm:block" style={{ width: '1px', height: '20px', backgroundColor: 'var(--border)' }} />

            {/* Duration options */}
            <div className="flex items-center gap-2 sm:gap-3">
              {[15, 30, 60, 120].map(d => (
                <button
                  key={d}
                  onClick={() => handleDurationChange(d)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: duration === d ? 'var(--accent)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontFamily: 'var(--font-ui)',
                    padding: '4px 8px',
                    transition: 'color 0.1s'
                  }}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Stats (shown once typing starts) */}
          {isTyping && (
            <div className="flex flex-wrap gap-4 sm:gap-6 justify-center mb-4 text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              <div>
                <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '18px' }}>{wpm}</span> wpm
              </div>
              <div>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '18px' }}>{accuracy}%</span> accuracy
              </div>
              <div>
                <span style={{ color: timeLeft <= 10 ? 'var(--error)' : 'var(--text-primary)', fontWeight: 600, fontSize: '18px' }}>{timeLeft}s</span>
              </div>
            </div>
          )}

          {/* Typing Area or Results */}
          {!isComplete ? (
            <div onClick={() => inputRef.current?.focus()} className="relative mb-4" style={{ cursor: 'text' }}>
              <div
                style={{
                  height: '4.8em',
                  fontSize: 'clamp(18px, 4.5vw, 28px)',
                  lineHeight: '1.6',
                  overflow: 'hidden',
                  position: 'relative'
                }}
              >
                <div 
                  ref={textContainerRef}
                  style={{ 
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'inherit',
                    lineHeight: '1.6',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    transform: `translateY(-${scrollOffset}px)`,
                    transition: 'transform 0.2s ease-out'
                  }}
                >
                  {renderText()}
                </div>
              </div>

              <input
                ref={inputRef}
                type="text"
                value={userInput}
                onChange={handleInputChange}
                style={{ 
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  opacity: 0,
                  cursor: 'text'
                }}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
                aria-label="Typing test input"
              />
            </div>
          ) : (
            /* Results */
            <div className="mb-8 text-center">
              <div className="flex flex-wrap gap-6 sm:gap-12 justify-center mb-6">
                <div>
                  <div className="text-xs sm:text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>wpm</div>
                  <div className="text-4xl sm:text-6xl font-medium" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>{wpm}</div>
                </div>
                <div>
                  <div className="text-xs sm:text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>accuracy</div>
                  <div className="text-4xl sm:text-6xl font-medium" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>{accuracy}%</div>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3 sm:gap-6 justify-center text-sm sm:text-base mb-6" style={{ color: 'var(--text-muted)' }}>
                <div><span style={{ color: 'var(--text-primary)' }}>mistakes:</span> {mistakes}</div>
                <div><span style={{ color: 'var(--text-primary)' }}>characters:</span> {userInput.length - mistakes}/{mistakes}</div>
                <div><span style={{ color: 'var(--text-primary)' }}>time:</span> {duration}s</div>
              </div>

              {/* Real-time WPM & Accuracy Graph */}
              {chartData.time.length > 0 && (
                <div className="panel text-left p-4 sm:p-6" style={{ maxWidth: '720px', margin: '0 auto 32px', borderWidth: '1.5px' }}>
                  <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-ui)' }}>
                    Performance Over Time
                  </h3>
                  <ResultChart
                    className="h-52 sm:h-64"
                    data={{
                      series1Name: 'WPM',
                      series2Name: 'Accuracy (%)',
                      time: chartData.time,
                      wpm: chartData.wpm,
                      raw: chartData.raw
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Restart button */}
          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <button onClick={() => handleReset()} className="btn-icon" style={{ width: '40px', height: '40px' }}>
              <RotateCcw size={20} />
            </button>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '8px' }}>
              Tab to restart
            </div>
          </div>

          {/* Keyboard */}
          {keyboardVisible && (
            <div 
              style={{ 
                marginTop: '32px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px'
              }}
              className="keyboard-container"
            >
              {KEYBOARD_LAYOUT.map((row, rowIndex) => (
                <div key={rowIndex} style={{ display: 'flex', gap: '6px' }}>
                  {row.map(key => {
                    const isPressed = pressedKey === key;
                    const isWrong = wrongKey === key;
                    const isNext = nextKey === key && !isComplete;
                    
                    return (
                      <div
                        key={key}
                        style={{
                          width: '40px',
                          height: '40px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: isPressed ? 'var(--accent)' : (isWrong ? 'var(--error)' : 'var(--bg-surface)'),
                          color: (isPressed || isWrong) ? 'var(--bg-base)' : 'var(--text-primary)',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: 500,
                          fontFamily: 'var(--font-ui)',
                          textTransform: 'uppercase',
                          transition: 'all 0.05s ease',
                          outline: isNext ? '1px solid var(--accent)' : 'none',
                          outlineOffset: isNext ? '2px' : '0'
                        }}
                      >
                        {key}
                      </div>
                    );
                  })}
                </div>
              ))}
              {/* Spacebar */}
              <div style={{ display: 'flex', gap: '6px' }}>
                <div
                  style={{
                    width: '280px',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: pressedKey === ' ' ? 'var(--accent)' : (wrongKey === ' ' ? 'var(--error)' : 'var(--bg-surface)'),
                    color: (pressedKey === ' ' || wrongKey === ' ') ? 'var(--bg-base)' : 'var(--text-primary)',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: 500,
                    fontFamily: 'var(--font-ui)',
                    transition: 'all 0.05s ease',
                    outline: nextKey === ' ' && !isComplete ? '1px solid var(--accent)' : 'none',
                    outlineOffset: nextKey === ' ' ? '2px' : '0'
                  }}
                >
                  SPACE
                </div>
              </div>
              
              {/* Keyboard toggle */}
              <button 
                onClick={() => setKeyboardVisible(false)}
                className="btn-icon"
                style={{ marginTop: '8px' }}
              >
                <EyeOff size={16} />
              </button>
            </div>
          )}

          {!keyboardVisible && (
            <div style={{ textAlign: 'center', marginTop: '32px' }}>
              <button onClick={() => setKeyboardVisible(true)} className="btn-icon">
                <Eye size={16} />
              </button>
            </div>
          )}

          {/* Live WPM Graph while typing */}
          {!isComplete && isTyping && chartData.time.length >= 2 && (
            <div className="panel p-4 sm:p-5" style={{ maxWidth: '720px', margin: '24px auto 0', borderWidth: '1.5px' }}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                  Live Speed & Accuracy
                </span>
                <span className="text-xs" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
                  Real-time
                </span>
              </div>
              <ResultChart
                className="h-44"
                data={{
                  series1Name: 'WPM',
                  series2Name: 'Accuracy (%)',
                  time: chartData.time,
                  wpm: chartData.wpm,
                  raw: chartData.raw
                }}
              />
            </div>
          )}

          {/* Footer */}
          <footer className="mt-8 sm:mt-12 text-center text-sm pb-6">
            <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
              <Link to="/leaderboard" className="link landing-footer-link" style={{ fontFamily: 'var(--font-ui)' }}>Leaderboard</Link>
              <Link to="/about" className="link landing-footer-link" style={{ fontFamily: 'var(--font-ui)' }}>About</Link>
              {isAuthenticated ? (
                <>
                  <Link to="/ai-practice" className="link landing-footer-link" style={{ fontFamily: 'var(--font-ui)' }}>Ghost Mode</Link>
                  <Link to="/multiplayer" className="link landing-footer-link" style={{ fontFamily: 'var(--font-ui)' }}>Multiplayer</Link>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signup')}
                    className="link landing-footer-link"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'var(--font-ui)' }}
                  >
                    Ghost Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signup')}
                    className="link landing-footer-link"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'var(--font-ui)' }}
                  >
                    Multiplayer
                  </button>
                </>
              )}
            </div>
          </footer>
        </div>
      </main>

      <style>{`
        .landing-footer-link {
          color: var(--text-muted) !important;
          text-decoration: none !important;
          transition: color 0.15s ease;
        }

        .landing-footer-link:hover {
          color: var(--accent) !important;
        }

        @media (max-width: 768px) {
          .keyboard-container {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

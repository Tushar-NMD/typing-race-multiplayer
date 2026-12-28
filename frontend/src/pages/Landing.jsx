import { useState, useEffect, useRef, useMemo } from 'react';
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
  const [fallingWords, setFallingWords] = useState([]);
  const inputRef = useRef(null);
  const textContainerRef = useRef(null);
  const startTimeRef = useRef(null);
  const statsRef = useRef({ correct: 0, total: 0, wpm: 0, accuracy: 100, mistakes: 0 });
  const lastCompletedWordIndexRef = useRef(-1);
  const fallTimersRef = useRef([]);

  const wordMeta = useMemo(() => {
    const words = sampleText.split(' ');
    let offset = 0;
    return words.map((word, idx) => {
      const start = offset;
      const end = offset + word.length;
      const completeAt = idx < words.length - 1 ? end + 1 : end;
      offset = end + 1;
      return { word, idx, start, end, completeAt };
    });
  }, [sampleText]);

  useEffect(() => {
    return () => {
      fallTimersRef.current.forEach(clearTimeout);
    };
  }, []);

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

  // Handle scrolling (responsive to actual container width, font size, & viewport resizes)
  useEffect(() => {
    const updateScrollOffset = () => {
      if (!textContainerRef.current) return;

      const computed = window.getComputedStyle(textContainerRef.current);
      const fontSize = parseFloat(computed.fontSize) || 28;
      const lineHeight = parseFloat(computed.lineHeight) || fontSize * 1.6;
      const containerWidth = textContainerRef.current.clientWidth || 300;
      const textBeforeCursor = sampleText.substring(0, userInput.length);

      const tempSpan = document.createElement('span');
      tempSpan.style.font = computed.font || `${fontSize}px "JetBrains Mono", monospace`;
      tempSpan.style.lineHeight = computed.lineHeight || '1.6';
      tempSpan.style.position = 'absolute';
      tempSpan.style.visibility = 'hidden';
      tempSpan.style.whiteSpace = 'pre-wrap';
      tempSpan.style.wordBreak = 'normal';
      tempSpan.style.width = `${containerWidth}px`;
      tempSpan.style.display = 'block';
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
    };

    updateScrollOffset();
    window.addEventListener('resize', updateScrollOffset);
    return () => window.removeEventListener('resize', updateScrollOffset);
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

    // Trigger falling word animation when user completes a word
    const newlyCompleted = [];
    for (let i = lastCompletedWordIndexRef.current + 1; i < wordMeta.length; i++) {
      if (value.length >= wordMeta[i].completeAt) {
        newlyCompleted.push(wordMeta[i]);
      } else {
        break;
      }
    }

    if (newlyCompleted.length > 0) {
      lastCompletedWordIndexRef.current = newlyCompleted[newlyCompleted.length - 1].idx;
      const containerEl = textContainerRef.current;
      const cRect = containerEl?.getBoundingClientRect();

      const spawned = newlyCompleted.map((meta) => {
        const typedWord = value.slice(meta.start, meta.end);
        const wordIsCorrect = typedWord === meta.word;
        const wordEl = containerEl?.querySelector(`[data-word-index="${meta.idx}"]`);
        let xPercent = 50;

        if (cRect && wordEl && cRect.width > 0) {
          const wRect = wordEl.getBoundingClientRect();
          const rawPct = ((wRect.left + wRect.width / 2 - cRect.left) / cRect.width) * 100;
          xPercent = Math.min(86, Math.max(14, rawPct));
        }

        return {
          id: `${meta.idx}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          word: meta.word,
          isCorrect: wordIsCorrect,
          xPercent,
          driftX: Math.round((Math.random() - 0.5) * 32),
          tilt: Number(((Math.random() - 0.5) * 12).toFixed(1))
        };
      });

      setFallingWords((prev) => [...prev, ...spawned].slice(-18));

      spawned.forEach((item) => {
        const timerId = setTimeout(() => {
          setFallingWords((prev) => prev.filter((w) => w.id !== item.id));
          fallTimersRef.current = fallTimersRef.current.filter((id) => id !== timerId);
        }, 1250);
        fallTimersRef.current.push(timerId);
      });
    }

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
    fallTimersRef.current.forEach(clearTimeout);
    fallTimersRef.current = [];
    lastCompletedWordIndexRef.current = -1;
    setFallingWords([]);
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
      const meta = wordMeta[wordIndex];
      const isWordDropped = meta ? userInput.length >= meta.completeAt : false;
      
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
              position: 'relative'
            }}
          >
            {isCursor && (
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '-1px',
                  top: '0.14em',
                  bottom: '0.14em',
                  width: '2px',
                  backgroundColor: 'var(--accent)',
                  pointerEvents: 'none'
                }}
              />
            )}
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
          <span
            key={wordIndex}
            data-word-index={wordIndex}
            style={{
              display: 'inline',
              opacity: isWordDropped ? 0.38 : 1,
              transform: isWordDropped ? 'translateY(3px)' : 'translateY(0)',
              transition: 'opacity 0.25s ease, transform 0.25s ease'
            }}
          >
            {wordChars}
            <span
              style={{
                color: spaceColor,
                position: 'relative'
              }}
            >
              {isSpaceCursor && (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '-1px',
                    top: '0.14em',
                    bottom: '0.14em',
                    width: '2px',
                    backgroundColor: 'var(--accent)',
                    pointerEvents: 'none'
                  }}
                />
              )}
              {' '}
            </span>
          </span>
        );
      }
      
      return (
        <span
          key={wordIndex}
          data-word-index={wordIndex}
          style={{
            display: 'inline',
            opacity: isWordDropped ? 0.38 : 1,
            transform: isWordDropped ? 'translateY(3px)' : 'translateY(0)',
            transition: 'opacity 0.25s ease, transform 0.25s ease'
          }}
        >
          {wordChars}
        </span>
      );
    });
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100dvh', overflowX: 'hidden' }}>
      <div style={{ opacity: isTyping ? 0.3 : 1, transition: 'opacity 0.3s' }}>
        <Navbar />
      </div>

      <main
        className="px-4 sm:px-6 pt-18 pb-5 sm:pt-24 sm:pb-8 flex flex-col items-center justify-between sm:justify-center min-h-[100dvh] sm:min-h-screen"
        style={{ paddingTop: '72px' }}
      >
        <div className="w-full flex-1 sm:flex-initial flex flex-col justify-between sm:block" style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div>
            {/* Mode Bar */}
            <div
              className="w-full px-2 py-2 sm:px-6 sm:py-3 mb-5 sm:mb-8 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 sm:gap-6 rounded-xl sm:rounded-[var(--radius-panel)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                opacity: isTyping ? 0.3 : 1,
                transition: 'opacity 0.3s'
              }}
            >
              {/* Mode selector */}
              <div className="grid grid-cols-3 sm:flex items-center w-full sm:w-auto sm:gap-4">
                {['time', 'words', 'quote'].map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className="text-sm px-2 py-1.5 sm:py-1 text-center capitalize sm:lowercase transition-colors"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: mode === m ? 'var(--accent)' : 'var(--text-muted)',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-ui)',
                      fontWeight: mode === m ? 600 : 500
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <div className="w-full h-px sm:w-px sm:h-5" style={{ backgroundColor: 'var(--border)' }} />

              {/* Duration options */}
              <div className="grid grid-cols-4 sm:flex items-center w-full sm:w-auto sm:gap-3">
                {[15, 30, 60, 120].map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleDurationChange(d)}
                    className="text-sm px-2 py-1.5 sm:py-1 text-center whitespace-nowrap transition-colors"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: duration === d ? 'var(--accent)' : 'var(--text-muted)',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: duration === d ? 600 : 500
                    }}
                  >
                    {d}s
                  </button>
                ))}
              </div>
            </div>

            {/* Stats (shown once typing starts) */}
            {isTyping && (
              <div className="flex flex-wrap gap-4 sm:gap-6 justify-center mb-3 sm:mb-4 text-xs sm:text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                <div>
                  <span className="text-base sm:text-lg font-semibold" style={{ color: 'var(--accent)' }}>{wpm}</span> wpm
                </div>
                <div>
                  <span className="text-base sm:text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{accuracy}%</span> accuracy
                </div>
                <div>
                  <span className="text-base sm:text-lg font-semibold" style={{ color: timeLeft <= 10 ? 'var(--error)' : 'var(--text-primary)' }}>{timeLeft}s</span>
                </div>
              </div>
            )}

            {/* Typing Area or Results */}
            {!isComplete ? (
              <div className="mb-3 sm:mb-4">
                {!isTyping && userInput.length === 0 && (
                  <p
                    className="md:hidden text-center text-xs mb-4"
                    style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}
                  >
                    Tap to start typing
                  </p>
                )}

                <div
                  onClick={() => inputRef.current?.focus()}
                  className="relative"
                  style={{ cursor: 'text' }}
                >
                  <div
                    style={{
                      height: '4.8em',
                      fontSize: 'clamp(17px, 4.4vw, 28px)',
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
                        wordBreak: 'normal',
                        overflowWrap: 'break-word',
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
                    onFocus={() => {
                      if (window.innerWidth < 768) {
                        setTimeout(() => {
                          textContainerRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                        }, 150);
                      }
                    }}
                    style={{ 
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      opacity: 0,
                      fontSize: '16px',
                      cursor: 'text'
                    }}
                    inputMode="text"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck="false"
                    aria-label="Typing test input"
                  />
                </div>

                {/* Falling Words Downside Stage */}
                <div
                  aria-hidden="true"
                  className={`relative overflow-hidden pointer-events-none select-none transition-all duration-300 ${
                    isTyping || fallingWords.length > 0 ? 'h-16 sm:h-24 mt-2' : 'h-0 mt-0'
                  }`}
                  style={{
                    maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 60%, rgba(0,0,0,0) 100%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 60%, rgba(0,0,0,0) 100%)'
                  }}
                >
                  {(isTyping || fallingWords.length > 0) && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: '8%',
                        right: '8%',
                        height: '1px',
                        background: 'linear-gradient(90deg, transparent, rgba(242, 183, 5, 0.35), transparent)'
                      }}
                    />
                  )}

                  {fallingWords.map((item) => (
                    <span
                      key={item.id}
                      className="falling-word-token"
                      style={{
                        left: `${item.xPercent}%`,
                        '--drift-x': `${item.driftX}px`,
                        '--tilt': `${item.tilt}deg`,
                        color: item.isCorrect ? 'var(--accent)' : 'var(--error)',
                        backgroundColor: item.isCorrect ? 'rgba(242, 183, 5, 0.14)' : 'rgba(229, 98, 106, 0.14)',
                        border: `1px solid ${item.isCorrect ? 'rgba(242, 183, 5, 0.45)' : 'rgba(229, 98, 106, 0.45)'}`,
                        boxShadow: item.isCorrect
                          ? '0 6px 18px rgba(242, 183, 5, 0.18)'
                          : '0 6px 18px rgba(229, 98, 106, 0.18)'
                      }}
                    >
                      {item.word}
                    </span>
                  ))}
                </div>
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
            <div className="flex flex-col items-center justify-center my-4">
              <button
                type="button"
                onClick={() => handleReset()}
                className="btn-icon w-11 h-11 flex items-center justify-center rounded"
                aria-label="Restart test"
              >
                <RotateCcw size={20} />
              </button>
              <div className="hidden md:block text-xs mt-1" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                Tab to restart
              </div>
              <div className="md:hidden text-xs mt-1" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                Restart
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
              <div className="hidden md:block text-center mt-8">
                <button onClick={() => setKeyboardVisible(true)} className="btn-icon" aria-label="Show keyboard">
                  <Eye size={16} />
                </button>
              </div>
            )}

            {/* Live WPM Graph while typing */}
            {!isComplete && isTyping && chartData.time.length >= 2 && (
              <div className="panel w-full overflow-hidden p-4 sm:p-5" style={{ maxWidth: '720px', margin: '24px auto 0', borderWidth: '1.5px' }}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-ui)' }}>
                    Live Speed & Accuracy
                  </span>
                  <span className="text-xs" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
                    Real-time
                  </span>
                </div>
                <ResultChart
                  className="h-40 sm:h-48"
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

          {/* Footer */}
          <footer className="mt-6 sm:mt-12 pt-4 sm:pt-0 border-t sm:border-t-0 text-center pb-2 sm:pb-6" style={{ borderColor: 'var(--border)' }}>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-2.5 sm:gap-6 w-full sm:w-auto text-sm">
              <Link to="/leaderboard" className="link landing-footer-link landing-footer-card" style={{ fontFamily: 'var(--font-ui)' }}>Leaderboard</Link>
              <Link to="/about" className="link landing-footer-link landing-footer-card" style={{ fontFamily: 'var(--font-ui)' }}>About</Link>
              {isAuthenticated ? (
                <>
                  <Link to="/ai-practice" className="link landing-footer-link landing-footer-card" style={{ fontFamily: 'var(--font-ui)' }}>Ghost Mode</Link>
                  <Link to="/multiplayer" className="link landing-footer-link landing-footer-card" style={{ fontFamily: 'var(--font-ui)' }}>Multiplayer</Link>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signup')}
                    className="link landing-footer-link landing-footer-card"
                    style={{ cursor: 'pointer', fontFamily: 'var(--font-ui)' }}
                  >
                    Ghost Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signup')}
                    className="link landing-footer-link landing-footer-card"
                    style={{ cursor: 'pointer', fontFamily: 'var(--font-ui)' }}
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
          transition: color 0.15s ease, border-color 0.15s ease, background-color 0.15s ease;
        }

        .landing-footer-link:hover {
          color: var(--accent) !important;
        }

        .landing-footer-card {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 11px 12px;
          border-radius: 10px;
          background-color: var(--bg-surface);
          border: 1px solid var(--border);
          color: var(--text-primary) !important;
          font-weight: 500;
        }

        .landing-footer-card:hover {
          border-color: var(--accent);
          background-color: rgba(242, 183, 5, 0.08);
        }

        @media (min-width: 640px) {
          .landing-footer-card {
            display: inline-block;
            padding: 0;
            border-radius: 0;
            background-color: transparent !important;
            border: none !important;
            color: var(--text-muted) !important;
            font-weight: 400;
          }
        }

        .falling-word-token {
          position: absolute;
          top: 4px;
          padding: 3px 10px;
          border-radius: 6px;
          font-family: var(--font-mono);
          font-size: clamp(12px, 2.8vw, 15px);
          font-weight: 600;
          white-space: nowrap;
          will-change: transform, opacity;
          animation: wordCascadeDown 1.22s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }

        @keyframes wordCascadeDown {
          0% {
            opacity: 0;
            transform: translate(-50%, -10px) scale(1.1) rotate(0deg);
          }
          14% {
            opacity: 1;
            transform: translate(-50%, 6px) scale(1) rotate(calc(var(--tilt) * 0.3));
          }
          65% {
            opacity: 0.85;
            transform: translate(calc(-50% + var(--drift-x) * 0.65), 54px) scale(0.95) rotate(calc(var(--tilt) * 0.8));
          }
          100% {
            opacity: 0;
            transform: translate(calc(-50% + var(--drift-x)), 92px) scale(0.86) rotate(var(--tilt));
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .falling-word-token {
            animation-duration: 0.4s;
          }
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

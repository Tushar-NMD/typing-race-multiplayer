import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { Play, ChevronDown, ChevronUp } from 'lucide-react';

export default function Practice() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    difficulty: 'medium',
    time: 60,
    language: 'english',
    customText: ''
  });
  const [showCustomText, setShowCustomText] = useState(false);

  const handleStart = () => {
    navigate('/practice/game', { state: settings });
  };

  const difficultyLevels = [
    { id: 'easy', label: 'Easy', desc: 'Common words' },
    { id: 'medium', label: 'Medium', desc: 'Standard text' },
    { id: 'hard', label: 'Hard', desc: 'Complex text' }
  ];

  const timeOptions = [15, 30, 60, 120];
  
  const hasCustomText = settings.customText.trim().length > 0;

  return (
    <DashboardLayout>
      <div className="p-6" style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}>
        {/* Header */}
        <div className="mb-5">
          <h1 className="text-3xl font-semibold mb-2" style={{ 
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-ui)'
          }}>
            Practice Mode
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Configure your practice session
          </p>
        </div>

        {/* Settings Panel - Full Width */}
        <div>
          <div className="panel" style={{ 
            padding: '32px',
            borderWidth: '1.5px'
          }}>
            {/* Difficulty */}
            <div className="mb-5">
              <label className="block text-sm font-medium mb-3" style={{ 
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                Difficulty Level
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {difficultyLevels.map((diff) => {
                  const isSelected = settings.difficulty === diff.id;
                  return (
                    <button
                      key={diff.id}
                      onClick={() => !hasCustomText && setSettings({ ...settings, difficulty: diff.id })}
                      disabled={hasCustomText}
                      className="p-4 rounded text-center transition-all practice-btn"
                      style={{
                        backgroundColor: isSelected ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
                        borderWidth: '1.5px',
                        borderStyle: 'solid',
                        borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                        color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                        opacity: hasCustomText ? '0.4' : '1',
                        cursor: hasCustomText ? 'not-allowed' : 'pointer',
                        fontFamily: 'var(--font-ui)'
                      }}
                    >
                      <div className="font-semibold text-sm mb-1">{diff.label}</div>
                      <div className="text-xs" style={{ 
                        color: isSelected ? 'var(--accent)' : 'var(--text-muted)',
                        opacity: '0.9'
                      }}>
                        {diff.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Duration and Language - Side by Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
              {/* Duration */}
              <div>
                <label className="block text-sm font-medium mb-3" style={{ 
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  Duration
                </label>
                <div className="flex rounded overflow-hidden" style={{
                  borderWidth: '1.5px',
                  borderStyle: 'solid',
                  borderColor: 'var(--border)'
                }}>
                  {timeOptions.map((t, index) => {
                    const isSelected = settings.time === t;
                    return (
                      <button
                        key={t}
                        onClick={() => setSettings({ ...settings, time: t })}
                        className="flex-1 py-2.5 text-center text-sm font-medium transition-all practice-btn"
                        style={{
                          backgroundColor: isSelected ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
                          color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                          borderRight: index < timeOptions.length - 1 ? '1.5px solid var(--border)' : 'none',
                          fontFamily: 'var(--font-ui)'
                        }}
                      >
                        {t}s
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Language */}
              <div>
                <label className="block text-sm font-medium mb-3" style={{ 
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  Language
                </label>
                <select
                  value={settings.language}
                  onChange={(e) => !hasCustomText && setSettings({ ...settings, language: e.target.value })}
                  disabled={hasCustomText}
                  className="input-field w-full practice-select"
                  style={{
                    height: '44px',
                    borderWidth: '1.5px',
                    opacity: hasCustomText ? '0.4' : '1',
                    cursor: hasCustomText ? 'not-allowed' : 'pointer',
                    fontFamily: 'var(--font-ui)'
                  }}
                >
                  <option value="english">English</option>
                  <option value="spanish">Spanish</option>
                  <option value="french">French</option>
                  <option value="german">German</option>
                </select>
              </div>
            </div>

            {/* Custom Text Toggle */}
            <div className="mb-5">
              <button
                onClick={() => setShowCustomText(!showCustomText)}
                className="flex items-center gap-2 text-sm font-medium transition-colors practice-toggle"
                style={{ 
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-ui)'
                }}
              >
                {showCustomText ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                <span>Add custom text (optional)</span>
              </button>
              
              {showCustomText && (
                <div className="mt-3">
                  <textarea
                    value={settings.customText}
                    onChange={(e) => setSettings({ ...settings, customText: e.target.value })}
                    placeholder="Enter your own text to practice..."
                    rows={4}
                    className="input-field w-full resize-none practice-textarea"
                    style={{
                      borderWidth: '1.5px',
                      fontFamily: 'var(--font-ui)'
                    }}
                  />
                  {hasCustomText && (
                    <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                      Custom text overrides difficulty and language settings
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Start Button */}
            <button
              onClick={handleStart}
              className="btn-primary w-full flex items-center justify-center gap-2 practice-start-btn"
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
              <Play size={18} />
              <span>Start Practice</span>
            </button>
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        /* Keyboard Focus States */
        .practice-btn:focus-visible,
        .practice-select:focus-visible,
        .practice-textarea:focus-visible,
        .practice-toggle:focus-visible,
        .practice-start-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        /* Hover States */
        .practice-btn:not(:disabled):hover {
          background-color: rgba(242, 183, 5, 0.08) !important;
          border-color: var(--accent) !important;
        }

        .practice-toggle:hover {
          color: var(--text-primary) !important;
        }

        .practice-start-btn:hover:not(:disabled) {
          background-color: var(--accent-hover) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(242, 183, 5, 0.3);
        }

        .practice-start-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        /* Custom Scrollbar for Textarea */
        .practice-textarea::-webkit-scrollbar {
          width: 8px;
        }

        .practice-textarea::-webkit-scrollbar-track {
          background: var(--bg-base);
          border-radius: 4px;
        }

        .practice-textarea::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 4px;
        }

        .practice-textarea::-webkit-scrollbar-thumb:hover {
          background: var(--text-muted);
        }

        /* Select Arrow Styling */
        .practice-select {
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23A6A9AE' d='M6 9L1.5 4.5h9z'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 12px center;
          padding-right: 36px;
          appearance: none;
        }

        /* Responsive Adjustments */
        @media (max-width: 768px) {
          .practice-start-btn {
            height: 48px !important;
            font-size: 14px !important;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}

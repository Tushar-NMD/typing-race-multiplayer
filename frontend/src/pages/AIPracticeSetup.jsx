import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { Bot, Play } from 'lucide-react';

export default function AIPracticeSetup() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    topic: 'sci-fi',
    difficulty: 'medium',
    botSpeed: 'adaptive'
  });

  const handleStart = () => {
    navigate('/ai-practice/game', { state: settings });
  };

  const topics = [
    { id: 'sci-fi', label: 'Sci-Fi', desc: 'Space exploration themes' },
    { id: 'cyberpunk', label: 'Cyberpunk', desc: 'Tech and neon futures' },
    { id: 'coding history', label: 'Code History', desc: 'Programming pioneers' },
    { id: 'fantasy', label: 'Fantasy', desc: 'Mythical adventures' },
  ];

  const lengths = [
    { id: 'easy', label: 'Easy', words: '15-25 words' },
    { id: 'medium', label: 'Medium', words: '30-40 words' },
    { id: 'hard', label: 'Hard', words: '50-65 words' },
  ];

  const aiModes = [
    { id: 'adaptive', label: 'Adaptive', desc: 'Matches your speed' },
    { id: 'fixed-60', label: 'Fixed 60 WPM', desc: 'Steady pace' },
  ];

  return (
    <DashboardLayout>
      <div className="p-6" style={{ minHeight: '100vh', backgroundColor: 'var(--bg-base)' }}>
        {/* Header */}
        <div className="mb-5">
          <h1 className="text-3xl font-semibold mb-2" style={{ 
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-ui)'
          }}>
            Ghost AI Race
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Race against an AI opponent that adapts to your speed
          </p>
        </div>

        {/* Settings Panel - Full Width */}
        <div>
          <div className="panel" style={{ 
            padding: '32px',
            borderWidth: '1.5px'
          }}>
            {/* Topic */}
            <div className="mb-5">
              <label className="block text-sm font-medium mb-3" style={{ 
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-ui)'
              }}>
                Topic
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {topics.map((topic) => {
                  const isSelected = settings.topic === topic.id;
                  return (
                    <button
                      key={topic.id}
                      onClick={() => setSettings({ ...settings, topic: topic.id })}
                      className="p-4 rounded text-center transition-all ai-practice-btn"
                      style={{
                        backgroundColor: isSelected ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
                        borderWidth: '1.5px',
                        borderStyle: 'solid',
                        borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                        color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                        cursor: 'pointer',
                        fontFamily: 'var(--font-ui)'
                      }}
                    >
                      <div className="font-semibold text-sm mb-1">{topic.label}</div>
                      <div className="text-xs" style={{ 
                        color: isSelected ? 'var(--accent)' : 'var(--text-muted)',
                        opacity: '0.9'
                      }}>
                        {topic.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Length and AI Mode - Side by Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
              {/* Length */}
              <div>
                <label className="block text-sm font-medium mb-3" style={{ 
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  Length
                </label>
                <div className="space-y-2">
                  {lengths.map((len) => {
                    const isSelected = settings.difficulty === len.id;
                    return (
                      <button
                        key={len.id}
                        onClick={() => setSettings({ ...settings, difficulty: len.id })}
                        className="w-full p-3 rounded text-left transition-all ai-practice-btn"
                        style={{
                          backgroundColor: isSelected ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
                          borderWidth: '1.5px',
                          borderStyle: 'solid',
                          borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                          color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                          cursor: 'pointer',
                          fontFamily: 'var(--font-ui)'
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm">{len.label}</span>
                          <span className="text-xs" style={{ 
                            color: isSelected ? 'var(--accent)' : 'var(--text-muted)',
                            opacity: '0.9'
                          }}>
                            {len.words}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* AI Mode */}
              <div>
                <label className="block text-sm font-medium mb-3" style={{ 
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  AI Mode
                </label>
                <div className="space-y-2">
                  {aiModes.map((mode) => {
                    const isSelected = settings.botSpeed === mode.id;
                    return (
                      <button
                        key={mode.id}
                        onClick={() => setSettings({ ...settings, botSpeed: mode.id })}
                        className="w-full p-3 rounded text-left transition-all ai-practice-btn"
                        style={{
                          backgroundColor: isSelected ? 'rgba(242, 183, 5, 0.12)' : 'transparent',
                          borderWidth: '1.5px',
                          borderStyle: 'solid',
                          borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                          color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                          cursor: 'pointer',
                          fontFamily: 'var(--font-ui)'
                        }}
                      >
                        <div className="font-semibold text-sm mb-0.5">{mode.label}</div>
                        <div className="text-xs" style={{ 
                          color: isSelected ? 'var(--accent)' : 'var(--text-muted)',
                          opacity: '0.9'
                        }}>
                          {mode.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Start Button */}
            <button
              onClick={handleStart}
              className="btn-primary w-full flex items-center justify-center gap-2 ai-practice-start-btn"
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
              <span>Start AI Race</span>
            </button>
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        /* Keyboard Focus States */
        .ai-practice-btn:focus-visible,
        .ai-practice-start-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        /* Hover States */
        .ai-practice-btn:hover {
          background-color: rgba(242, 183, 5, 0.08) !important;
          border-color: var(--accent) !important;
        }

        .ai-practice-start-btn:hover:not(:disabled) {
          background-color: var(--accent-hover) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(242, 183, 5, 0.3);
        }

        .ai-practice-start-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        /* Responsive Adjustments */
        @media (max-width: 768px) {
          .ai-practice-start-btn {
            height: 48px !important;
            font-size: 14px !important;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}

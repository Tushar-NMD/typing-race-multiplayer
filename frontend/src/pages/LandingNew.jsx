import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Zap, Bot, Globe, Trophy, Shield, Activity, ArrowRight, Play,
  Keyboard, Target, TrendingUp, Crown, Medal, Flame
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingNew() {
  const { openAuthModal, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [typedText, setTypedText] = useState('The quick brown fox jumps over the lazy dog');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [wpm, setWpm] = useState(0);

  // Simulated typing animation
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % (typedText.length + 20));
      setWpm(Math.floor(60 + Math.random() * 80));
    }, 200);
    return () => clearInterval(interval);
  }, [typedText.length]);

  const handleProtectedAction = (path) => {
    if (isAuthenticated) {
      navigate(path);
    } else {
      openAuthModal('login');
    }
  };

  const stats = [
    { icon: Zap, label: 'Socket Latency', value: '<4ms', color: 'text-accent' },
    { icon: Bot, label: 'Ghost AI Engine', value: 'Dynamic', color: 'text-primary' },
    { icon: Flame, label: 'Top Speed Today', value: '184 WPM', color: 'text-hot' },
    { icon: Shield, label: 'Anti-Cheat', value: '99.98%', color: 'text-accent' },
  ];

  const leaderboard = [
    { rank: 1, name: 'KinesisMaster', wpm: 184, flag: '🇺🇸', badge: '👑' },
    { rank: 2, name: 'VoidStriker', wpm: 176, flag: '🇯🇵', badge: '⚡' },
    { rank: 3, name: 'CyberTypist_99', wpm: 169, flag: '🇩🇪', badge: '🔥' },
  ];

  return (
    <div className="min-h-screen bg-bg-base text-text font-mono relative overflow-hidden">
      {/* Animated Background Layers */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        {/* Base Gradient Glows */}
        <div className="absolute top-[10%] left-[5%] w-[600px] h-[600px] rounded-full bg-primary/20 blur-[150px]" />
        <div className="absolute bottom-[10%] right-[5%] w-[500px] h-[500px] rounded-full bg-accent/15 blur-[150px]" />
        
        {/* Perspective Grid */}
        <div 
          className="absolute inset-0 perspective-grid opacity-30"
          style={{ 
            transform: 'perspective(1000px) rotateX(60deg) translateZ(-200px)',
            animation: 'grid-move 20s linear infinite'
          }}
        />
        
        {/* Floating Keys */}
        <div className="absolute top-[20%] right-[15%] glass-strong w-16 h-16 rounded-gaming flex items-center justify-center text-2xl font-display font-bold text-primary animate-float opacity-30">
          W
        </div>
        <div className="absolute top-[60%] left-[10%] glass-strong w-16 h-16 rounded-gaming flex items-center justify-center text-2xl font-display font-bold text-accent animate-float opacity-30" style={{ animationDelay: '1s' }}>
          A
        </div>
        <div className="absolute bottom-[25%] right-[25%] glass-strong w-16 h-16 rounded-gaming flex items-center justify-center text-2xl font-display font-bold text-hot animate-float opacity-30" style={{ animationDelay: '2s' }}>
          D
        </div>
        
        {/* Noise Overlay */}
        <div className="absolute inset-0 noise-overlay pointer-events-none" />
        
        {/* Scanline */}
        <div className="absolute inset-0 scanline pointer-events-none" />
      </div>

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-strong">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <Keyboard size={28} className="text-primary" />
              <span className="text-2xl font-display font-bold tracking-wider text-gradient">
                TYPEVERSE
              </span>
            </div>

            {/* Nav Links */}
            <div className="hidden md:flex items-center gap-8">
              <a href="/" className="font-display text-sm uppercase tracking-wider text-text-muted hover:text-text transition-colors relative group">
                Home
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-gaming group-hover:w-full transition-all duration-300" />
              </a>
              <a href="/leaderboard" className="font-display text-sm uppercase tracking-wider text-text-muted hover:text-text transition-colors relative group">
                Leaderboard
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-gaming group-hover:w-full transition-all duration-300" />
              </a>
              <a href="/about" className="font-display text-sm uppercase tracking-wider text-text-muted hover:text-text transition-colors relative group">
                About
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-gaming group-hover:w-full transition-all duration-300" />
              </a>
            </div>

            {/* Auth Buttons */}
            <div className="flex items-center gap-3">
              {!isAuthenticated ? (
                <>
                  <button
                    onClick={() => openAuthModal('login')}
                    className="px-4 py-2 font-display text-sm uppercase tracking-wider text-text-muted hover:text-text transition-colors"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => openAuthModal('signup')}
                    className="px-6 py-2 rounded-gaming bg-gradient-gaming font-display text-sm uppercase font-bold tracking-wider btn-glow"
                  >
                    Get Started
                  </button>
                </>
              ) : (
                <button
                  onClick={() => navigate('/dashboard')}
                  className="px-6 py-2 rounded-gaming bg-gradient-gaming font-display text-sm uppercase font-bold tracking-wider btn-glow"
                >
                  Dashboard
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Badge */}
          <div className="flex justify-center mb-8 animate-in fade-in slide-in-from-top duration-500">
            <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full glass-strong neon-border">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-accent shadow-glow-accent" />
              </span>
              <span className="font-display text-sm uppercase tracking-wider">
                TYPEVERSE 2.0 <span className="text-text-muted">|</span> <span className="text-accent">Zero-Lag Socket Engine</span>
              </span>
            </div>
          </div>

          {/* Hero Title */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-black uppercase text-center mb-6 leading-tight animate-in fade-in slide-in-from-bottom duration-700">
            THE <span className="text-gradient">APEX ARENA</span><br />
            FOR EXTREME TYPISTS
          </h1>

          {/* Subtitle */}
          <p className="text-center text-text-muted text-lg sm:text-xl max-w-3xl mx-auto mb-12 font-mono animate-in fade-in slide-in-from-bottom duration-700" style={{ animationDelay: '0.2s' }}>
            Duel against our <span className="text-primary font-bold">self-tuning Ghost AI</span>, conquer <span className="text-accent font-bold">zero-latency</span> global multiplayer rooms,
            and stream per-keystroke telemetry at <span className="text-accent font-bold">120 FPS</span>.
          </p>

          {/* CTA Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-8 animate-in fade-in slide-in-from-bottom duration-700" style={{ animationDelay: '0.3s' }}>
            {/* Ghost AI Card */}
            <button
              onClick={() => handleProtectedAction('/ai-practice')}
              className="group relative p-8 rounded-gaming glass-strong neon-border hover:scale-[1.02] transition-all duration-300 text-left cursor-pointer overflow-hidden"
            >
              {/* Hover glow effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/0 group-hover:from-primary/10 group-hover:to-primary/5 transition-all duration-300" />
              
              <div className="relative z-10">
                <div className="absolute top-4 right-4 px-3 py-1 rounded-full glass text-xs font-display uppercase tracking-wider text-primary border border-primary/30">
                  SOLO
                </div>
                <Bot size={40} className="text-primary mb-4 group-hover:scale-110 transition-transform" />
                <h3 className="text-2xl font-display font-bold uppercase mb-2">Duel Ghost AI</h3>
                <p className="text-text-muted text-sm mb-4 leading-relaxed">
                  Self-tuning neural bot matching your speed. Zero hesitation, instant recovery on complex punctuation.
                </p>
                <div className="flex items-center gap-2 text-primary font-display text-sm uppercase tracking-wider">
                  Launch Solo <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </button>

            {/* Multiplayer Card */}
            <button
              onClick={() => handleProtectedAction('/multiplayer')}
              className="group relative p-8 rounded-gaming glass-strong neon-border hover:scale-[1.02] transition-all duration-300 text-left cursor-pointer overflow-hidden"
            >
              {/* Hover glow effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-accent/0 to-accent/0 group-hover:from-accent/10 group-hover:to-accent/5 transition-all duration-300" />
              
              <div className="relative z-10">
                <div className="absolute top-4 right-4 px-3 py-1 rounded-full glass text-xs font-display uppercase tracking-wider border border-accent/30">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
                    </span>
                    <span className="text-accent">LIVE</span>
                  </span>
                </div>
                <Globe size={40} className="text-accent mb-4 group-hover:scale-110 transition-transform" />
                <h3 className="text-2xl font-display font-bold uppercase mb-2">Multiplayer Race</h3>
                <p className="text-text-muted text-sm mb-4 leading-relaxed">
                  Create or join rooms with zero dropped frame netcode. Race friends globally in real-time.
                </p>
                <div className="flex items-center gap-2 text-accent font-display text-sm uppercase tracking-wider">
                  Join Arena <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </button>
          </div>

          {/* Feature Chips */}
          <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom duration-700" style={{ animationDelay: '0.4s' }}>
            <div className="px-4 py-2.5 rounded-full glass-strong text-sm font-mono flex items-center gap-2 border border-primary/20 hover:border-primary/40 transition-colors">
              <Target size={16} className="text-primary" />
              <span>AI Fault-Tracking & Targeted Practice</span>
            </div>
            <div className="px-4 py-2.5 rounded-full glass-strong text-sm font-mono flex items-center gap-2 border border-accent/20 hover:border-accent/40 transition-colors">
              <Trophy size={16} className="text-accent" />
              <span>Create Custom Rooms & Race Friends</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  className="p-6 rounded-gaming glass-strong neon-border text-center"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <Icon size={32} className={`${stat.color} mx-auto mb-3`} />
                  <div className="text-3xl font-display font-black mb-1">{stat.value}</div>
                  <div className="text-xs font-display uppercase tracking-wider text-text-muted">
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Typing Preview */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="p-8 rounded-gaming glass-strong neon-border">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-display font-bold uppercase">Live Preview</h3>
              <div className="flex items-center gap-2">
                <Activity size={16} className="text-accent animate-pulse" />
                <span className="font-display text-accent">{wpm} WPM</span>
              </div>
            </div>
            <div className="font-mono text-lg leading-relaxed">
              {typedText.split('').map((char, index) => {
                let className = 'text-text-muted';
                if (index < currentIndex) {
                  className = Math.random() > 0.9 ? 'text-hot' : 'text-accent';
                } else if (index === currentIndex) {
                  className = 'text-text animate-pulse';
                }
                return (
                  <span key={index} className={className}>
                    {char}
                    {index === currentIndex && <span className="inline-block w-0.5 h-6 bg-primary ml-0.5" />}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Mini Leaderboard */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-display font-black uppercase mb-2">
              <span className="text-gradient">Global</span> Hall of Fame
            </h2>
            <p className="text-text-muted font-mono">Live rankings updated every second</p>
          </div>
          <div className="space-y-4">
            {leaderboard.map((player) => (
              <div
                key={player.rank}
                className="flex items-center gap-6 p-6 rounded-gaming glass-strong neon-border hover:scale-[1.02] transition-transform"
              >
                <div className={`text-4xl font-display font-black ${
                  player.rank === 1 ? 'text-gradient' : 'text-text-muted'
                }`}>
                  #{player.rank}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg font-display font-bold">{player.name}</span>
                    <span>{player.flag}</span>
                    <span>{player.badge}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm font-mono text-text-muted">
                    <span>{player.wpm} WPM</span>
                  </div>
                </div>
                {player.rank === 1 && <Crown size={32} className="text-primary animate-pulse" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-[rgba(139,92,246,0.25)]">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Keyboard size={24} className="text-primary" />
            <span className="text-xl font-display font-bold tracking-wider text-gradient">
              TYPEVERSE
            </span>
          </div>
          <p className="text-text-muted text-sm font-mono mb-4">
            The competitive esports arena for extreme typists
          </p>
          <div className="flex items-center justify-center gap-6 text-text-muted">
            <a href="#" className="hover:text-primary transition-colors">Twitter</a>
            <a href="#" className="hover:text-primary transition-colors">Discord</a>
            <a href="#" className="hover:text-primary transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

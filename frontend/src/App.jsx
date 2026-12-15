import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Practice from './pages/Practice';
import PracticeGame from './pages/PracticeGame';
import AIPracticeSetup from './pages/AIPracticeSetup';
import AIGame from './pages/AIGame';
import Multiplayer from './pages/Multiplayer';
import WaitingRoom from './pages/WaitingRoom';
import MultiplayerGame from './pages/MultiplayerGame';
import Leaderboard from './pages/Leaderboard';
import History from './pages/History';
import Profile from './pages/Profile';
import Friends from './pages/Friends';
import Settings from './pages/Settings';
import About from './pages/About';
import ProtectedRoute from './components/ProtectedRoute';
import NotificationContainer from './components/NotificationContainer';
import AuthModal from './components/AuthModal';

const GlobalBackground = () => (
  <>
    {/* Professional dark background - minimal, intentional */}
    <div className="fixed inset-0 -z-10" style={{ backgroundColor: '#010409' }}>
      {/* Subtle vignette for depth */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, rgba(1,4,9,0.8) 100%)',
        }}
      />
    </div>
  </>
);

function App() {
  return (
    <Router>
      <div className="min-h-screen" style={{ color: 'var(--text-medium)' }}>
        <GlobalBackground />
        <NotificationContainer />
        <AuthModal />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Navigate to="/?auth=login" replace />} />
          <Route path="/signin" element={<Navigate to="/?auth=login" replace />} />
          <Route path="/signup" element={<Navigate to="/?auth=signup" replace />} />
          <Route path="/register" element={<Navigate to="/?auth=signup" replace />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          
          {/* Protected Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/practice" element={<ProtectedRoute><Practice /></ProtectedRoute>} />
          <Route path="/practice/game" element={<ProtectedRoute><PracticeGame /></ProtectedRoute>} />
          <Route path="/ai-practice" element={<ProtectedRoute><AIPracticeSetup /></ProtectedRoute>} />
          <Route path="/ai-practice/game" element={<ProtectedRoute><AIGame /></ProtectedRoute>} />
          <Route path="/multiplayer" element={<ProtectedRoute><Multiplayer /></ProtectedRoute>} />
          <Route path="/multiplayer/waiting" element={<ProtectedRoute><WaitingRoom /></ProtectedRoute>} />
          <Route path="/multiplayer/game" element={<ProtectedRoute><MultiplayerGame /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/friends" element={<ProtectedRoute><Friends /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore, useAppStore } from './stores';

// Layout
import { DashboardLayout } from './components/layout/DashboardLayout';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { ResumePage } from './pages/ResumePage';
import { JobAnalyzerPage } from './pages/JobAnalyzerPage';
import { InterviewPage } from './pages/InterviewPage';
import { CodingPage } from './pages/CodingPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ChatPage } from './pages/ChatPage';
import { CommunicationPage } from './pages/CommunicationPage';

// Auth Guard Component
function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { theme } = useAppStore();

  return (
    <div className={`min-h-screen ${theme}`}>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={
            <div className="min-h-screen mesh-bg flex items-center justify-center px-4">
              <div className="text-center max-w-md">
                <div className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                  <span className="text-2xl">🔒</span>
                </div>
                <h2 className="text-2xl font-bold text-white mb-3">Password Reset</h2>
                <p className="text-white/50 text-sm mb-6">This feature is coming soon. Please contact support if you need to reset your password.</p>
                <a href="/login" className="btn-primary inline-flex items-center gap-2 px-6 py-3">Back to Sign In</a>
              </div>
            </div>
          } />

          {/* Protected Dashboard Routes */}
          <Route element={<RequireAuth><DashboardLayout /></RequireAuth>}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/resume" element={<ResumePage />} />
            <Route path="/job-analyzer" element={<JobAnalyzerPage />} />
            <Route path="/interview" element={<InterviewPage />} />
            <Route path="/coding" element={<CodingPage />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/communication" element={<CommunicationPage />} />
            <Route path="/resources-hub" element={<div className="flex flex-col items-center justify-center py-20 text-center"><div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.15)' }}><span className="text-2xl">📚</span></div><h2 className="text-xl font-bold text-white mb-2">Resources Hub</h2><p className="text-white/50 text-sm max-w-sm">Curated learning resources, articles, and tutorials are coming soon.</p></div>} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/settings" element={<div className="flex flex-col items-center justify-center py-20 text-center"><div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.15)' }}><span className="text-2xl">⚙️</span></div><h2 className="text-xl font-bold text-white mb-2">Settings</h2><p className="text-white/50 text-sm max-w-sm">Account settings and preferences will be available soon.</p></div>} />
            <Route path="/notifications" element={<div className="flex flex-col items-center justify-center py-20 text-center"><div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.15)' }}><span className="text-2xl">🔔</span></div><h2 className="text-xl font-bold text-white mb-2">Notifications</h2><p className="text-white/50 text-sm max-w-sm">Your notification center is coming soon.</p></div>} />
            <Route path="/admin" element={<div className="flex flex-col items-center justify-center py-20 text-center"><div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.15)' }}><span className="text-2xl">🛡️</span></div><h2 className="text-xl font-bold text-white mb-2">Admin Dashboard</h2><p className="text-white/50 text-sm max-w-sm">Administrative tools and user management are coming soon.</p></div>} />
            <Route path="/recruiter" element={<div className="flex flex-col items-center justify-center py-20 text-center"><div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.15)' }}><span className="text-2xl">👔</span></div><h2 className="text-xl font-bold text-white mb-2">Recruiter Dashboard</h2><p className="text-white/50 text-sm max-w-sm">Recruiter tools and candidate management are coming soon.</p></div>} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(15,15,26,0.95)',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.1)',
            backdropFilter: 'blur(10px)',
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
    </div>
  );
}

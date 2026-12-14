import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore, useAppStore } from './stores';
import { authService } from './services/api';
import { subscribeFirebaseAuthState } from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';

import { DashboardLayout } from './components/layout/DashboardLayout';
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
import { SettingsPage } from './pages/SettingsPage';
import { NotificationsPage } from './pages/NotificationsPage';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, authChecked } = useAuthStore();
  if (!authChecked) {
    return (
      <div className="min-h-screen mesh-bg flex items-center justify-center">
        <div className="w-7 h-7 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  const { theme } = useAppStore();
  const { setUser, setAuthChecked } = useAuthStore();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    let active = true;

    const hydrateSession = async () => {
      let sessionRestored = false;
      try {
        const res = await authService.getProfile();
        const data = res.data?.data;
        if (active && data?.user) {
          setUser(data.user, data.access_token || null);
          sessionRestored = true;
        }
      } catch {
        // No active backend session yet
      }

      const unsubscribe = subscribeFirebaseAuthState(async (firebaseUser) => {
        if (!active) return;
        if (!sessionRestored && firebaseUser && firebaseUser.emailVerified) {
          try {
            const idToken = await firebaseUser.getIdToken();
            const res = await authService.googleLogin(idToken);
            const data = res.data?.data;
            if (active && data?.user) {
              setUser(data.user, data.access_token || null);
              sessionRestored = true;
            }
          } catch {
            // Fall through to mark auth checked
          }
        }
        if (active) {
          setAuthChecked(true);
        }
      });

      return unsubscribe;
    };

    let cleanup: (() => void) | undefined;
    void hydrateSession().then((unsub) => {
      cleanup = unsub;
    });

    return () => {
      active = false;
      if (cleanup) cleanup();
    };
  }, [setUser, setAuthChecked]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen">
        <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/forgot-password"
            element={
              <div className="min-h-screen mesh-bg flex items-center justify-center px-4">
                <div className="saas-card p-8 text-center max-w-md">
                  <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--hs-text)' }}>
                    Password Reset
                  </h2>
                  <p className="text-sm mb-6" style={{ color: 'var(--hs-text-muted)' }}>
                    Contact your workspace administrator or sign in using the demo candidate account.
                  </p>
                  <a href="/login" className="btn-primary inline-flex items-center gap-2">
                    Back to Sign In
                  </a>
                </div>
              </div>
            }
          />

          <Route
            element={
              <RequireAuth>
                <DashboardLayout />
              </RequireAuth>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/resume" element={<ResumePage />} />
            <Route path="/job-analyzer" element={<JobAnalyzerPage />} />
            <Route path="/interview" element={<InterviewPage />} />
            <Route path="/coding" element={<CodingPage />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/communication" element={<CommunicationPage />} />
            <Route
              path="/resources-hub"
              element={
                <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-4">
                  {[
                    { title: 'ATS Resume Formatting Checklist', desc: 'Use single-column layouts, standard headings, and quantified impact bullets.', tag: 'Resume' },
                    { title: 'STAR Behavioral Framework', desc: 'Structure Situation, Task, Action, and measurable Result under 90 seconds.', tag: 'Interview' },
                    { title: 'System Design Trade-Off Guide', desc: 'SQL vs NoSQL, Redis caching, rate limiting, and horizontal sharding basics.', tag: 'Architecture' },
                    { title: 'NeetCode & Sliding Window Patterns', desc: 'Focus on hash maps, two pointers, BFS/DFS, and dynamic programming fundamentals.', tag: 'Coding' },
                  ].map((item) => (
                    <div key={item.title} className="saas-card p-5">
                      <span className="badge bg-indigo-500/10 text-indigo-500 mb-2">{item.tag}</span>
                      <h3 className="text-sm font-bold mb-1" style={{ color: 'var(--hs-text)' }}>
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--hs-text-muted)' }}>
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              }
            />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--hs-surface)',
            color: 'var(--hs-text)',
            border: '1px solid var(--hs-border-strong)',
          },
        }}
      />
      </div>
    </ErrorBoundary>
  );
}

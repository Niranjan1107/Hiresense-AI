import axios from 'axios';
import { useAuthStore } from '../stores';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach JWT
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// ─── Auth Service ───────────────────────────────────────────
export const authService = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),

  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),

  resetPassword: (token: string, password: string) =>
    api.post('/auth/reset-password', { token, password }),

  verifyEmail: (token: string) =>
    api.get(`/auth/verify-email/${token}`),

  getProfile: () => api.get('/auth/me'),
};

// ─── Dashboard Service ───────────────────────────────────────
export const dashboardService = {
  getStats: () => api.get('/dashboard/stats'),
  getActivities: () => api.get('/dashboard/activities'),
};

// ─── Resume Service ──────────────────────────────────────────
export const resumeService = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getResumes: () => api.get('/resume'),
  getResume: (id: string) => api.get(`/resume/${id}`),
  deleteResume: (id: string) => api.delete(`/resume/${id}`),
};

// ─── Job Description Service ─────────────────────────────────
export const jdService = {
  analyze: (data: { title: string; company?: string; text: string; resume_id?: string }) =>
    api.post('/jd/analyze', data),
  getHistory: () => api.get('/jd'),
};

// ─── Interview Service ───────────────────────────────────────
export const interviewService = {
  startSession: (data: {
    type: string;
    role: string;
    difficulty: string;
    company?: string;
    resume_id?: string;
    jd_id?: string;
  }) => api.post('/interview/start', data),

  submitAnswer: (interviewId: string, data: {
    question_id: string;
    answer_text: string;
    time_taken_seconds: number;
  }) => api.post(`/interview/${interviewId}/answer`, data),

  getNextQuestion: (interviewId: string) =>
    api.get(`/interview/${interviewId}/next-question`),

  completeInterview: (interviewId: string) =>
    api.post(`/interview/${interviewId}/complete`),

  getReport: (interviewId: string) =>
    api.get(`/interview/${interviewId}/report`),

  getHistory: () => api.get('/interview/history'),

  getInterview: (id: string) => api.get(`/interview/${id}`),
};

// ─── Coding Service ──────────────────────────────────────────
export const codingService = {
  getProblems: (filters?: { difficulty?: string; topic?: string }) =>
    api.get('/coding/problems', { params: filters }),

  getProblem: (id: string) => api.get(`/coding/problems/${id}`),

  submitCode: (data: {
    problem_id: string;
    code: string;
    language: string;
  }) => api.post('/coding/submit', data),

  analyzeCode: (data: { code: string; language: string; problem_id: string }) =>
    api.post('/coding/analyze', data),
};

// ─── Roadmap Service ─────────────────────────────────────────
export const roadmapService = {
  generate: (data: { target_role: string; experience_years: number; weak_areas: string[] }) =>
    api.post('/roadmap/generate', data),

  getRoadmap: () => api.get('/roadmap'),

  updateTask: (weekId: string, taskId: string, completed: boolean) =>
    api.put(`/roadmap/task/${taskId}`, { week_id: weekId, is_completed: completed }),

  completeWeek: (weekNumber: number) =>
    api.put(`/roadmap/week/${weekNumber}/complete`),
};

// ─── Analytics Service ───────────────────────────────────────
export const analyticsService = {
  getUserStats: () => api.get('/analytics/user'),
  getTrends: (days?: number) => api.get('/analytics/trends', { params: { days } }),
  getSkillGaps: () => api.get('/analytics/skill-gaps'),
};

// ─── Chat Service ────────────────────────────────────────────
export const chatService = {
  sendMessage: (message: string, history: { role: string; content: string }[]) =>
    api.post('/chat/message', { message, history }),

  getHistory: () => api.get('/chat/history'),
  clearHistory: () => api.delete('/chat/history'),
};

// ─── Admin Service ───────────────────────────────────────────
export const adminService = {
  getUsers: (page?: number, limit?: number) =>
    api.get('/admin/users', { params: { page, limit } }),
  updateUserRole: (userId: string, role: string) =>
    api.put(`/admin/users/${userId}/role`, { role }),
  deleteUser: (userId: string) => api.delete(`/admin/users/${userId}`),
  getStats: () => api.get('/admin/stats'),
  getAllInterviews: () => api.get('/admin/interviews'),
};

// ─── Notification Service ────────────────────────────────────
export const notificationService = {
  getAll: () => api.get('/notifications'),
  markRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

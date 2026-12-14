import axios from 'axios';
import { useAuthStore } from '../stores';

const api = axios.create({
  baseURL: '/api',
  timeout: 45000,
  withCredentials: true,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  } else if (!config.headers['Content-Type']) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export default api;

export const authService = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),

  googleLogin: (id_token: string) =>
    api.post('/auth/google', { id_token }),

  logout: () => api.post('/auth/logout'),

  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),

  getProfile: () => api.get('/auth/me'),

  updateProfile: (data: {
    name?: string;
    target_role?: string;
    experience_years?: number;
    college?: string;
    degree?: string;
    bio?: string;
  }) => api.put('/auth/profile', data),
};

export const dashboardService = {
  getStats: () => api.get('/dashboard/stats'),
  getActivities: () => api.get('/dashboard/activities'),
  getHistory: () => api.get('/dashboard/history'),
};

export const resumeService = {
  upload: (file: File, onUploadProgress?: (pct: number) => void) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/resume/upload', formData, {
      onUploadProgress: (evt) => {
        if (onUploadProgress && evt.total) {
          onUploadProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      },
    });
  },
  getResumes: () => api.get('/resume'),
  getResume: (id: string) => api.get(`/resume/${id}`),
  deleteResume: (id: string) => api.delete(`/resume/${id}`),
};

export const jdService = {
  analyze: (data: { title: string; company?: string; text: string; resume_id?: string }) =>
    api.post('/jd/analyze', data),
  getHistory: () => api.get('/jd'),
  deleteJd: (id: string) => api.delete(`/jd/${id}`),
};

export const interviewService = {
  startSession: (data: {
    type: string;
    role: string;
    difficulty: string;
    company?: string;
    resume_id?: string;
    jd_id?: string;
  }) => api.post('/interview/start', data),

  submitAnswer: (
    interviewId: string,
    data: {
      question_id: string;
      answer_text: string;
      time_taken_seconds: number;
    }
  ) => api.post(`/interview/${interviewId}/answer`, data),

  completeInterview: (interviewId: string) =>
    api.post(`/interview/${interviewId}/complete`),

  getReport: (interviewId: string) =>
    api.get(`/interview/${interviewId}/report`),

  getHistory: () => api.get('/interview/history'),

  getInterview: (id: string) => api.get(`/interview/${id}`),
};

export const codingService = {
  getProblems: (filters?: { difficulty?: string; topic?: string }) =>
    api.get('/coding/problems', { params: filters }),

  getProblem: (id: string) => api.get(`/coding/problems/${id}`),

  submitCode: (data: { problem_id: string; code: string; language: string }) =>
    api.post('/coding/submit', data),

  analyzeCode: (data: { code: string; language: string; problem_id: string }) =>
    api.post('/coding/analyze', data),
};

export const roadmapService = {
  generate: (data: { target_role: string; experience_years: number; weak_areas: string[] }) =>
    api.post('/roadmap/generate', data),

  getRoadmap: () => api.get('/roadmap'),

  updateTask: (weekId: string, taskId: string, completed: boolean) =>
    api.put(`/roadmap/task/${taskId}`, { week_id: weekId, is_completed: completed }),

  completeWeek: (weekNumber: number) =>
    api.put(`/roadmap/week/${weekNumber}/complete`),
};

export const analyticsService = {
  getUserStats: () => api.get('/analytics/user'),
  getTrends: (days?: number) => api.get('/analytics/trends', { params: { days } }),
  getSkillGaps: () => api.get('/analytics/skill-gaps'),
};

export const chatService = {
  sendMessage: (message: string, history: { role: string; content: string }[]) =>
    api.post('/chat/message', { message, history }),

  getHistory: () => api.get('/chat/history'),
  clearHistory: () => api.delete('/chat/history'),
};

export const notificationService = {
  getAll: () => api.get('/notifications'),
  markRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

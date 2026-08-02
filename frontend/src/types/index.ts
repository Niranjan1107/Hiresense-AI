// ============================================================
// HireSense AI — Shared TypeScript Types
// ============================================================

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'user' | 'admin' | 'recruiter';
  is_verified: boolean;
  xp?: number;
  level?: number;
  daily_streak?: number;
  achievements?: string[];
  created_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  bio?: string;
  phone?: string;
  location?: string;
  linkedin_url?: string;
  github_url?: string;
  target_role?: string;
  experience_years: number;
  college?: string;
  degree?: string;
  graduation_year?: number;
  completion_percentage: number;
}

export interface Resume {
  id: string;
  user_id: string;
  file_url: string;
  file_name: string;
  ats_score: number;
  quality_score: number;
  parsed_skills: string[];
  parsed_experience: ExperienceItem[];
  parsed_education: EducationItem[];
  parsed_projects: ProjectItem[];
  parsed_certifications: string[];
  missing_sections: string[];
  weak_bullets: string[];
  suggestions: ResumeSuggestion[];
  created_at: string;
}

export interface ExperienceItem {
  title: string;
  company: string;
  duration: string;
  bullets: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  year: string;
  gpa?: string;
}

export interface ProjectItem {
  name: string;
  description: string;
  tech: string[];
}

export interface ResumeSuggestion {
  type: 'critical' | 'warning' | 'improvement';
  section: string;
  message: string;
  example?: string;
}

export interface JobDescription {
  id: string;
  user_id: string;
  title: string;
  company?: string;
  raw_text: string;
  required_skills: string[];
  match_score: number;
  matching_skills: string[];
  missing_skills: string[];
  recommended_skills: string[];
  missing_keywords: string[];
  interview_readiness: number;
  created_at: string;
}

export interface Interview {
  id: string;
  user_id: string;
  type: 'technical' | 'hr' | 'coding' | 'behavioral' | 'company';
  role: string;
  company?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'pending' | 'in_progress' | 'completed';
  total_score?: number;
  duration_minutes?: number;
  questions_count: number;
  created_at: string;
  completed_at?: string;
}

export interface InterviewQuestion {
  id: string;
  interview_id: string;
  question_text: string;
  question_type: 'technical' | 'behavioral' | 'hr' | 'coding';
  topic?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  order_index: number;
}

export interface InterviewAnswer {
  id: string;
  question_id: string;
  answer_text: string;
  audio_url?: string;
  score?: number;
  feedback?: string;
  time_taken_seconds: number;
}

export interface InterviewReport {
  id: string;
  interview_id: string;
  overall_score: number;
  technical_score: number;
  communication_score: number;
  confidence_score: number;
  grammar_score: number;
  eye_contact_score: number;
  behavior_score: number;
  problem_solving_score: number;
  strengths: string[];
  weaknesses: string[];
  improvement_plan: ImprovementItem[];
  recommended_resources: Resource[];
  created_at: string;
}

export interface ImprovementItem {
  area: string;
  action: string;
  timeline: string;
}

export interface Resource {
  title: string;
  url: string;
  type: 'video' | 'article' | 'course' | 'book';
  platform: string;
}

export interface SkillGap {
  id: string;
  user_id: string;
  skill_name: string;
  current_level: number;
  required_level: number;
  category: string;
  priority: 'high' | 'medium' | 'low';
}

export interface Roadmap {
  id: string;
  user_id: string;
  title: string;
  target_role: string;
  duration_weeks: number;
  weeks: RoadmapWeek[];
  overall_completion: number;
  created_at: string;
}

export interface RoadmapWeek {
  week_number: number;
  topic: string;
  description: string;
  tasks: RoadmapTask[];
  resources: Resource[];
  is_completed: boolean;
}

export interface RoadmapTask {
  id: string;
  title: string;
  is_completed: boolean;
}

export interface ProgressData {
  date: string;
  interview_score: number;
  confidence: number;
  communication: number;
  coding_accuracy: number;
  ats_score: number;
}

export interface DashboardStats {
  profile_completion: number;
  ats_score: number;
  skill_gap_score: number;
  interview_readiness: number;
  today_practice_minutes: number;
  weekly_progress: number;
  completed_interviews: number;
  total_practice_hours: number;
  recent_activities: Activity[];
  ai_suggestions: string[];
}

export interface Activity {
  id: string;
  type: 'interview' | 'resume' | 'roadmap' | 'coding' | 'chat';
  title: string;
  description: string;
  timestamp: string;
  score?: number;
}

export interface CodingProblem {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  starter_code: Record<string, string>;
  time_limit_ms: number;
  memory_limit_mb: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  is_read: boolean;
  created_at: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}

// Auth types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirm_password: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  user: User;
}

// Interview Session State
export interface InterviewSessionState {
  interview: Interview | null;
  currentQuestion: InterviewQuestion | null;
  questionIndex: number;
  totalQuestions: number;
  answers: InterviewAnswer[];
  isRecording: boolean;
  timeRemaining: number;
  isLoading: boolean;
  status: 'setup' | 'active' | 'reviewing' | 'completed';
}

// Company data
export interface Company {
  id: string;
  name: string;
  logo: string;
  difficulty: 'medium' | 'hard' | 'very_hard';
  focus_areas: string[];
  style: string;
}

export interface JobRole {
  id: string;
  title: string;
  category: string;
  icon: string;
  required_skills: string[];
  typical_questions: number;
}

export type Theme = 'dark' | 'light';
export type Language = 'en' | 'ta';

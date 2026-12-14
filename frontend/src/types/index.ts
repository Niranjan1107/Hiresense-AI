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
  target_role?: string;
  experience_years?: number;
  college?: string;
  degree?: string;
  bio?: string;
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

export interface AtsBreakdown {
  keyword_density: number;
  format_structure: number;
  impact_statements: number;
  section_completeness: number;
  readability: number;
}

export interface BulletRewrite {
  original: string;
  improved: string;
  reason: string;
}

export interface Resume {
  id: string;
  user_id: string;
  file_url: string;
  file_name: string;
  raw_text?: string;
  page_count?: number;
  word_count?: number;
  ats_score: number;
  quality_score: number;
  ats_breakdown?: AtsBreakdown;
  parsed_skills: string[];
  parsed_experience: ExperienceItem[];
  parsed_education: EducationItem[];
  parsed_projects: ProjectItem[];
  parsed_certifications: string[];
  missing_sections: string[];
  weak_bullets: string[];
  bullet_rewrites?: BulletRewrite[];
  suggestions: ResumeSuggestion[];
  ai_enhanced?: boolean;
  ai_notice?: string;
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

export interface LearningPathItem {
  skill: string;
  priority: 'high' | 'medium' | 'low';
  estimated_hours: number;
  steps: string[];
  resources: Resource[];
}

export interface JobCompatibilityReport {
  skill_alignment: number;
  keyword_coverage: number;
  experience_fit: number;
  role_readiness: number;
  verdict: string;
  summary: string;
}

export interface JobDescription {
  id: string;
  user_id: string;
  resume_id?: string;
  resume_name?: string;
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
  ats_compatibility?: JobCompatibilityReport;
  learning_paths?: LearningPathItem[];
  ai_enhanced?: boolean;
  ai_notice?: string;
  created_at: string;
}

export interface AnalysisHistoryItem {
  id: string;
  kind: 'resume' | 'jd';
  title: string;
  subtitle: string;
  score: number;
  secondary_score: number;
  status: string;
  ai_enhanced: boolean;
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
  questions_count?: number;
  questions?: Array<{
    id: string;
    question_text: string;
    question_type: string;
    topic?: string;
    order_index: number;
  }>;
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
  user_id?: string;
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
  resumes_count?: number;
  jds_count?: number;
  recent_activities: Activity[];
  ai_suggestions: string[];
}

export interface Activity {
  id: string;
  type: 'interview' | 'resume' | 'roadmap' | 'coding' | 'chat' | 'jd';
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

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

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

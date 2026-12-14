import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

dotenv.config();

export interface DbUser {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  avatar?: string;
  role: 'user' | 'admin' | 'recruiter';
  is_verified: boolean;
  xp: number;
  level: number;
  daily_streak: number;
  target_role?: string;
  experience_years?: number;
  college?: string;
  degree?: string;
  bio?: string;
  created_at: string;
}

export interface DbResume {
  id: string;
  user_id: string;
  file_url: string;
  file_name: string;
  raw_text?: string;
  page_count?: number;
  word_count?: number;
  ats_score: number;
  quality_score: number;
  ats_breakdown?: {
    keyword_density: number;
    format_structure: number;
    impact_statements: number;
    section_completeness: number;
    readability: number;
  };
  parsed_skills: string[];
  parsed_experience: Array<{ title: string; company: string; duration: string; bullets: string[] }>;
  parsed_education: Array<{ degree: string; institution: string; year: string; gpa?: string }>;
  parsed_projects: Array<{ name: string; description: string; tech: string[] }>;
  parsed_certifications: string[];
  missing_sections: string[];
  weak_bullets: string[];
  bullet_rewrites?: Array<{ original: string; improved: string; reason: string }>;
  suggestions: Array<{ type: 'critical' | 'warning' | 'improvement'; section: string; message: string; example?: string }>;
  ai_enhanced?: boolean;
  ai_notice?: string;
  created_at: string;
}

export interface DbJobDescription {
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
  ats_compatibility?: {
    skill_alignment: number;
    keyword_coverage: number;
    experience_fit: number;
    role_readiness: number;
    verdict: string;
    summary: string;
  };
  learning_paths?: Array<{
    skill: string;
    priority: 'high' | 'medium' | 'low';
    estimated_hours: number;
    steps: string[];
    resources: Array<{ title: string; url: string; type: 'video' | 'article' | 'course' | 'book'; platform: string }>;
  }>;
  ai_enhanced?: boolean;
  ai_notice?: string;
  created_at: string;
}

export interface DbRoadmap {
  id: string;
  user_id: string;
  title: string;
  target_role: string;
  duration_weeks: number;
  overall_completion: number;
  weeks: Array<{
    week_number: number;
    topic: string;
    description: string;
    is_completed: boolean;
    tasks: Array<{ id: string; title: string; is_completed: boolean }>;
    resources: Array<{ title: string; url: string; type: 'video' | 'article' | 'course' | 'book'; platform: string }>;
  }>;
  created_at: string;
}

export interface DbInterview {
  id: string;
  user_id: string;
  type: 'technical' | 'hr' | 'coding' | 'behavioral' | 'company';
  role: string;
  company?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'pending' | 'in_progress' | 'completed';
  total_score?: number;
  questions: Array<{
    id: string;
    question_text: string;
    question_type: string;
    topic?: string;
    order_index: number;
  }>;
  answers: Array<{
    question_id: string;
    answer_text: string;
    time_taken_seconds: number;
  }>;
  report?: {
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
    improvement_plan: Array<{ area: string; action: string; timeline: string }>;
    recommended_resources: Array<{ title: string; url: string; type: 'video' | 'article' | 'course' | 'book'; platform: string }>;
    created_at: string;
  };
  created_at: string;
  completed_at?: string;
}

export interface DbChatMessage {
  id: string;
  user_id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface DbNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  is_read: boolean;
  created_at: string;
}

export interface DbActivity {
  id: string;
  type: 'interview' | 'resume' | 'roadmap' | 'coding' | 'chat' | 'jd';
  title: string;
  description: string;
  timestamp: string;
  score?: number;
}

export const memoryDb = {
  users: new Map<string, DbUser>(),
  resumes: new Map<string, DbResume>(),
  jobDescriptions: new Map<string, DbJobDescription>(),
  roadmaps: new Map<string, DbRoadmap>(),
  interviews: new Map<string, DbInterview>(),
  chatMessages: new Map<string, DbChatMessage[]>(),
  notifications: new Map<string, DbNotification[]>(),
  activities: new Map<string, DbActivity[]>(),
};

let pgPool: Pool | null = null;
let pgAvailable = false;

export function isPgConnected(): boolean {
  return pgAvailable && pgPool !== null;
}

export async function dbQuery<T = any>(text: string, params?: any[]): Promise<{ rows: T[] }> {
  if (!pgPool || !pgAvailable) {
    throw new Error('PostgreSQL not connected');
  }
  const result = await pgPool.query(text, params);
  return { rows: result.rows as T[] };
}

export function seedUserDefaults(userId: string): void {
  if (!memoryDb.roadmaps.has(`rm-${userId}`)) {
    const roadmap: DbRoadmap = {
      id: `rm-${userId}`,
      user_id: userId,
      title: 'Full-Stack & ATS Readiness Roadmap',
      target_role: 'Full-Stack Developer',
      duration_weeks: 4,
      overall_completion: 25,
      created_at: new Date().toISOString(),
      weeks: [
        {
          week_number: 1,
          topic: 'Resume Impact & Core Data Structures',
          description: 'Quantify project outcomes and strengthen arrays, trees, and hash maps.',
          is_completed: true,
          tasks: [
            { id: uuidv4(), title: 'Rewrite 3 resume bullets with measurable metrics', is_completed: true },
            { id: uuidv4(), title: 'Solve 5 sliding window & hash map problems', is_completed: true },
          ],
          resources: [
            { title: 'NeetCode 150 Practice', url: 'https://neetcode.io', type: 'course', platform: 'NeetCode' },
          ],
        },
        {
          week_number: 2,
          topic: 'TypeScript, GraphQL & Testing',
          description: 'Bridge common frontend/fullstack JD gaps with strict typing and integration tests.',
          is_completed: false,
          tasks: [
            { id: uuidv4(), title: 'Build a typed GraphQL API client with error boundaries', is_completed: true },
            { id: uuidv4(), title: 'Write unit & integration tests with Vitest/Jest', is_completed: false },
            { id: uuidv4(), title: 'Optimize React state and memoization patterns', is_completed: false },
          ],
          resources: [
            { title: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/', type: 'article', platform: 'TypeScript' },
          ],
        },
        {
          week_number: 3,
          topic: 'System Design, PostgreSQL & Caching',
          description: 'Master indexing, query optimization, Redis caching, and scalable API design.',
          is_completed: false,
          tasks: [
            { id: uuidv4(), title: 'Design a scalable URL shortener & rate limiter', is_completed: false },
            { id: uuidv4(), title: 'Practice PostgreSQL joins, EXPLAIN ANALYZE & indexes', is_completed: false },
          ],
          resources: [
            { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', type: 'article', platform: 'GitHub' },
          ],
        },
        {
          week_number: 4,
          topic: 'Docker, CI/CD & Mock Interviews',
          description: 'Containerize full-stack services and benchmark behavioral STAR stories.',
          is_completed: false,
          tasks: [
            { id: uuidv4(), title: 'Dockerize a Node.js + PostgreSQL service', is_completed: false },
            { id: uuidv4(), title: 'Complete 2 full AI mock interview sessions', is_completed: false },
          ],
          resources: [
            { title: 'Docker Get Started', url: 'https://docs.docker.com/get-started/', type: 'article', platform: 'Docker' },
          ],
        },
      ],
    };
    memoryDb.roadmaps.set(roadmap.id, roadmap);
  }

  if (!memoryDb.chatMessages.has(userId)) {
    memoryDb.chatMessages.set(userId, [
      {
        id: uuidv4(),
        user_id: userId,
        role: 'assistant',
        content:
          'Welcome to HireSense AI! Upload your PDF resume or analyze a job description, and ask me anything about ATS optimization, skill gaps, system design, or interview prep.',
        timestamp: new Date().toISOString(),
      },
    ]);
  }

  if (!memoryDb.notifications.has(userId)) {
    memoryDb.notifications.set(userId, [
      {
        id: uuidv4(),
        user_id: userId,
        title: 'Workspace Ready',
        message: 'Upload a PDF resume to generate your detailed ATS compatibility report.',
        type: 'info',
        is_read: false,
        created_at: new Date().toISOString(),
      },
    ]);
  }

  if (!memoryDb.activities.has(userId)) {
    memoryDb.activities.set(userId, []);
  }
}

function seedDemoData(): void {
  const demoId = '11111111-1111-4111-8111-111111111111';
  if (memoryDb.users.has(demoId)) return;

  const passwordHash = bcrypt.hashSync('demo123', 10);
  const demoUser: DbUser = {
    id: demoId,
    name: 'Demo Candidate',
    email: 'demo@hiresense.ai',
    password_hash: passwordHash,
    role: 'user',
    is_verified: true,
    xp: 480,
    level: 3,
    daily_streak: 5,
    target_role: 'Full-Stack Developer',
    experience_years: 2,
    college: 'Anna University',
    degree: 'B.E. Computer Science',
    bio: 'Full-stack engineer focused on TypeScript, React, Node.js, and cloud-native architecture.',
    created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
  };
  memoryDb.users.set(demoId, demoUser);

  const sampleResume: DbResume = {
    id: '22222222-2222-4222-8222-222222222222',
    user_id: demoId,
    file_url: '/uploads/Sample_FullStack_Resume.pdf',
    file_name: 'Sample_FullStack_Resume.pdf',
    page_count: 1,
    word_count: 412,
    ats_score: 78,
    quality_score: 82,
    ats_breakdown: {
      keyword_density: 76,
      format_structure: 88,
      impact_statements: 71,
      section_completeness: 84,
      readability: 81,
    },
    parsed_skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Express', 'Git', 'REST APIs', 'Tailwind CSS'],
    parsed_experience: [
      {
        title: 'Software Engineer',
        company: 'CloudScale Labs',
        duration: '2023 - Present',
        bullets: [
          'Built React and TypeScript analytics dashboards serving 18,000 monthly active users',
          'Reduced Node.js API p95 latency by 38% via PostgreSQL indexing and query batching',
        ],
      },
    ],
    parsed_education: [{ degree: 'B.E. Computer Science', institution: 'Anna University', year: '2023', gpa: '8.5' }],
    parsed_projects: [
      {
        name: 'HireSense Portfolio Tracker',
        description: 'Full-stack career analytics tracker with PDF parsing and role matching',
        tech: ['React', 'TypeScript', 'PostgreSQL'],
      },
    ],
    parsed_certifications: ['AWS Cloud Practitioner'],
    missing_sections: ['Professional Summary'],
    weak_bullets: ['Worked on various frontend features and helped team tasks'],
    bullet_rewrites: [
      {
        original: 'Worked on various frontend features and helped team tasks',
        improved: 'Engineered 6 reusable React/TypeScript dashboard modules, accelerating sprint delivery by 25%.',
        reason: 'Replaces vague verb ("Worked on") with ownership and measurable sprint impact.',
      },
    ],
    suggestions: [
      {
        type: 'critical',
        section: 'Professional Summary',
        message: 'Add a 2-sentence executive summary tailored to your target Full-Stack role.',
        example: 'Full-Stack Engineer with 2+ years shipping React, TypeScript, and PostgreSQL web platforms.',
      },
      {
        type: 'warning',
        section: 'Cloud & DevOps',
        message: 'Include Docker, CI/CD, and automated testing keywords if you have hands-on experience.',
      },
    ],
    ai_enhanced: false,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  };
  memoryDb.resumes.set(sampleResume.id, sampleResume);

  const sampleJd: DbJobDescription = {
    id: '33333333-3333-4333-8333-333333333333',
    user_id: demoId,
    resume_id: sampleResume.id,
    resume_name: sampleResume.file_name,
    title: 'Senior Full-Stack Engineer',
    company: 'Vercel',
    raw_text:
      'Seeking a Senior Full-Stack Engineer proficient in React, TypeScript, Node.js, PostgreSQL, GraphQL, Docker, AWS, and CI/CD pipelines.',
    required_skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'GraphQL', 'Docker', 'AWS', 'CI/CD'],
    match_score: 68,
    matching_skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    missing_skills: ['GraphQL', 'Docker', 'AWS', 'CI/CD'],
    recommended_skills: ['Kubernetes', 'Redis', 'Playwright'],
    missing_keywords: ['containerization', 'graphql schema', 'github actions', 'cloud deployment'],
    interview_readiness: 72,
    ats_compatibility: {
      skill_alignment: 50,
      keyword_coverage: 64,
      experience_fit: 78,
      role_readiness: 72,
      verdict: 'Moderate Match — Close 4 Key Skill Gaps',
      summary: 'Strong core React/TypeScript/Node.js overlap. Adding Docker, GraphQL, and CI/CD projects will raise ATS fit above 85%.',
    },
    learning_paths: [
      {
        skill: 'Docker',
        priority: 'high',
        estimated_hours: 10,
        steps: [
          'Write multi-stage Dockerfiles for Node.js + React builds',
          'Orchestrate local PostgreSQL + API services using Docker Compose',
        ],
        resources: [
          { title: 'Docker Curriculum', url: 'https://docker-curriculum.com/', type: 'article', platform: 'Docker' },
        ],
      },
      {
        skill: 'GraphQL',
        priority: 'medium',
        estimated_hours: 8,
        steps: [
          'Design typed schemas, queries, and mutations with Apollo or Yoga',
          'Prevent N+1 queries using DataLoader batching',
        ],
        resources: [
          { title: 'GraphQL Official Learn', url: 'https://graphql.org/learn/', type: 'article', platform: 'GraphQL.org' },
        ],
      },
    ],
    ai_enhanced: false,
    created_at: new Date(Date.now() - 86400000).toISOString(),
  };
  memoryDb.jobDescriptions.set(sampleJd.id, sampleJd);

  seedUserDefaults(demoId);
  memoryDb.activities.set(demoId, [
    {
      id: uuidv4(),
      type: 'jd',
      title: 'JD Match · Senior Full-Stack Engineer',
      description: '68% match against Sample_FullStack_Resume.pdf',
      timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
      score: 68,
    },
    {
      id: uuidv4(),
      type: 'resume',
      title: 'Resume Analyzed · Sample_FullStack_Resume.pdf',
      description: 'ATS Compatibility: 78%',
      timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
      score: 78,
    },
  ]);
}

export function recordActivity(userId: string, item: Omit<DbActivity, 'id' | 'timestamp'>): void {
  const list = memoryDb.activities.get(userId) || [];
  list.unshift({
    id: uuidv4(),
    ...item,
    timestamp: new Date().toISOString(),
  });
  memoryDb.activities.set(userId, list.slice(0, 30));
}

export function addNotification(
  userId: string,
  title: string,
  message: string,
  type: 'info' | 'success' | 'warning' | 'error' = 'info'
): void {
  const list = memoryDb.notifications.get(userId) || [];
  list.unshift({
    id: uuidv4(),
    user_id: userId,
    title,
    message,
    type,
    is_read: false,
    created_at: new Date().toISOString(),
  });
  memoryDb.notifications.set(userId, list.slice(0, 30));
}

export async function initDatabase(): Promise<void> {
  seedDemoData();

  const dbUrl = process.env.DATABASE_URL?.trim();
  if (!dbUrl) {
    console.log('DATABASE_URL not set — running with in-memory data store');
    return;
  }

  try {
    pgPool = new Pool({
      connectionString: dbUrl,
      connectionTimeoutMillis: 3500,
    });
    const client = await pgPool.connect();
    try {
      const schemaPath = path.resolve(process.cwd(), 'database/migrations/001_initial_schema.sql');
      if (fs.existsSync(schemaPath)) {
        const sql = fs.readFileSync(schemaPath, 'utf-8');
        await client.query(sql);
      }
      await client.query(`
        ALTER TABLE resumes ADD COLUMN IF NOT EXISTS raw_text TEXT;
        ALTER TABLE resumes ADD COLUMN IF NOT EXISTS ats_breakdown JSONB;
        ALTER TABLE resumes ADD COLUMN IF NOT EXISTS bullet_rewrites JSONB;
        ALTER TABLE job_descriptions ADD COLUMN IF NOT EXISTS resume_id UUID;
        ALTER TABLE job_descriptions ADD COLUMN IF NOT EXISTS ats_compatibility JSONB;
        ALTER TABLE job_descriptions ADD COLUMN IF NOT EXISTS learning_paths JSONB;
      `);
      pgAvailable = true;
      console.log('Connected to PostgreSQL and verified schema');
    } finally {
      client.release();
    }
  } catch (err: any) {
    console.warn(`PostgreSQL unavailable (${err?.message || 'connection failed'}) — using in-memory store`);
    pgAvailable = false;
    if (pgPool) {
      await pgPool.end().catch(() => {});
      pgPool = null;
    }
  }
}

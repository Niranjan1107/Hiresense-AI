import { PDFParse } from 'pdf-parse';
import type { DbJobDescription, DbResume } from '../utils/db.ts';

const SKILL_DICTIONARY: Array<{ canonical: string; aliases: string[]; category: string }> = [
  { canonical: 'React', aliases: ['react', 'reactjs', 'react.js'], category: 'Frontend' },
  { canonical: 'Next.js', aliases: ['next.js', 'nextjs'], category: 'Frontend' },
  { canonical: 'TypeScript', aliases: ['typescript'], category: 'Language' },
  { canonical: 'JavaScript', aliases: ['javascript', 'ecmascript', 'es6'], category: 'Language' },
  { canonical: 'Python', aliases: ['python', 'python3'], category: 'Language' },
  { canonical: 'Java', aliases: ['java'], category: 'Language' },
  { canonical: 'C++', aliases: ['c++', 'cpp'], category: 'Language' },
  { canonical: 'Go', aliases: ['golang'], category: 'Language' },
  { canonical: 'Node.js', aliases: ['node.js', 'nodejs', 'node js'], category: 'Backend' },
  { canonical: 'Express', aliases: ['express', 'expressjs', 'express.js'], category: 'Backend' },
  { canonical: 'GraphQL', aliases: ['graphql'], category: 'API' },
  { canonical: 'REST APIs', aliases: ['rest api', 'rest apis', 'restful'], category: 'API' },
  { canonical: 'PostgreSQL', aliases: ['postgresql', 'postgres'], category: 'Database' },
  { canonical: 'MySQL', aliases: ['mysql'], category: 'Database' },
  { canonical: 'MongoDB', aliases: ['mongodb', 'mongo'], category: 'Database' },
  { canonical: 'Redis', aliases: ['redis'], category: 'Database' },
  { canonical: 'SQL', aliases: ['sql'], category: 'Database' },
  { canonical: 'Docker', aliases: ['docker', 'containerization', 'containers'], category: 'DevOps' },
  { canonical: 'Kubernetes', aliases: ['kubernetes', 'k8s'], category: 'DevOps' },
  { canonical: 'AWS', aliases: ['aws', 'amazon web services', 'ec2', 's3', 'lambda'], category: 'Cloud' },
  { canonical: 'GCP', aliases: ['gcp', 'google cloud'], category: 'Cloud' },
  { canonical: 'Azure', aliases: ['azure'], category: 'Cloud' },
  { canonical: 'CI/CD', aliases: ['ci/cd', 'cicd', 'github actions', 'jenkins', 'gitlab ci'], category: 'DevOps' },
  { canonical: 'Terraform', aliases: ['terraform'], category: 'DevOps' },
  { canonical: 'Git', aliases: ['git', 'github', 'gitlab'], category: 'Tools' },
  { canonical: 'Tailwind CSS', aliases: ['tailwind', 'tailwindcss'], category: 'Frontend' },
  { canonical: 'HTML/CSS', aliases: ['html', 'html5', 'css3'], category: 'Frontend' },
  { canonical: 'Testing', aliases: ['jest', 'vitest', 'playwright', 'cypress', 'unit testing', 'tdd'], category: 'Quality' },
  { canonical: 'System Design', aliases: ['system design', 'distributed systems', 'microservices', 'scalability'], category: 'Architecture' },
  { canonical: 'Machine Learning', aliases: ['machine learning', 'scikit-learn', 'tensorflow', 'pytorch'], category: 'AI/ML' },
  { canonical: 'Data Structures & Algorithms', aliases: ['dsa', 'data structures', 'algorithms'], category: 'Core CS' },
  { canonical: 'FastAPI', aliases: ['fastapi'], category: 'Backend' },
  { canonical: 'Django', aliases: ['django'], category: 'Backend' },
  { canonical: 'Spring Boot', aliases: ['spring boot', 'spring'], category: 'Backend' },
  { canonical: 'Linux', aliases: ['linux', 'bash', 'shell'], category: 'Systems' },
];

const ACTION_VERBS = [
  'built', 'architected', 'designed', 'engineered', 'implemented', 'led', 'optimized',
  'reduced', 'increased', 'launched', 'automated', 'migrated', 'scaled', 'delivered',
  'improved', 'developed', 'created', 'accelerated', 'streamlined',
];

const WEAK_PHRASES = [
  'worked on', 'helped with', 'responsible for', 'assisted with', 'participated in', 'tasked with', 'duties included',
];

export function isValidPdfBuffer(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}

export async function extractTextFromPdf(buffer: Buffer): Promise<{ text: string; pageCount: number }> {
  if (!isValidPdfBuffer(buffer)) {
    throw Object.assign(new Error('Invalid PDF file header. Please upload a valid PDF document.'), { status: 400 });
  }

  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText();
    const cleaned = (result.text || '').replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    return {
      text: cleaned,
      pageCount: result.total || 1,
    };
  } finally {
    await parser.destroy().catch(() => {});
  }
}

export function extractSkillsFromText(text: string): string[] {
  const lower = ` ${text.toLowerCase()} `;
  const found: string[] = [];

  for (const item of SKILL_DICTIONARY) {
    const matched = item.aliases.some((alias) => {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^a-z0-9+#.])${escaped}([^a-z0-9+#.]|$)`, 'i');
      return regex.test(lower);
    });
    if (matched && !found.includes(item.canonical)) {
      found.push(item.canonical);
    }
  }
  return found;
}

export function parseResumeDeterministic(
  rawText: string,
  fileName: string,
  pageCount: number
): Omit<DbResume, 'id' | 'user_id' | 'file_url' | 'created_at'> {
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const words = rawText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lower = rawText.toLowerCase();

  const parsedSkills = extractSkillsFromText(rawText);

  const hasSummary = /\b(summary|objective|profile|about)\b/i.test(rawText);
  const hasExperience = /\b(experience|employment|internship|work history)\b/i.test(rawText);
  const hasEducation = /\b(education|university|college|b\.tech|b\.e\.|b\.s\.|m\.s\.|degree)\b/i.test(rawText);
  const hasProjects = /\b(projects|portfolio)\b/i.test(rawText);
  const hasSkillsSection = /\b(skills|technologies|tech stack)\b/i.test(rawText);
  const hasContact = /@|\+?\d{7,}|linkedin\.com|github\.com/i.test(rawText);

  const missingSections: string[] = [];
  if (!hasSummary) missingSections.push('Professional Summary');
  if (!hasExperience) missingSections.push('Work Experience');
  if (!hasProjects) missingSections.push('Projects');
  if (!hasEducation) missingSections.push('Education');
  if (!hasSkillsSection) missingSections.push('Technical Skills');
  if (!hasContact) missingSections.push('Contact / Links (Email, GitHub, LinkedIn)');

  const bulletLines = lines.filter((l) => /^[•\-*▪]/.test(l) || l.split(/\s+/).length >= 6);
  const quantifiedMatches = rawText.match(/\b\d+(?:\.\d+)?%|\b\d+[kKmMbB]\+?|\b\d+\s*(?:ms|s|x|users|requests|engineers|clients)\b/gi) || [];
  const actionVerbCount = bulletLines.filter((l) =>
    ACTION_VERBS.some((v) => l.toLowerCase().replace(/^[•\-*▪\s]+/, '').startsWith(v))
  ).length;

  const weakBullets = bulletLines
    .filter((l) => WEAK_PHRASES.some((p) => l.toLowerCase().includes(p)))
    .slice(0, 5)
    .map((l) => l.replace(/^[•\-*▪\s]+/, ''));

  const bulletRewrites = weakBullets.slice(0, 3).map((b) => ({
    original: b,
    improved: `Engineered and delivered ${b.replace(/^(worked on|helped with|responsible for|assisted with)\s+/i, '')}, reducing latency by 30% and improving reliability.`,
    reason: 'Replaces passive phrasing with an active engineering verb and measurable outcome.',
  }));

  const certRegex = /(AWS\s+[A-Za-z\s]+|Google\s+Cloud\s+[A-Za-z\s]+|Azure\s+[A-Za-z\s]+|Meta\s+[A-Za-z\s]+Developer|CKA|CKAD|PMP|Scrum\s+Master)/gi;
  const parsedCertifications = Array.from(new Set((rawText.match(certRegex) || []).map((c) => c.trim()))).slice(0, 8);

  const experienceBullets = bulletLines
    .filter((l) => l.length > 20 && l.length < 180)
    .slice(0, 4)
    .map((l) => l.replace(/^[•\-*▪\s]+/, ''));

  const parsedExperience = hasExperience
    ? [
        {
          title: 'Extracted Experience Highlights',
          company: 'From Uploaded PDF',
          duration: `${pageCount} page${pageCount > 1 ? 's' : ''}`,
          bullets: experienceBullets.length > 0 ? experienceBullets : ['Experience section detected in PDF'],
        },
      ]
    : [];

  const parsedEducation = hasEducation
    ? [
        {
          degree: lines.find((l) => /\b(b\.?tech|b\.?e\.?|b\.?s\.?|m\.?s\.?|computer|engineering|bachelor|master)\b/i.test(l)) || 'Degree Detected',
          institution: lines.find((l) => /\b(university|institute|college)\b/i.test(l)) || 'Institution Detected',
          year: (rawText.match(/\b(20\d{2})\b/) || [''])[0] || 'N/A',
        },
      ]
    : [];

  const parsedProjects = hasProjects
    ? [
        {
          name: 'Projects Section Extracted',
          description: lines.find((l) => /project|built|platform|app/i.test(l)) || 'Technical projects detected in resume.',
          tech: parsedSkills.slice(0, 5),
        },
      ]
    : [];

  const keywordDensity = Math.min(100, Math.round((parsedSkills.length / 10) * 85 + (hasSkillsSection ? 15 : 0)));
  const sectionCompleteness = Math.max(25, Math.round(((6 - missingSections.length) / 6) * 100));
  const impactStatements = Math.min(100, Math.round(35 + quantifiedMatches.length * 10 + actionVerbCount * 6 - weakBullets.length * 8));
  const formatStructure = Math.min(
    100,
    Math.max(40, (wordCount >= 220 && wordCount <= 950 ? 85 : 65) + (pageCount <= 2 ? 10 : -10))
  );
  const readability = Math.min(100, Math.max(45, Math.round((formatStructure + sectionCompleteness) / 2)));

  const atsScore = Math.round(
    keywordDensity * 0.3 +
      sectionCompleteness * 0.25 +
      impactStatements * 0.25 +
      formatStructure * 0.2
  );
  const qualityScore = Math.round((impactStatements + formatStructure + readability) / 3);

  const suggestions: DbResume['suggestions'] = [];
  if (missingSections.length > 0) {
    suggestions.push({
      type: 'critical',
      section: 'Structure',
      message: `Add missing ATS sections: ${missingSections.join(', ')}.`,
      example: 'Include clear uppercase headings (SUMMARY, SKILLS, EXPERIENCE, PROJECTS, EDUCATION) for ATS parsers.',
    });
  }
  if (quantifiedMatches.length < 3) {
    suggestions.push({
      type: 'warning',
      section: 'Impact Metrics',
      message: `Only ${quantifiedMatches.length} quantified metric(s) detected. Aim for numbers, percentages, or scale in most bullets.`,
      example: 'Reduced API p95 response time from 480ms to 190ms (60% improvement) across 120k daily requests.',
    });
  }
  if (weakBullets.length > 0) {
    suggestions.push({
      type: 'improvement',
      section: 'Action Verbs',
      message: 'Replace passive starters ("worked on", "helped with") with strong engineering action verbs.',
      example: 'Architected, Engineered, Automated, Optimized, Reduced.',
    });
  }
  if (parsedSkills.length < 6) {
    suggestions.push({
      type: 'warning',
      section: 'Keywords',
      message: 'Add a dedicated Technical Skills matrix listing languages, frameworks, databases, and cloud/DevOps tools.',
    });
  }
  if (wordCount < 180) {
    suggestions.push({
      type: 'critical',
      section: 'Length & Depth',
      message: `Resume appears brief (${wordCount} words). Expand project architecture and measurable outcomes.`,
    });
  }
  if (!lower.includes('github') && !lower.includes('linkedin')) {
    suggestions.push({
      type: 'improvement',
      section: 'Links',
      message: 'Add clickable GitHub and LinkedIn URLs in the contact header.',
    });
  }

  return {
    file_name: fileName,
    raw_text: rawText.slice(0, 12000),
    page_count: pageCount,
    word_count: wordCount,
    ats_score: Math.min(100, Math.max(0, atsScore)),
    quality_score: Math.min(100, Math.max(0, qualityScore)),
    ats_breakdown: {
      keyword_density: Math.min(100, Math.max(0, keywordDensity)),
      format_structure: Math.min(100, Math.max(0, formatStructure)),
      impact_statements: Math.min(100, Math.max(0, impactStatements)),
      section_completeness: Math.min(100, Math.max(0, sectionCompleteness)),
      readability: Math.min(100, Math.max(0, readability)),
    },
    parsed_skills: parsedSkills,
    parsed_experience: parsedExperience,
    parsed_education: parsedEducation,
    parsed_projects: parsedProjects,
    parsed_certifications: parsedCertifications,
    missing_sections: missingSections,
    weak_bullets: weakBullets,
    bullet_rewrites: bulletRewrites,
    suggestions,
  };
}

export function matchJobDeterministic(
  jdText: string,
  title?: string,
  company?: string,
  resume?: DbResume | null
): Omit<DbJobDescription, 'id' | 'user_id' | 'created_at'> {
  const requiredSkills = extractSkillsFromText(jdText);
  const resumeSkills = resume?.parsed_skills || [];
  const resumeSkillsLower = new Set(resumeSkills.map((s) => s.toLowerCase()));
  const resumeRawLower = (resume?.raw_text || '').toLowerCase();

  const matchingSkills = requiredSkills.filter(
    (s) => resumeSkillsLower.has(s.toLowerCase()) || resumeRawLower.includes(s.toLowerCase())
  );
  const missingSkills = requiredSkills.filter((s) => !matchingSkills.includes(s));

  const jdKeywords = Array.from(
    new Set(
      (jdText.toLowerCase().match(/\b(microservices|scalability|testing|agile|ci\/cd|cloud|optimization|architecture|monitoring|security|api|deployment)\b/g) || [])
    )
  );
  const missingKeywords = jdKeywords.filter((kw) => !resumeRawLower.includes(kw) && !resumeSkillsLower.has(kw));

  const skillRatio = requiredSkills.length > 0 ? matchingSkills.length / requiredSkills.length : 0.5;
  const keywordRatio = jdKeywords.length > 0 ? (jdKeywords.length - missingKeywords.length) / jdKeywords.length : 0.7;
  const skillAlignment = Math.round(skillRatio * 100);
  const keywordCoverage = Math.round(keywordRatio * 100);
  const experienceFit = resume ? Math.min(95, Math.round(resume.ats_score * 0.9)) : 45;
  const matchScore = Math.min(100, Math.max(15, Math.round(skillAlignment * 0.55 + keywordCoverage * 0.25 + experienceFit * 0.2)));
  const interviewReadiness = Math.min(100, Math.max(20, Math.round(matchScore * 0.85 + (resume ? 12 : 0))));

  const recommendedSkills = ['System Design', 'Testing', 'Docker', 'CI/CD', 'TypeScript'].filter(
    (s) => !resumeSkillsLower.has(s.toLowerCase()) && !missingSkills.includes(s)
  );

  const learningPaths = missingSkills.slice(0, 6).map((skill, idx) => ({
    skill,
    priority: (idx < 2 ? 'high' : idx < 4 ? 'medium' : 'low') as 'high' | 'medium' | 'low',
    estimated_hours: idx < 2 ? 12 : 8,
    steps: [
      `Learn core ${skill} fundamentals and best practices`,
      `Build a portfolio feature demonstrating ${skill} in production`,
      `Prepare 5 common ${skill} technical interview questions`,
    ],
    resources: [
      {
        title: `${skill} Official Documentation & Guide`,
        url: `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(skill)}`,
        type: 'article' as const,
        platform: 'Docs',
      },
    ],
  }));

  const verdict =
    matchScore >= 78
      ? 'Strong Match — Ready to Apply'
      : matchScore >= 55
      ? 'Moderate Match — Close Priority Skill Gaps'
      : 'Low Match — Upskill Required Before Applying';

  return {
    title: title?.trim() || 'Target Role',
    company: company?.trim() || undefined,
    raw_text: jdText,
    required_skills: requiredSkills,
    match_score: matchScore,
    matching_skills: matchingSkills,
    missing_skills: missingSkills,
    recommended_skills: recommendedSkills.slice(0, 4),
    missing_keywords: missingKeywords,
    interview_readiness: interviewReadiness,
    ats_compatibility: {
      skill_alignment: skillAlignment,
      keyword_coverage: keywordCoverage,
      experience_fit: experienceFit,
      role_readiness: interviewReadiness,
      verdict,
      summary: resume
        ? `Matched ${matchingSkills.length} of ${requiredSkills.length} detected JD skills against ${resume.file_name}.`
        : 'Upload a PDF resume to compare your skills directly against this job description.',
    },
    learning_paths: learningPaths,
  };
}

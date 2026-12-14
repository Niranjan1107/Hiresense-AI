import { GoogleGenAI, Type } from '@google/genai';
import type { DbResume } from '../utils/db.ts';

const DEFAULT_MODEL = 'gemini-4-hydrogen';

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable AI features.'),
      { status: 503 }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function formatGeminiError(err: any): { status: number; message: string } {
  const raw = String(err?.message || err || '');
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return { status: 503, message: raw };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || err?.status === 401 || err?.status === 403) {
    return { status: 403, message: 'Gemini API key is invalid or unauthorized. Please verify GEMINI_API_KEY in Settings > Secrets.' };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || err?.status === 429) {
    return { status: 429, message: 'Gemini rate limit reached. Please retry in a moment.' };
  }
  return { status: err?.status || 502, message: raw || 'Upstream Gemini AI error.' };
}

export async function enhanceResumeWithGemini(rawText: string, fileName: string, pdfBuffer?: Buffer) {
  const ai = getClient();

  const prompt = `Analyze this candidate resume (${fileName}) for ATS compatibility and hiring readiness.
Return accurate, grounded findings strictly based on the document text. Do not invent fake companies or skills not present.
Provide a realistic ATS breakdown (0-100), missing sections, weak bullets, up to 4 before/after bullet rewrites, and concrete suggestions.
Resume text:
${rawText.slice(0, 14000)}`;

  const contents: any =
    rawText.trim().length < 80 && pdfBuffer
      ? {
          parts: [
            { inlineData: { mimeType: 'application/pdf', data: pdfBuffer.toString('base64') } },
            { text: prompt },
          ],
        }
      : prompt;

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          ats_score: { type: Type.INTEGER },
          quality_score: { type: Type.INTEGER },
          ats_breakdown: {
            type: Type.OBJECT,
            properties: {
              keyword_density: { type: Type.INTEGER },
              format_structure: { type: Type.INTEGER },
              impact_statements: { type: Type.INTEGER },
              section_completeness: { type: Type.INTEGER },
              readability: { type: Type.INTEGER },
            },
          },
          parsed_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          parsed_certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
          missing_sections: { type: Type.ARRAY, items: { type: Type.STRING } },
          weak_bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
          bullet_rewrites: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                original: { type: Type.STRING },
                improved: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
            },
          },
          parsed_experience: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                company: { type: Type.STRING },
                duration: { type: Type.STRING },
                bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
            },
          },
          parsed_education: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                degree: { type: Type.STRING },
                institution: { type: Type.STRING },
                year: { type: Type.STRING },
                gpa: { type: Type.STRING },
              },
            },
          },
          parsed_projects: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                tech: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
            },
          },
          suggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING },
                section: { type: Type.STRING },
                message: { type: Type.STRING },
                example: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim());
}

export async function analyzeJobMatchWithGemini(
  jdText: string,
  title: string,
  company: string | undefined,
  resume: DbResume | null
) {
  const ai = getClient();

  const resumeContext = resume
    ? `Candidate Resume (${resume.file_name}):\nSkills: ${resume.parsed_skills.join(', ')}\nExcerpt:\n${(resume.raw_text || '').slice(0, 6000)}`
    : 'Candidate has not uploaded a resume yet; extract required JD skills and recommend preparation paths.';

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: `Compare the candidate profile against this Job Description (${title}${company ? ` at ${company}` : ''}).
${resumeContext}

Job Description:
${jdText.slice(0, 8000)}`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          required_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          match_score: { type: Type.INTEGER },
          matching_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          missing_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommended_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          missing_keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          interview_readiness: { type: Type.INTEGER },
          ats_compatibility: {
            type: Type.OBJECT,
            properties: {
              skill_alignment: { type: Type.INTEGER },
              keyword_coverage: { type: Type.INTEGER },
              experience_fit: { type: Type.INTEGER },
              role_readiness: { type: Type.INTEGER },
              verdict: { type: Type.STRING },
              summary: { type: Type.STRING },
            },
          },
          learning_paths: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING },
                priority: { type: Type.STRING },
                estimated_hours: { type: Type.INTEGER },
                steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                resources: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      url: { type: Type.STRING },
                      type: { type: Type.STRING },
                      platform: { type: Type.STRING },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim());
}

export async function generateRoadmapWithGemini(targetRole: string, experienceYears: number, weakAreas: string[]) {
  const ai = getClient();

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: `Create a structured 4-week upskilling roadmap for a candidate targeting "${targetRole}" (${experienceYears} years experience) focusing on closing these skill gaps: ${weakAreas.join(', ') || 'Core Engineering, System Design, Testing'}.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          weeks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                week_number: { type: Type.INTEGER },
                topic: { type: Type.STRING },
                description: { type: Type.STRING },
                tasks: { type: Type.ARRAY, items: { type: Type.STRING } },
                resources: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      url: { type: Type.STRING },
                      type: { type: Type.STRING },
                      platform: { type: Type.STRING },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim());
}

export async function evaluateInterviewWithGemini(
  role: string,
  company: string | undefined,
  difficulty: string,
  qaPairs: Array<{ question: string; answer: string }>
) {
  const ai = getClient();

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: `Evaluate this ${difficulty} mock interview for "${role}"${company ? ` (${company} style)` : ''}.
Score fairly out of 100 across technical, communication, confidence, grammar, behavior, and problem solving based on the candidate answers below:
${qaPairs.map((p, idx) => `Q${idx + 1}: ${p.question}\nAnswer: ${p.answer || '(No response)'}`).join('\n\n')}`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overall_score: { type: Type.INTEGER },
          technical_score: { type: Type.INTEGER },
          communication_score: { type: Type.INTEGER },
          confidence_score: { type: Type.INTEGER },
          grammar_score: { type: Type.INTEGER },
          eye_contact_score: { type: Type.INTEGER },
          behavior_score: { type: Type.INTEGER },
          problem_solving_score: { type: Type.INTEGER },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          improvement_plan: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                area: { type: Type.STRING },
                action: { type: Type.STRING },
                timeline: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim());
}

export async function analyzeCodeWithGemini(
  problemTitle: string,
  problemDescription: string,
  language: string,
  code: string
) {
  const ai = getClient();

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: `Review this ${language} solution for "${problemTitle}".
Problem: ${problemDescription}
Code:
\`\`\`${language}
${code}
\`\`\``,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          time_complexity: { type: Type.STRING },
          space_complexity: { type: Type.STRING },
          correctness_score: { type: Type.INTEGER },
          feedback: { type: Type.STRING },
          edge_cases: { type: Type.ARRAY, items: { type: Type.STRING } },
          improved_snippet: { type: Type.STRING },
        },
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim());
}

export async function chatWithMentorGemini(
  message: string,
  history: Array<{ role: string; content: string }>,
  userContextSummary: string
): Promise<string> {
  const ai = getClient();
  const formattedHistory = history
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Student' : 'Mentor'}: ${m.content}`)
    .join('\n');

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: `${formattedHistory ? `Conversation so far:\n${formattedHistory}\n\n` : ''}Student: ${message}`,
    config: {
      systemInstruction: `You are HireSense AI, an expert career coach and technical interview mentor.
Use concise, structured markdown with concrete technical examples.
Candidate context: ${userContextSummary || 'No resume uploaded yet.'}`,
    },
  });

  return (response.text ?? 'I could not generate a response right now.').trim();
}

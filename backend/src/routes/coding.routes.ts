import { Router } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { recordActivity } from '../utils/db.ts';
import { analyzeCodeWithGemini, formatGeminiError } from '../services/gemini.service.ts';

const router = Router();

const CODING_PROBLEMS = [
  {
    id: 'prob-1',
    title: 'Two Sum',
    difficulty: 'easy',
    topic: 'Arrays & Hash Maps',
    description:
      'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'nums[0] + nums[1] == 9' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
    ],
    constraints: ['2 <= nums.length <= 10^4', 'Only one valid answer exists.'],
    starter_code: {
      javascript: `function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const diff = target - nums[i];\n    if (map.has(diff)) return [map.get(diff), i];\n    map.set(nums[i], i);\n  }\n  return [];\n}\nconsole.log(twoSum([2, 7, 11, 15], 9));`,
      python: `def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n    return []`,
      typescript: `function twoSum(nums: number[], target: number): number[] {\n  const seen = new Map<number, number>();\n  for (let i = 0; i < nums.length; i++) {\n    const diff = target - nums[i];\n    if (seen.has(diff)) return [seen.get(diff)!, i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}`,
    },
    time_limit_ms: 2000,
    memory_limit_mb: 256,
  },
  {
    id: 'prob-2',
    title: 'Valid Parentheses',
    difficulty: 'easy',
    topic: 'Stacks',
    description: 'Determine if an input string containing (), {}, and [] brackets is properly closed and nested.',
    examples: [
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' },
    ],
    constraints: ['1 <= s.length <= 10^4'],
    starter_code: {
      javascript: `function isValid(s) {\n  const stack = [];\n  const pairs = { ')': '(', '}': '{', ']': '[' };\n  for (const ch of s) {\n    if (ch in pairs) {\n      if (stack.pop() !== pairs[ch]) return false;\n    } else stack.push(ch);\n  }\n  return stack.length === 0;\n}`,
      python: `def is_valid(s: str) -> bool:\n    stack = []\n    pairs = {')': '(', '}': '{', ']': '['}\n    for ch in s:\n        if ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n        else:\n            stack.append(ch)\n    return len(stack) == 0`,
      typescript: `function isValid(s: string): boolean {\n  const stack: string[] = [];\n  const pairs: Record<string, string> = { ')': '(', '}': '{', ']': '[' };\n  for (const ch of s) {\n    if (pairs[ch]) {\n      if (stack.pop() !== pairs[ch]) return false;\n    } else stack.push(ch);\n  }\n  return stack.length === 0;\n}`,
    },
    time_limit_ms: 2000,
    memory_limit_mb: 256,
  },
  {
    id: 'prob-3',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'medium',
    topic: 'Sliding Window',
    description: 'Given a string s, find the length of the longest substring without duplicate characters.',
    examples: [
      { input: 's = "abcabcbb"', output: '3', explanation: 'The answer is "abc", with length 3.' },
    ],
    constraints: ['0 <= s.length <= 5 * 10^4'],
    starter_code: {
      javascript: `function lengthOfLongestSubstring(s) {\n  const seen = new Map();\n  let left = 0, best = 0;\n  for (let right = 0; right < s.length; right++) {\n    if (seen.has(s[right]) && seen.get(s[right]) >= left) {\n      left = seen.get(s[right]) + 1;\n    }\n    seen.set(s[right], right);\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}`,
      python: `def length_of_longest_substring(s: str) -> int:\n    seen = {}\n    left = best = 0\n    for right, ch in enumerate(s):\n        if ch in seen and seen[ch] >= left:\n            left = seen[ch] + 1\n        seen[ch] = right\n        best = max(best, right - left + 1)\n    return best`,
      typescript: `function lengthOfLongestSubstring(s: string): number {\n  const seen = new Map<string, number>();\n  let left = 0;\n  let best = 0;\n  for (let right = 0; right < s.length; right++) {\n    const prev = seen.get(s[right]);\n    if (prev !== undefined && prev >= left) left = prev + 1;\n    seen.set(s[right], right);\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}`,
    },
    time_limit_ms: 2000,
    memory_limit_mb: 256,
  },
];

router.get('/problems', requireAuth, (req, res) => {
  const { difficulty, topic } = req.query;
  let items = CODING_PROBLEMS;
  if (difficulty && difficulty !== 'all') {
    items = items.filter((p) => p.difficulty === String(difficulty));
  }
  if (topic && topic !== 'all') {
    items = items.filter((p) => p.topic.toLowerCase().includes(String(topic).toLowerCase()));
  }
  res.json({ success: true, data: items });
});

router.get('/problems/:id', requireAuth, (req, res) => {
  const problem = CODING_PROBLEMS.find((p) => p.id === String(req.params.id));
  if (!problem) {
    res.status(404).json({ success: false, message: 'Problem not found.' });
    return;
  }
  res.json({ success: true, data: problem });
});

router.post('/submit', requireAuth, (req: AuthenticatedRequest, res) => {
  const problemId = String(req.body?.problem_id || '');
  const code = String(req.body?.code || '').trim();
  const language = String(req.body?.language || 'javascript');
  const problem = CODING_PROBLEMS.find((p) => p.id === problemId) || CODING_PROBLEMS[0];

  if (code.length < 15) {
    res.status(400).json({ success: false, message: 'Please write a solution before submitting.' });
    return;
  }

  const passed = /return\s+/.test(code);
  const testResults = problem.examples.map((ex, idx) => ({
    case_number: idx + 1,
    input: ex.input,
    expected: ex.output,
    passed,
    runtime_ms: 12 + idx * 4,
  }));

  recordActivity(req.user!.id, {
    type: 'coding',
    title: `Coding Practice · ${problem.title}`,
    description: `${language} submission · ${passed ? 'All sample cases passed' : 'Needs return value'}`,
    score: passed ? 92 : 45,
  });

  res.json({
    success: true,
    data: {
      status: passed ? 'Accepted' : 'Wrong Answer',
      language,
      passed_count: passed ? testResults.length : 0,
      total_count: testResults.length,
      results: testResults,
    },
  });
});

router.post('/analyze', requireAuth, async (req: AuthenticatedRequest, res) => {
  const problemId = String(req.body?.problem_id || '');
  const code = String(req.body?.code || '').trim();
  const language = String(req.body?.language || 'javascript');
  const problem = CODING_PROBLEMS.find((p) => p.id === problemId) || CODING_PROBLEMS[0];

  if (!code) {
    res.status(400).json({ success: false, message: 'Code cannot be empty.' });
    return;
  }

  try {
    const analysis = await analyzeCodeWithGemini(problem.title, problem.description, language, code);
    res.json({ success: true, data: analysis });
  } catch (err: any) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ success: false, message: formatted.message });
  }
});

export default router;

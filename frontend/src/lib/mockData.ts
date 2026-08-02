// Mock data for development (when backend is not running)
import type {
  DashboardStats, Resume, JobDescription, Interview,
  InterviewReport, Roadmap, ProgressData, CodingProblem,
  ChatMessage, Company, JobRole, Activity
} from '../types';

export const mockDashboardStats: DashboardStats = {
  profile_completion: 72,
  ats_score: 78,
  skill_gap_score: 64,
  interview_readiness: 81,
  today_practice_minutes: 45,
  weekly_progress: 68,
  completed_interviews: 12,
  total_practice_hours: 34.5,
  recent_activities: [
    { id: '1', type: 'interview', title: 'Technical Interview - React', description: 'Scored 85/100', timestamp: new Date(Date.now() - 3600000).toISOString(), score: 85 },
    { id: '2', type: 'resume', title: 'Resume Analyzed', description: 'ATS Score: 78%', timestamp: new Date(Date.now() - 7200000).toISOString() },
    { id: '3', type: 'coding', title: 'LeetCode Medium Solved', description: 'Two Sum - Optimal O(n)', timestamp: new Date(Date.now() - 86400000).toISOString() },
    { id: '4', type: 'roadmap', title: 'Week 2 Completed', description: 'DBMS topics done', timestamp: new Date(Date.now() - 172800000).toISOString() },
    { id: '5', type: 'chat', title: 'AI Chat Session', description: 'Asked about System Design', timestamp: new Date(Date.now() - 259200000).toISOString() },
  ],
  ai_suggestions: [
    'Practice more System Design questions — your score dropped 12% this week',
    'Add Docker and Kubernetes to your resume to increase ATS score by ~15%',
    'Your communication score improved 8% — keep practicing HR questions',
    'Review Binary Trees — common in upcoming Google-style interviews',
    'Complete Week 3 roadmap to unlock personalized mock interview',
  ],
};

export const mockProgressData: ProgressData[] = [
  { date: 'Week 1', interview_score: 52, confidence: 45, communication: 50, coding_accuracy: 60, ats_score: 65 },
  { date: 'Week 2', interview_score: 58, confidence: 52, communication: 55, coding_accuracy: 65, ats_score: 68 },
  { date: 'Week 3', interview_score: 65, confidence: 60, communication: 62, coding_accuracy: 70, ats_score: 70 },
  { date: 'Week 4', interview_score: 70, confidence: 66, communication: 68, coding_accuracy: 74, ats_score: 73 },
  { date: 'Week 5', interview_score: 74, confidence: 71, communication: 72, coding_accuracy: 78, ats_score: 75 },
  { date: 'Week 6', interview_score: 80, confidence: 76, communication: 78, coding_accuracy: 82, ats_score: 78 },
  { date: 'Week 7', interview_score: 85, confidence: 82, communication: 82, coding_accuracy: 86, ats_score: 80 },
];

export const mockResume: Resume = {
  id: '1',
  user_id: 'u1',
  file_url: '/uploads/resume.pdf',
  file_name: 'John_Doe_Resume.pdf',
  ats_score: 78,
  quality_score: 82,
  parsed_skills: ['React', 'Node.js', 'TypeScript', 'Python', 'PostgreSQL', 'Git', 'REST APIs', 'MongoDB'],
  parsed_experience: [
    { title: 'Frontend Developer', company: 'TechCorp', duration: 'Jun 2023 - Present', bullets: ['Built React dashboards', 'Reduced load time by 40%', 'Led team of 3 devs'] },
    { title: 'Intern', company: 'StartupXYZ', duration: 'Jan 2023 - May 2023', bullets: ['Developed REST APIs', 'Wrote unit tests'] },
  ],
  parsed_education: [
    { degree: 'B.E. Computer Science', institution: 'Anna University', year: '2023', gpa: '8.4' },
  ],
  parsed_projects: [
    { name: 'E-Commerce Platform', description: 'Full-stack shop with Stripe payments', tech: ['React', 'Node.js', 'MongoDB'] },
    { name: 'Chat Application', description: 'Real-time chat with Socket.io', tech: ['React', 'Socket.io', 'Express'] },
  ],
  parsed_certifications: ['AWS Cloud Practitioner', 'Meta React Developer'],
  missing_sections: ['Summary', 'Languages'],
  weak_bullets: ['Worked on various features', 'Helped with development tasks'],
  suggestions: [
    { type: 'critical', section: 'Summary', message: 'Add a compelling professional summary at the top', example: 'Passionate full-stack developer with 2+ years building scalable React applications...' },
    { type: 'warning', section: 'Skills', message: 'Add Docker & Kubernetes — required in 73% of matching JDs' },
    { type: 'improvement', section: 'Experience', message: 'Quantify your impact with specific metrics', example: 'Increased conversion rate by 25% through A/B testing' },
    { type: 'warning', section: 'Projects', message: 'Add GitHub links to all projects' },
  ],
  created_at: new Date().toISOString(),
};

export const mockJobDescription: JobDescription = {
  id: '1',
  user_id: 'u1',
  title: 'Senior Frontend Developer',
  company: 'Google',
  raw_text: 'We are looking for a Senior Frontend Developer...',
  required_skills: ['React', 'TypeScript', 'GraphQL', 'Docker', 'AWS', 'Git', 'Testing', 'CI/CD'],
  match_score: 82,
  matching_skills: ['React', 'TypeScript', 'Git'],
  missing_skills: ['GraphQL', 'Docker', 'AWS', 'CI/CD'],
  recommended_skills: ['Kubernetes', 'Redis', 'System Design'],
  missing_keywords: ['microservices', 'containerization', 'cloud deployment', 'A/B testing'],
  interview_readiness: 76,
  created_at: new Date().toISOString(),
};

export const mockInterviewReport: InterviewReport = {
  id: '1',
  interview_id: 'i1',
  overall_score: 82,
  technical_score: 85,
  communication_score: 78,
  confidence_score: 80,
  grammar_score: 92,
  eye_contact_score: 75,
  behavior_score: 83,
  problem_solving_score: 87,
  strengths: [
    'Excellent understanding of React hooks and lifecycle',
    'Clear and structured problem-solving approach',
    'Good use of examples when explaining concepts',
    'Strong knowledge of async/await and Promises',
  ],
  weaknesses: [
    'Hesitated on System Design questions',
    'Could improve eye contact during video responses',
    'Speech pace slightly fast — slow down for clarity',
    'Limited knowledge of cloud deployment patterns',
  ],
  improvement_plan: [
    { area: 'System Design', action: 'Study 2 system design problems daily', timeline: '2 weeks' },
    { area: 'Cloud (AWS)', action: 'Complete AWS Cloud Practitioner course', timeline: '3 weeks' },
    { area: 'Communication', action: 'Record yourself and review speech pace', timeline: '1 week' },
  ],
  recommended_resources: [
    { title: 'System Design Interview', url: 'https://youtube.com', type: 'video', platform: 'YouTube' },
    { title: 'AWS for Beginners', url: 'https://aws.amazon.com/training', type: 'course', platform: 'AWS' },
    { title: 'Cracking the Coding Interview', url: '#', type: 'book', platform: 'Amazon' },
  ],
  created_at: new Date().toISOString(),
};

export const mockRoadmap: Roadmap = {
  id: '1',
  user_id: 'u1',
  title: 'Full Stack Developer Roadmap',
  target_role: 'Senior Full Stack Developer',
  duration_weeks: 8,
  overall_completion: 35,
  weeks: [
    { week_number: 1, topic: 'Data Structures & Algorithms', description: 'Arrays, Strings, LinkedLists, Stacks, Queues', tasks: [{ id: 't1', title: 'Solve 20 easy DSA problems', is_completed: true }, { id: 't2', title: 'Study Big-O notation', is_completed: true }, { id: 't3', title: 'Implement LinkedList from scratch', is_completed: true }], resources: [{ title: 'NeetCode 150', url: 'https://neetcode.io', type: 'video', platform: 'NeetCode' }], is_completed: true },
    { week_number: 2, topic: 'Database Management', description: 'SQL, NoSQL, Indexing, Transactions, ACID', tasks: [{ id: 't4', title: 'Complete SQL exercises', is_completed: true }, { id: 't5', title: 'Learn MongoDB basics', is_completed: false }, { id: 't6', title: 'Study DB normalization', is_completed: false }], resources: [{ title: 'SQL Tutorial', url: 'https://sqlzoo.net', type: 'article', platform: 'SQLZoo' }], is_completed: false },
    { week_number: 3, topic: 'Operating Systems', description: 'Processes, Threads, Memory Management, Scheduling', tasks: [{ id: 't7', title: 'Study process scheduling', is_completed: false }, { id: 't8', title: 'Understand memory management', is_completed: false }], resources: [{ title: 'OS Concepts', url: 'https://os.cs.edu', type: 'course', platform: 'Coursera' }], is_completed: false },
    { week_number: 4, topic: 'System Design', description: 'Scalability, Load Balancing, Caching, Microservices', tasks: [{ id: 't9', title: 'Design Twitter feed', is_completed: false }, { id: 't10', title: 'Design URL shortener', is_completed: false }], resources: [{ title: 'System Design Primer', url: 'https://github.com/donnemartin', type: 'article', platform: 'GitHub' }], is_completed: false },
    { week_number: 5, topic: 'React & Frontend Advanced', description: 'Performance, State Management, Testing', tasks: [{ id: 't11', title: 'Learn React Query', is_completed: false }, { id: 't12', title: 'Write unit tests', is_completed: false }], resources: [], is_completed: false },
    { week_number: 6, topic: 'Node.js & Backend', description: 'REST APIs, Authentication, Microservices', tasks: [{ id: 't13', title: 'Build REST API with auth', is_completed: false }], resources: [], is_completed: false },
    { week_number: 7, topic: 'Cloud & DevOps', description: 'AWS, Docker, CI/CD pipelines', tasks: [{ id: 't14', title: 'Deploy app on AWS', is_completed: false }], resources: [], is_completed: false },
    { week_number: 8, topic: 'Mock Interviews', description: 'Full mock sessions with AI feedback', tasks: [{ id: 't15', title: 'Complete 5 mock interviews', is_completed: false }], resources: [], is_completed: false },
  ],
  created_at: new Date().toISOString(),
};

export const mockCodingProblems: CodingProblem[] = [
  {
    id: 'p1',
    title: 'Two Sum',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.`,
    difficulty: 'easy',
    topic: 'Arrays & Hashing',
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
    ],
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', '-10^9 <= target <= 10^9', 'Only one valid answer exists'],
    starter_code: {
      javascript: 'function twoSum(nums, target) {\n    // Your solution here\n}',
      python: 'def two_sum(nums: list[int], target: int) -> list[int]:\n    # Your solution here\n    pass',
      java: 'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your solution here\n    }\n}',
      cpp: 'class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Your solution here\n    }\n};',
    },
    time_limit_ms: 1000,
    memory_limit_mb: 256,
  },
  {
    id: 'p2',
    title: 'Valid Parentheses',
    description: `Given a string \`s\` containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.`,
    difficulty: 'easy',
    topic: 'Stack',
    examples: [
      { input: 's = "()"', output: 'true' },
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' },
    ],
    constraints: ['1 <= s.length <= 10^4', 's consists of parentheses only'],
    starter_code: {
      javascript: 'function isValid(s) {\n    // Your solution here\n}',
      python: 'def is_valid(s: str) -> bool:\n    # Your solution here\n    pass',
      java: 'class Solution {\n    public boolean isValid(String s) {\n        // Your solution here\n    }\n}',
      cpp: 'class Solution {\npublic:\n    bool isValid(string s) {\n        // Your solution here\n    }\n};',
    },
    time_limit_ms: 1000,
    memory_limit_mb: 256,
  },
  {
    id: 'p3',
    title: 'LRU Cache',
    description: `Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.\n\nImplement the \`LRUCache\` class:\n- \`LRUCache(int capacity)\` Initialize the LRU cache with positive size capacity.\n- \`int get(int key)\` Return the value of the key if the key exists, otherwise return -1.\n- \`void put(int key, int value)\` Update the value of the key if the key exists. Otherwise, add the key-value pair to the cache. If the number of keys exceeds the capacity from this operation, evict the least recently used key.`,
    difficulty: 'medium',
    topic: 'Design',
    examples: [
      { input: '["LRUCache","put","put","get","put","get","put","get","get","get"]\n[[2],[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]', output: '[null,null,null,1,null,-1,null,-1,3,4]' },
    ],
    constraints: ['1 <= capacity <= 3000', '0 <= key <= 10^4', '0 <= value <= 10^5', 'At most 2 * 10^5 calls will be made to get and put'],
    starter_code: {
      javascript: 'class LRUCache {\n    constructor(capacity) {}\n    get(key) {}\n    put(key, value) {}\n}',
      python: 'class LRUCache:\n    def __init__(self, capacity: int):\n        pass\n    def get(self, key: int) -> int:\n        pass\n    def put(self, key: int, value: int) -> None:\n        pass',
      java: 'class LRUCache {\n    public LRUCache(int capacity) {}\n    public int get(int key) { return -1; }\n    public void put(int key, int value) {}\n}',
      cpp: 'class LRUCache {\npublic:\n    LRUCache(int capacity) {}\n    int get(int key) { return -1; }\n    void put(int key, int value) {}\n};',
    },
    time_limit_ms: 2000,
    memory_limit_mb: 512,
  },
  {
    id: 'p4',
    title: 'Merge Intervals',
    description: `Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.`,
    difficulty: 'medium',
    topic: 'Arrays & Sorting',
    examples: [
      { input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]', explanation: 'Since intervals [1,3] and [2,6] overlap, merge them into [1,6].' },
      { input: 'intervals = [[1,4],[4,5]]', output: '[[1,5]]' },
    ],
    constraints: ['1 <= intervals.length <= 10^4', 'intervals[i].length == 2', '0 <= starti <= endi <= 10^4'],
    starter_code: {
      javascript: 'function merge(intervals) {\n    // Your solution here\n}',
      python: 'def merge(intervals: list[list[int]]) -> list[list[int]]:\n    # Your solution here\n    pass',
      java: 'class Solution {\n    public int[][] merge(int[][] intervals) {\n        // Your solution here\n    }\n}',
      cpp: 'class Solution {\npublic:\n    vector<vector<int>> merge(vector<vector<int>>& intervals) {\n        // Your solution here\n    }\n};',
    },
    time_limit_ms: 1000,
    memory_limit_mb: 256,
  },
  {
    id: 'p5',
    title: 'Climbing Stairs',
    description: `You are climbing a staircase. It takes n steps to reach the top.\n\nEach time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?`,
    difficulty: 'easy',
    topic: 'Dynamic Programming',
    examples: [
      { input: 'n = 2', output: '2', explanation: 'There are two ways to climb to the top.\n1. 1 step + 1 step\n2. 2 steps' },
      { input: 'n = 3', output: '3', explanation: '1. 1 step + 1 step + 1 step\n2. 1 step + 2 steps\n3. 2 steps + 1 step' },
    ],
    constraints: ['1 <= n <= 45'],
    starter_code: {
      javascript: 'function climbStairs(n) {\n    // Your solution here\n}',
      python: 'def climbStairs(n: int) -> int:\n    # Your solution here\n    pass',
      java: 'class Solution {\n    public int climbStairs(int n) {\n        // Your solution here\n    }\n}',
      cpp: 'class Solution {\npublic:\n    int climbStairs(int n) {\n        // Your solution here\n    }\n};',
    },
    time_limit_ms: 1000,
    memory_limit_mb: 256,
  },
  {
    id: 'p6',
    title: 'Reverse Linked List',
    description: `Given the head of a singly linked list, reverse the list, and return the reversed list.`,
    difficulty: 'easy',
    topic: 'Linked List',
    examples: [
      { input: 'head = [1,2,3,4,5]', output: '[5,4,3,2,1]' },
      { input: 'head = [1,2]', output: '[2,1]' },
    ],
    constraints: ['The number of nodes in the list is the range [0, 5000]', '-5000 <= Node.val <= 5000'],
    starter_code: {
      javascript: 'function reverseList(head) {\n    // Your solution here\n}',
      python: 'def reverseList(head: Optional[ListNode]) -> Optional[ListNode]:\n    # Your solution here\n    pass',
      java: 'class Solution {\n    public ListNode reverseList(ListNode head) {\n        // Your solution here\n    }\n}',
      cpp: 'class Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        // Your solution here\n    }\n};',
    },
    time_limit_ms: 1000,
    memory_limit_mb: 256,
  },
  {
    id: 'p7',
    title: '3Sum',
    description: `Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.\n\nNotice that the solution set must not contain duplicate triplets.`,
    difficulty: 'medium',
    topic: 'Two Pointers',
    examples: [
      { input: 'nums = [-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]', explanation: 'The distinct triplets are [-1,0,1] and [-1,-1,2].' },
      { input: 'nums = [0,1,1]', output: '[]' },
      { input: 'nums = [0,0,0]', output: '[[0,0,0]]' },
    ],
    constraints: ['3 <= nums.length <= 3000', '-10^5 <= nums[i] <= 10^5'],
    starter_code: {
      javascript: 'function threeSum(nums) {\n    // Your solution here\n}',
      python: 'def threeSum(nums: list[int]) -> list[list[int]]:\n    # Your solution here\n    pass',
      java: 'class Solution {\n    public List<List<Integer>> threeSum(int[] nums) {\n        // Your solution here\n    }\n}',
      cpp: 'class Solution {\npublic:\n    vector<vector<int>> threeSum(vector<int>& nums) {\n        // Your solution here\n    }\n};',
    },
    time_limit_ms: 1000,
    memory_limit_mb: 256,
  },
  {
    id: 'p8',
    title: 'Longest Substring Without Repeating Characters',
    description: `Given a string s, find the length of the longest substring without repeating characters.`,
    difficulty: 'medium',
    topic: 'Sliding Window',
    examples: [
      { input: 's = "abcabcbb"', output: '3', explanation: 'The answer is "abc", with the length of 3.' },
      { input: 's = "bbbbb"', output: '1', explanation: 'The answer is "b", with the length of 1.' },
      { input: 's = "pwwkew"', output: '3', explanation: 'The answer is "wke", with the length of 3.' },
    ],
    constraints: ['0 <= s.length <= 5 * 10^4', 's consists of English letters, digits, symbols and spaces.'],
    starter_code: {
      javascript: 'function lengthOfLongestSubstring(s) {\n    // Your solution here\n}',
      python: 'def lengthOfLongestSubstring(s: str) -> int:\n    # Your solution here\n    pass',
      java: 'class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        // Your solution here\n    }\n}',
      cpp: 'class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        // Your solution here\n    }\n};',
    },
    time_limit_ms: 1000,
    memory_limit_mb: 256,
  },
  {
    id: 'p9',
    title: 'Binary Tree Level Order Traversal',
    description: `Given the root of a binary tree, return the level order traversal of its nodes' values. (i.e., from left to right, level by level).`,
    difficulty: 'medium',
    topic: 'Trees & BFS',
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[9,20],[15,7]]' },
      { input: 'root = [1]', output: '[[1]]' },
      { input: 'root = []', output: '[]' },
    ],
    constraints: ['The number of nodes in the tree is in the range [0, 2000].', '-1000 <= Node.val <= 1000'],
    starter_code: {
      javascript: 'function levelOrder(root) {\n    // Your solution here\n}',
      python: 'def levelOrder(root: Optional[TreeNode]) -> list[list[int]]:\n    # Your solution here\n    pass',
      java: 'class Solution {\n    public List<List<Integer>> levelOrder(TreeNode root) {\n        // Your solution here\n    }\n}',
      cpp: 'class Solution {\npublic:\n    vector<vector<int>> levelOrder(TreeNode* root) {\n        // Your solution here\n    }\n};',
    },
    time_limit_ms: 1000,
    memory_limit_mb: 256,
  },
  {
    id: 'p10',
    title: 'Coin Change',
    description: `You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money.\n\nReturn the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return -1.`,
    difficulty: 'medium',
    topic: 'Dynamic Programming',
    examples: [
      { input: 'coins = [1,2,5], amount = 11', output: '3', explanation: '11 = 5 + 5 + 1' },
      { input: 'coins = [2], amount = 3', output: '-1' },
      { input: 'coins = [1], amount = 0', output: '0' },
    ],
    constraints: ['1 <= coins.length <= 12', '1 <= coins[i] <= 2^31 - 1', '0 <= amount <= 10^4'],
    starter_code: {
      javascript: 'function coinChange(coins, amount) {\n    // Your solution here\n}',
      python: 'def coinChange(coins: list[int], amount: int) -> int:\n    # Your solution here\n    pass',
      java: 'class Solution {\n    public int coinChange(int[] coins, int amount) {\n        // Your solution here\n    }\n}',
      cpp: 'class Solution {\npublic:\n    int coinChange(vector<int>& coins, int amount) {\n        // Your solution here\n    }\n};',
    },
    time_limit_ms: 1000,
    memory_limit_mb: 256,
  },
  {
    id: 'p11',
    title: 'Search in Rotated Sorted Array',
    description: `There is an integer array nums sorted in ascending order (with distinct values).\n\nGiven the array nums after rotation and an integer target, return the index of target if it is in nums, or -1 if it is not in nums.\n\nYou must write an algorithm with O(log n) runtime complexity.`,
    difficulty: 'medium',
    topic: 'Binary Search',
    examples: [
      { input: 'nums = [4,5,6,7,0,1,2], target = 0', output: '4' },
      { input: 'nums = [4,5,6,7,0,1,2], target = 3', output: '-1' },
      { input: 'nums = [1], target = 0', output: '-1' },
    ],
    constraints: ['1 <= nums.length <= 5000', '-10^4 <= nums[i] <= 10^4', 'All values of nums are unique.'],
    starter_code: {
      javascript: 'function search(nums, target) {\n    // Your solution here\n}',
      python: 'def search(nums: list[int], target: int) -> int:\n    # Your solution here\n    pass',
      java: 'class Solution {\n    public int search(int[] nums, int target) {\n        // Your solution here\n    }\n}',
      cpp: 'class Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        // Your solution here\n    }\n};',
    },
    time_limit_ms: 1000,
    memory_limit_mb: 256,
  },
  {
    id: 'p12',
    title: 'Trapping Rain Water',
    description: `Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.`,
    difficulty: 'hard',
    topic: 'Two Pointers & Stack',
    examples: [
      { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6', explanation: '6 units of rain water are trapped.' },
      { input: 'height = [4,2,0,3,2,5]', output: '9' },
    ],
    constraints: ['n == height.length', '1 <= n <= 2 * 10^4', '0 <= height[i] <= 10^5'],
    starter_code: {
      javascript: 'function trap(height) {\n    // Your solution here\n}',
      python: 'def trap(height: list[int]) -> int:\n    # Your solution here\n    pass',
      java: 'class Solution {\n    public int trap(int[] height) {\n        // Your solution here\n    }\n}',
      cpp: 'class Solution {\npublic:\n    int trap(vector<int>& height) {\n        // Your solution here\n    }\n};',
    },
    time_limit_ms: 1000,
    memory_limit_mb: 256,
  },
];

export const mockCompanies: Company[] = [
  { id: 'google', name: 'Google', logo: '🔍', difficulty: 'very_hard', focus_areas: ['Algorithms', 'System Design', 'Behavioral'], style: 'Highly algorithmic, multiple rounds' },
  { id: 'microsoft', name: 'Microsoft', logo: '⊞', difficulty: 'hard', focus_areas: ['DSA', 'System Design', 'Culture Fit'], style: 'Balanced technical and behavioral' },
  { id: 'amazon', name: 'Amazon', logo: '📦', difficulty: 'hard', focus_areas: ['Leadership Principles', 'System Design', 'Coding'], style: 'Heavy on Leadership Principles (STAR method)' },
  { id: 'infosys', name: 'Infosys', logo: '🏢', difficulty: 'medium', focus_areas: ['Aptitude', 'Verbal', 'Coding Basics'], style: 'Aptitude + basic coding + HR' },
  { id: 'tcs', name: 'TCS', logo: '💼', difficulty: 'medium', focus_areas: ['Communication', 'Logical Reasoning', 'Coding'], style: 'NQT pattern — verbal, aptitude, coding' },
  { id: 'zoho', name: 'Zoho', logo: '⚡', difficulty: 'hard', focus_areas: ['Programming', 'Logic', 'Domain Knowledge'], style: 'Multi-round programming focused' },
  { id: 'freshworks', name: 'Freshworks', logo: '🌟', difficulty: 'medium', focus_areas: ['JavaScript', 'React', 'Problem Solving'], style: 'Product-focused, UI/UX awareness' },
];

export const mockJobRoles: JobRole[] = [
  { id: 'sde', title: 'Software Developer', category: 'Engineering', icon: '💻', required_skills: ['DSA', 'System Design', 'OOP', 'Databases'], typical_questions: 15 },
  { id: 'frontend', title: 'Frontend Developer', category: 'Engineering', icon: '🎨', required_skills: ['React', 'CSS', 'JavaScript', 'TypeScript'], typical_questions: 12 },
  { id: 'backend', title: 'Backend Developer', category: 'Engineering', icon: '⚙️', required_skills: ['Node.js', 'Databases', 'APIs', 'Microservices'], typical_questions: 14 },
  { id: 'ai_ml', title: 'AI/ML Engineer', category: 'AI', icon: '🤖', required_skills: ['Python', 'ML Algorithms', 'Deep Learning', 'Statistics'], typical_questions: 16 },
  { id: 'data_analyst', title: 'Data Analyst', category: 'Data', icon: '📊', required_skills: ['SQL', 'Python', 'Statistics', 'Visualization'], typical_questions: 12 },
  { id: 'java_dev', title: 'Java Developer', category: 'Engineering', icon: '☕', required_skills: ['Core Java', 'Spring Boot', 'Microservices', 'JPA'], typical_questions: 14 },
  { id: 'python_dev', title: 'Python Developer', category: 'Engineering', icon: '🐍', required_skills: ['Python', 'Django/Flask', 'APIs', 'Testing'], typical_questions: 13 },
  { id: 'hr', title: 'HR Round', category: 'HR', icon: '👥', required_skills: ['Communication', 'Behavioral', 'Teamwork'], typical_questions: 10 },
  { id: 'marketing', title: 'Marketing', category: 'Business', icon: '📣', required_skills: ['Digital Marketing', 'Analytics', 'Communication'], typical_questions: 10 },
];

export const simulatedInterviewQuestions: Record<string, string[]> = {
  sde: [
    "What is the difference between a process and a thread? Explain context switching.",
    "Walk me through how you would design a scalable URL shortener like bit.ly. What database would you choose?",
    "Explain the concept of polymorphic behavior in OOP with an example.",
    "What is the time complexity of quicksort in the worst case, and how can you mitigate it?",
    "Describe the four ACID properties in database management systems.",
    "How does a hash map resolve collisions internally?",
    "Explain the SOLID principles and give an example of the Single Responsibility Principle.",
    "Tell me about a time you optimized a piece of code that was running too slowly."
  ],
  frontend: [
    "Explain the difference between React's useEffect and useLayoutEffect. When would you use each?",
    "How does the Virtual DOM work and why is it more performant than direct DOM manipulation?",
    "What are the key differences between CSS Grid and Flexbox? When should you use Grid?",
    "How would you optimize a React application that is rendering slowly?",
    "Explain the concept of closures in JavaScript with a practical example.",
    "What are Web Vitals and why are they important for SEO and UX?",
    "How do you ensure a web application is accessible (a11y) to all users?",
    "Describe event delegation in JavaScript and its benefits."
  ],
  backend: [
    "Explain the differences between REST and GraphQL. When would you choose one over the other?",
    "How do you handle database migrations in a production environment without downtime?",
    "Describe how OAuth 2.0 works and the role of JWTs.",
    "What is the N+1 query problem and how do you solve it in an ORM?",
    "Explain how load balancers distribute traffic and handle sticky sessions.",
    "What is the CAP theorem and how does it affect distributed systems design?",
    "How would you implement caching for a read-heavy API?",
    "Tell me about a time you had to debug a memory leak in a backend service."
  ],
  ai_ml: [
    "Explain the bias-variance tradeoff in machine learning.",
    "What is the difference between L1 (Lasso) and L2 (Ridge) regularization?",
    "Describe how a Convolutional Neural Network (CNN) extracts features from an image.",
    "How do you handle imbalanced datasets in a classification problem?",
    "Explain the concept of attention mechanisms in Transformers.",
    "What evaluation metrics would you use for a highly skewed classification dataset?",
    "How do you prevent overfitting in deep neural networks?",
    "Tell me about a time you deployed an ML model to production."
  ],
  data_analyst: [
    "Write a SQL query to find the second highest salary in an employee table.",
    "Explain the difference between a LEFT JOIN and an INNER JOIN.",
    "What is the difference between structured, semi-structured, and unstructured data?",
    "How do you handle missing values or outliers in a dataset?",
    "Describe a time when you used data visualization to uncover a surprising insight.",
    "Explain the concept of statistical significance and p-values.",
    "What is A/B testing and how do you determine if the results are valid?",
    "Walk me through your process of cleaning a messy dataset."
  ],
  java_dev: [
    "Explain the difference between an Abstract Class and an Interface in Java 8+.",
    "How does Garbage Collection work in Java? Describe the generational GC model.",
    "What are the differences between HashMap and ConcurrentHashMap?",
    "Explain how Spring Boot's dependency injection and inversion of control work.",
    "What is the volatile keyword in Java and when should it be used?",
    "Describe the lifecycle of a Spring Bean.",
    "How do you handle transactions in a Spring Boot application?",
    "Tell me about a time you optimized a Java application for high throughput."
  ],
  python_dev: [
    "What is the Global Interpreter Lock (GIL) in Python and how does it affect multithreading?",
    "Explain the difference between decorators and generators in Python.",
    "How does memory management work in Python? What is reference counting?",
    "What are the differences between a tuple and a list? When would you use a tuple?",
    "Describe how Django's ORM or SQLAlchemy handles database connections.",
    "What are Python's magic methods (dunder methods)? Give an example.",
    "How would you write a scalable REST API using FastAPI or Flask?",
    "Tell me about a time you had to optimize Python code for better performance."
  ],
  hr: [
    "Tell me about yourself and your journey as a software developer.",
    "Describe a challenging project you worked on and how you overcame technical obstacles.",
    "Where do you see your career progressing in the next 3 to 5 years?",
    "Tell me about a time you had a disagreement with a team member. How did you resolve it?",
    "What are your greatest professional strengths and areas for improvement?",
    "Describe a situation where you had to meet a tight deadline. How did you prioritize your work?",
    "Why are you interested in joining our company specifically?",
    "What is your expected salary range for this role?"
  ],
  marketing: [
    "How would you define the target audience for a new B2B SaaS product?",
    "Describe a successful marketing campaign you ran. What metrics did you use to measure success?",
    "What is the difference between SEO and SEM? How do they complement each other?",
    "How do you approach content marketing to drive organic growth?",
    "Explain how you would allocate a marketing budget across different channels.",
    "Tell me about a time a marketing strategy failed and what you learned from it.",
    "How do you use data analytics to optimize conversion rates?",
    "What strategies would you use to increase customer retention and reduce churn?"
  ],
};

export const mockChatMessages: ChatMessage[] = [
  { id: '1', role: 'assistant', content: 'Hello! I\'m your AI placement mentor. I can help you with DSA, system design, HR questions, resume tips, and more. What would you like to learn today?', timestamp: new Date(Date.now() - 60000).toISOString() },
];

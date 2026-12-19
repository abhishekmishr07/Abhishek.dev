export const TRACK_META = {
  fullstack: {
    id: 'fullstack',
    label: 'Full Stack AI',
    fullName: 'Full Stack (MERN) AI Engineer',
  },
  dsa: {
    id: 'dsa',
    label: 'DSA Mastery',
    fullName: 'DSA Mastery (Basic → Advanced)',
  },
}

export const INITIAL_PHASES = [
  // Track A: Full Stack (MERN) AI Engineer
  {
    id: 'fs-p1',
    track: 'fullstack',
    order: 1,
    shortLabel: 'Web & JS',
    title: 'Web & JS Foundations',
    level: 'Basic',
  },
  {
    id: 'fs-p2',
    track: 'fullstack',
    order: 2,
    shortLabel: 'Frontend',
    title: 'Frontend Mastery (React & Next.js)',
    level: 'Basic',
  },
  {
    id: 'fs-p3',
    track: 'fullstack',
    order: 3,
    shortLabel: 'Backend & DB',
    title: 'Backend, DB & System Design',
    level: 'Intermediate',
  },
  {
    id: 'fs-p4',
    track: 'fullstack',
    order: 4,
    shortLabel: 'AI & RAG',
    title: 'AI & LLM Engineering',
    level: 'Intermediate',
  },
  {
    id: 'fs-p5',
    track: 'fullstack',
    order: 5,
    shortLabel: 'AI Agents',
    title: 'AI Agents & Production Deploy',
    level: 'Advanced',
  },

  // Track B: DSA Mastery
  {
    id: 'dsa-p1',
    track: 'dsa',
    order: 1,
    shortLabel: 'Complexity & Maths',
    title: 'Complexity & Basic Maths',
    level: 'Basic',
  },
  {
    id: 'dsa-p2',
    track: 'dsa',
    order: 2,
    shortLabel: 'Arrays & Strings',
    title: 'Arrays & Strings',
    level: 'Basic',
  },
  {
    id: 'dsa-p3',
    track: 'dsa',
    order: 3,
    shortLabel: 'Searching & Sorting',
    title: 'Searching & Sorting',
    level: 'Basic',
  },
  {
    id: 'dsa-p4',
    track: 'dsa',
    order: 4,
    shortLabel: 'List, Stack & Queue',
    title: 'Linked List, Stack & Queue',
    level: 'Intermediate',
  },
  {
    id: 'dsa-p5',
    track: 'dsa',
    order: 5,
    shortLabel: 'Trees, BST & Tries',
    title: 'Trees, BST & Tries',
    level: 'Intermediate',
  },
  {
    id: 'dsa-p6',
    track: 'dsa',
    order: 6,
    shortLabel: 'Heaps & Backtracking',
    title: 'Heaps, Greedy & Backtracking',
    level: 'Intermediate',
  },
  {
    id: 'dsa-p7',
    track: 'dsa',
    order: 7,
    shortLabel: 'Graphs',
    title: 'Graphs',
    level: 'Advanced',
  },
  {
    id: 'dsa-p8',
    track: 'dsa',
    order: 8,
    shortLabel: 'Dynamic Prog.',
    title: 'Dynamic Programming',
    level: 'Advanced',
  },
]

function createTopic({ id, track, phaseId, order, title, tag, level }) {
  return {
    id,
    track,
    phaseId,
    order,
    title,
    tag,
    level,
    status: 'not_started', // 'not_started' | 'in_progress' | 'completed'
    startDate: null,
    targetDays: null,
    targetEndDate: null,
    completedAt: null,
    completedDateKey: null,
    notes: '',
    codeSnippet: '',
    resources: [], // { id, title, url, type }
    videos: [], // { id, title, url, embedUrl, addedAt, timestampNote }
    problems: [], // DSA: { id, title, url, difficulty, timeTaken, approach, resolveLater }
    revisions: [], // { intervalDays, label, dueDate, revisedAt }
    isCustom: false,
  }
}

export const INITIAL_TOPICS = [
  // Full Stack AI - Phase 1
  createTopic({ id: 'fs-1-1', track: 'fullstack', phaseId: 'fs-p1', order: 1, title: 'HTML5 Semantics & Accessibility', tag: 'HTML5', level: 'Basic' }),
  createTopic({ id: 'fs-1-2', track: 'fullstack', phaseId: 'fs-p1', order: 2, title: 'CSS3 Flexbox, Grid & Responsive Design', tag: 'CSS3', level: 'Basic' }),
  createTopic({ id: 'fs-1-3', track: 'fullstack', phaseId: 'fs-p1', order: 3, title: 'JavaScript Basics (Types, Loops, Functions, Scope)', tag: 'JS Core', level: 'Basic' }),
  createTopic({ id: 'fs-1-4', track: 'fullstack', phaseId: 'fs-p1', order: 4, title: 'Modern JS (ES6+, Closures, Destructuring, Modules)', tag: 'ES6+', level: 'Basic' }),
  createTopic({ id: 'fs-1-5', track: 'fullstack', phaseId: 'fs-p1', order: 5, title: 'Async JS (Event Loop, Promises, async/await, Fetch)', tag: 'Async JS', level: 'Basic' }),
  createTopic({ id: 'fs-1-6', track: 'fullstack', phaseId: 'fs-p1', order: 6, title: 'TypeScript Fundamentals (Types, Interfaces, Generics)', tag: 'TS', level: 'Basic' }),

  // Full Stack AI - Phase 2
  createTopic({ id: 'fs-2-1', track: 'fullstack', phaseId: 'fs-p2', order: 1, title: 'React Core (JSX, Props, State, Lists & Keys)', tag: 'React', level: 'Basic' }),
  createTopic({ id: 'fs-2-2', track: 'fullstack', phaseId: 'fs-p2', order: 2, title: 'React Hooks (useState, useEffect, useRef, useMemo, useCallback)', tag: 'Hooks', level: 'Basic' }),
  createTopic({ id: 'fs-2-3', track: 'fullstack', phaseId: 'fs-p2', order: 3, title: 'State Management (Context API & Zustand / Redux Toolkit)', tag: 'State', level: 'Intermediate' }),
  createTopic({ id: 'fs-2-4', track: 'fullstack', phaseId: 'fs-p2', order: 4, title: 'Tailwind CSS & Reusable Component Architecture', tag: 'Tailwind', level: 'Basic' }),
  createTopic({ id: 'fs-2-5', track: 'fullstack', phaseId: 'fs-p2', order: 5, title: 'Next.js App Router, SSR, SSG & Server Actions', tag: 'Next.js', level: 'Intermediate' }),

  // Full Stack AI - Phase 3
  createTopic({ id: 'fs-3-1', track: 'fullstack', phaseId: 'fs-p3', order: 1, title: 'Node.js Runtime, Event Loop & Streams', tag: 'Node.js', level: 'Intermediate' }),
  createTopic({ id: 'fs-3-2', track: 'fullstack', phaseId: 'fs-p3', order: 2, title: 'Express.js REST APIs, Middleware & Error Handling', tag: 'Express', level: 'Intermediate' }),
  createTopic({ id: 'fs-3-3', track: 'fullstack', phaseId: 'fs-p3', order: 3, title: 'Authentication & Security (JWT, bcrypt, OAuth, Rate Limiting)', tag: 'Auth', level: 'Intermediate' }),
  createTopic({ id: 'fs-3-4', track: 'fullstack', phaseId: 'fs-p3', order: 4, title: 'MongoDB & Mongoose (Aggregation, Indexing, Relations)', tag: 'MongoDB', level: 'Intermediate' }),
  createTopic({ id: 'fs-3-5', track: 'fullstack', phaseId: 'fs-p3', order: 5, title: 'SQL & PostgreSQL / MySQL (Joins, Transactions, Normalization)', tag: 'SQL', level: 'Intermediate' }),
  createTopic({ id: 'fs-3-6', track: 'fullstack', phaseId: 'fs-p3', order: 6, title: 'Redis Caching, Pub/Sub & Background Queues', tag: 'Redis', level: 'Advanced' }),
  createTopic({ id: 'fs-3-7', track: 'fullstack', phaseId: 'fs-p3', order: 7, title: 'Docker Basics, GitHub Actions CI/CD & System Design Basics', tag: 'DevOps', level: 'Advanced' }),

  // Full Stack AI - Phase 4
  createTopic({ id: 'fs-4-1', track: 'fullstack', phaseId: 'fs-p4', order: 1, title: 'Python Essentials for AI Engineers (venv, pandas, requests, FastAPI)', tag: 'Python', level: 'Intermediate' }),
  createTopic({ id: 'fs-4-2', track: 'fullstack', phaseId: 'fs-p4', order: 2, title: 'Prompt Engineering & Structured JSON Outputs', tag: 'Prompting', level: 'Intermediate' }),
  createTopic({ id: 'fs-4-3', track: 'fullstack', phaseId: 'fs-p4', order: 3, title: 'LLM APIs Integration (OpenAI / Gemini API & Streaming Responses)', tag: 'LLM API', level: 'Intermediate' }),
  createTopic({ id: 'fs-4-4', track: 'fullstack', phaseId: 'fs-p4', order: 4, title: 'Embeddings & Vector Databases (Pinecone / Chroma / pgvector)', tag: 'Vectors', level: 'Intermediate' }),
  createTopic({ id: 'fs-4-5', track: 'fullstack', phaseId: 'fs-p4', order: 5, title: 'RAG Pipeline (Document Loaders, Chunking, Retrieval & Reranking)', tag: 'RAG', level: 'Advanced' }),
  createTopic({ id: 'fs-4-6', track: 'fullstack', phaseId: 'fs-p4', order: 6, title: 'LLM Evaluation, Hallucination Guardrails & Token Cost Tracking', tag: 'LLMOps', level: 'Advanced' }),

  // Full Stack AI - Phase 5
  createTopic({ id: 'fs-5-1', track: 'fullstack', phaseId: 'fs-p5', order: 1, title: 'Function / Tool Calling & Multi-Step AI Agents', tag: 'Agents', level: 'Advanced' }),
  createTopic({ id: 'fs-5-2', track: 'fullstack', phaseId: 'fs-p5', order: 2, title: 'Vercel AI SDK & Streaming Chat UI in React/Next.js', tag: 'AI SDK', level: 'Advanced' }),
  createTopic({ id: 'fs-5-3', track: 'fullstack', phaseId: 'fs-p5', order: 3, title: 'Building & Deploying Full-Stack AI SaaS (Vercel, Render, Railway)', tag: 'Deploy', level: 'Advanced' }),

  // DSA Mastery - Phase 1
  createTopic({ id: 'dsa-1-1', track: 'dsa', phaseId: 'dsa-p1', order: 1, title: 'Time & Space Complexity (Big-O, Big-Theta, Big-Omega)', tag: 'Big-O', level: 'Basic' }),
  createTopic({ id: 'dsa-1-2', track: 'dsa', phaseId: 'dsa-p1', order: 2, title: 'Basic Maths (GCD, Sieve, Modular Arithmetic, Bit Manipulation)', tag: 'Maths', level: 'Basic' }),
  createTopic({ id: 'dsa-1-3', track: 'dsa', phaseId: 'dsa-p1', order: 3, title: 'Recursion Basics & Backtracking Intuition', tag: 'Recursion', level: 'Basic' }),

  // DSA Mastery - Phase 2
  createTopic({ id: 'dsa-2-1', track: 'dsa', phaseId: 'dsa-p2', order: 1, title: 'Array Traversal, Prefix Sum & Hashing', tag: 'O(n)', level: 'Basic' }),
  createTopic({ id: 'dsa-2-2', track: 'dsa', phaseId: 'dsa-p2', order: 2, title: 'Two Pointers Pattern', tag: 'O(n)', level: 'Basic' }),
  createTopic({ id: 'dsa-2-3', track: 'dsa', phaseId: 'dsa-p2', order: 3, title: 'Sliding Window (Fixed & Variable Size)', tag: 'O(n)', level: 'Basic' }),
  createTopic({ id: 'dsa-2-4', track: 'dsa', phaseId: 'dsa-p2', order: 4, title: "Kadane's Algorithm & Subarray Problems", tag: 'O(n)', level: 'Basic' }),
  createTopic({ id: 'dsa-2-5', track: 'dsa', phaseId: 'dsa-p2', order: 5, title: 'String Manipulation & Pattern Matching', tag: 'Strings', level: 'Basic' }),

  // DSA Mastery - Phase 3
  createTopic({ id: 'dsa-3-1', track: 'dsa', phaseId: 'dsa-p3', order: 1, title: 'Merge Sort, Quick Sort & Sorting Internals', tag: 'O(n log n)', level: 'Basic' }),
  createTopic({ id: 'dsa-3-2', track: 'dsa', phaseId: 'dsa-p3', order: 2, title: 'Binary Search (1D & 2D Arrays)', tag: 'O(log n)', level: 'Basic' }),
  createTopic({ id: 'dsa-3-3', track: 'dsa', phaseId: 'dsa-p3', order: 3, title: 'Binary Search on Answer (Allocation, Koko Eating Bananas)', tag: 'O(n log M)', level: 'Intermediate' }),

  // DSA Mastery - Phase 4
  createTopic({ id: 'dsa-4-1', track: 'dsa', phaseId: 'dsa-p4', order: 1, title: 'Singly & Doubly Linked List (Reversal, Fast/Slow Pointers)', tag: 'LinkedList', level: 'Intermediate' }),
  createTopic({ id: 'dsa-4-2', track: 'dsa', phaseId: 'dsa-p4', order: 2, title: 'Stack & Queue Basics + Valid Parentheses', tag: 'LIFO/FIFO', level: 'Basic' }),
  createTopic({ id: 'dsa-4-3', track: 'dsa', phaseId: 'dsa-p4', order: 3, title: 'Monotonic Stack (Next Greater Element, Histogram)', tag: 'O(n)', level: 'Intermediate' }),
  createTopic({ id: 'dsa-4-4', track: 'dsa', phaseId: 'dsa-p4', order: 4, title: 'LRU Cache & Deque Sliding Window', tag: 'O(1)', level: 'Intermediate' }),

  // DSA Mastery - Phase 5
  createTopic({ id: 'dsa-5-1', track: 'dsa', phaseId: 'dsa-p5', order: 1, title: 'Binary Tree Traversals (DFS In/Pre/Post, BFS Level Order)', tag: 'O(n)', level: 'Intermediate' }),
  createTopic({ id: 'dsa-5-2', track: 'dsa', phaseId: 'dsa-p5', order: 2, title: 'Height, Diameter, Balanced Tree & LCA', tag: 'DFS', level: 'Intermediate' }),
  createTopic({ id: 'dsa-5-3', track: 'dsa', phaseId: 'dsa-p5', order: 3, title: 'Binary Search Tree (Insert, Delete, Validate, Kth Smallest)', tag: 'O(h)', level: 'Intermediate' }),
  createTopic({ id: 'dsa-5-4', track: 'dsa', phaseId: 'dsa-p5', order: 4, title: 'Trie (Prefix Tree) Implementation', tag: 'O(L)', level: 'Intermediate' }),

  // DSA Mastery - Phase 6
  createTopic({ id: 'dsa-6-1', track: 'dsa', phaseId: 'dsa-p6', order: 1, title: 'Priority Queue / Heaps (Top-K Elements, Median Stream)', tag: 'O(n log k)', level: 'Intermediate' }),
  createTopic({ id: 'dsa-6-2', track: 'dsa', phaseId: 'dsa-p6', order: 2, title: 'Greedy Algorithms (Interval Scheduling, Jump Game)', tag: 'Greedy', level: 'Intermediate' }),
  createTopic({ id: 'dsa-6-3', track: 'dsa', phaseId: 'dsa-p6', order: 3, title: 'Backtracking (Subsets, Permutations, Combination Sum, N-Queens)', tag: 'Backtrack', level: 'Intermediate' }),

  // DSA Mastery - Phase 7
  createTopic({ id: 'dsa-7-1', track: 'dsa', phaseId: 'dsa-p7', order: 1, title: 'Graph Representation, BFS & DFS', tag: 'O(V+E)', level: 'Advanced' }),
  createTopic({ id: 'dsa-7-2', track: 'dsa', phaseId: 'dsa-p7', order: 2, title: "Cycle Detection & Topological Sort (Kahn's Algorithm)", tag: 'O(V+E)', level: 'Advanced' }),
  createTopic({ id: 'dsa-7-3', track: 'dsa', phaseId: 'dsa-p7', order: 3, title: 'Shortest Path (Dijkstra, Bellman-Ford, 0-1 BFS)', tag: 'O(E log V)', level: 'Advanced' }),
  createTopic({ id: 'dsa-7-4', track: 'dsa', phaseId: 'dsa-p7', order: 4, title: 'Disjoint Set Union (DSU) & Minimum Spanning Tree', tag: 'DSU/MST', level: 'Advanced' }),

  // DSA Mastery - Phase 8
  createTopic({ id: 'dsa-8-1', track: 'dsa', phaseId: 'dsa-p8', order: 1, title: '1D DP (Climbing Stairs, House Robber, Coin Change)', tag: 'O(n)', level: 'Advanced' }),
  createTopic({ id: 'dsa-8-2', track: 'dsa', phaseId: 'dsa-p8', order: 2, title: '2D / Grid DP (Unique Paths, Min Path Sum)', tag: 'O(m·n)', level: 'Advanced' }),
  createTopic({ id: 'dsa-8-3', track: 'dsa', phaseId: 'dsa-p8', order: 3, title: 'Subsequences & Knapsack (0/1, Unbounded, LCS)', tag: 'O(n·W)', level: 'Advanced' }),
  createTopic({ id: 'dsa-8-4', track: 'dsa', phaseId: 'dsa-p8', order: 4, title: 'Longest Increasing Subsequence (LIS) & DP on Strings', tag: 'O(n log n)', level: 'Advanced' }),
  createTopic({ id: 'dsa-8-5', track: 'dsa', phaseId: 'dsa-p8', order: 5, title: 'DP on Trees & State Compression Intro', tag: 'Bitmask', level: 'Advanced' }),
]

export const DEFAULT_PROFILE = {
  fullName: 'Abhishek Mishra',
  subtitle: 'Becoming a Full Stack (MERN) AI Engineer',
  avatar: null,
  githubUrl: 'https://github.com/abhishekmishr07',
  linkedinHandle: 'abhishek-mishra',
}

export const DEFAULT_TOP_THREE = [
  { id: 'goal-1', text: '', done: false },
  { id: 'goal-2', text: '', done: false },
  { id: 'goal-3', text: '', done: false },
]

export function createInitialState() {
  return {
    version: 2,
    theme: 'dark',
    profile: { ...DEFAULT_PROFILE },
    phases: INITIAL_PHASES.map((p) => ({ ...p })),
    topics: INITIAL_TOPICS.map((t) => ({
      ...t,
      resources: [],
      videos: [],
      problems: [],
      revisions: [],
    })),
    activeTopicId: null,
    lastActiveTopicId: null,
    heatmap: {}, // { 'YYYY-MM-DD': count }
    studyTimeByDate: {}, // { 'YYYY-MM-DD': seconds }
    stopwatch: {
      elapsedSeconds: 0,
      startedAt: null, // ISO/ms timestamp when running
      running: false,
    },
    topThreeGoals: DEFAULT_TOP_THREE.map((g) => ({ ...g })),
    lastUpdated: new Date().toISOString(),
  }
}

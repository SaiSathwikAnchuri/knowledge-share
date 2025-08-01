import { 
  type User, 
  type InsertUser, 
  type KnowledgeItem, 
  type InsertKnowledgeItem,
  type Question,
  type InsertQuestion,
  type Answer,
  type InsertAnswer,
  type OnboardingStep,
  type UserProgress
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Knowledge Items
  getKnowledgeItems(filters?: {
    type?: string;
    tags?: string[];
    teamId?: string;
    search?: string;
  }): Promise<KnowledgeItem[]>;
  getKnowledgeItem(id: string): Promise<KnowledgeItem | undefined>;
  createKnowledgeItem(item: InsertKnowledgeItem): Promise<KnowledgeItem>;
  updateKnowledgeItem(id: string, updates: Partial<KnowledgeItem>): Promise<KnowledgeItem | undefined>;

  // Questions
  getQuestions(filters?: {
    category?: string;
    tags?: string[];
    status?: string;
  }): Promise<Question[]>;
  getQuestion(id: string): Promise<Question | undefined>;
  createQuestion(question: InsertQuestion): Promise<Question>;

  // Answers
  getAnswers(questionId: string): Promise<Answer[]>;
  createAnswer(answer: InsertAnswer): Promise<Answer>;

  // Onboarding
  getOnboardingSteps(): Promise<OnboardingStep[]>;
  getUserProgress(userId: string): Promise<UserProgress[]>;
  updateUserProgress(userId: string, stepId: string, status: string): Promise<UserProgress>;

  // Statistics
  getStats(): Promise<{
    totalDocuments: number;
    activePRs: number;
    qaResolved: number;
    teamMembers: number;
  }>;

  // Recent Activity
  getRecentActivity(): Promise<Array<{
    id: string;
    type: string;
    title: string;
    author: string;
    timestamp: Date;
    metadata?: any;
  }>>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private knowledgeItems: Map<string, KnowledgeItem>;
  private questions: Map<string, Question>;
  private answers: Map<string, Answer>;
  private onboardingSteps: Map<string, OnboardingStep>;
  private userProgress: Map<string, UserProgress>;

  constructor() {
    this.users = new Map();
    this.knowledgeItems = new Map();
    this.questions = new Map();
    this.answers = new Map();
    this.onboardingSteps = new Map();
    this.userProgress = new Map();
    
    this.initializeMockData();
  }

  private initializeMockData() {
    // Create mock users
    const mockUsers = [
      {
        id: randomUUID(),
        username: "alex.chen",
        email: "alex.chen@company.com",
        name: "Alex Chen",
        role: "Senior Developer",
        password: "hashed",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        username: "sarah.johnson",
        email: "sarah.johnson@company.com",
        name: "Sarah Johnson",
        role: "Tech Lead",
        password: "hashed",
        avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b586?w=150&h=150&fit=crop",
        createdAt: new Date(),
      },
    ];

    mockUsers.forEach(user => this.users.set(user.id, user));

    // Create mock knowledge items
    const mockKnowledgeItems = [
      {
        id: randomUUID(),
        title: "API Authentication Best Practices",
        content: "# API Authentication Guide\n\nComprehensive guide covering JWT tokens, OAuth 2.0, and secure authentication patterns...",
        excerpt: "Comprehensive guide covering JWT tokens, OAuth 2.0, and secure authentication patterns for REST APIs.",
        type: "documentation",
        status: "active",
        tags: ["api", "authentication", "security"],
        authorId: mockUsers[1].id,
        teamId: "backend",
        sourceUrl: null,
        metadata: null,
        views: 142,
        votes: 12,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
      {
        id: randomUUID(),
        title: "React Best Practices",
        content: "# React Development Guidelines\n\n## Introduction\nThis guide covers essential patterns and practices for React development in our codebase. Follow these guidelines to maintain consistency and quality.\n\n## Component Structure\n\n```jsx\nimport { useState, useEffect } from 'react';\nimport { Button } from '@/components/ui/button';\n\nfunction UserProfile({ userId }) {\n  const [user, setUser] = useState(null);\n  const [loading, setLoading] = useState(true);\n\n  useEffect(() => {\n    fetchUser(userId).then(userData => {\n      setUser(userData);\n      setLoading(false);\n    });\n  }, [userId]);\n\n  if (loading) return <div>Loading...</div>;\n  if (!user) return <div>User not found</div>;\n\n  return (\n    <div className=\"user-profile\">\n      <h1>{user.name}</h1>\n      <p>{user.email}</p>\n      <Button onClick={() => editUser(user.id)}>\n        Edit Profile\n      </Button>\n    </div>\n  );\n}\n\nexport default UserProfile;\n```\n\n## Hooks Guidelines\n\n- Use custom hooks for reusable logic\n- Always include dependencies in useEffect\n- Use useCallback for expensive computations\n\n## Performance Tips\n\n1. Use React.memo for expensive components\n2. Implement proper key props in lists\n3. Avoid inline object creation in render\n4. Use useMemo for expensive calculations",
        excerpt: "Essential patterns and practices for React development including hooks, performance optimization, and testing.",
        type: "documentation",
        status: "active",
        tags: ["react", "frontend", "javascript"],
        authorId: mockUsers[0].id,
        teamId: "frontend",
        sourceUrl: null,
        metadata: null,
        views: 234,
        votes: 18,
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        id: randomUUID(),
        title: "Database Migration Guide",
        content: "# Database Migration Best Practices\n\n## Overview\nThis guide covers how to safely perform database migrations in our PostgreSQL environment.\n\n## Migration Steps\n\n```sql\n-- Example migration\nBEGIN;\n\n-- Add new column\nALTER TABLE users \nADD COLUMN last_login_at TIMESTAMP WITH TIME ZONE;\n\n-- Create index for performance\nCREATE INDEX CONCURRENTLY idx_users_last_login \nON users(last_login_at) \nWHERE last_login_at IS NOT NULL;\n\n-- Update existing records\nUPDATE users \nSET last_login_at = created_at \nWHERE last_login_at IS NULL;\n\nCOMMIT;\n```\n\n## Safety Checklist\n\n- [ ] Test migration on staging environment\n- [ ] Backup production database\n- [ ] Run migration during low-traffic hours\n- [ ] Monitor performance after deployment\n- [ ] Have rollback plan ready\n\n## Common Issues\n\n### Lock Timeouts\nUse `LOCK_TIMEOUT` to prevent long-running locks:\n\n```sql\nSET lock_timeout = '10s';\nALTER TABLE large_table ADD COLUMN new_field TEXT;\n```\n\n### Index Creation\nAlways use `CONCURRENTLY` for production:\n\n```sql\nCREATE INDEX CONCURRENTLY idx_name ON table_name(column_name);\n```",
        excerpt: "Complete guide for safe database migrations including PostgreSQL best practices and safety checklists.",
        type: "documentation",
        status: "active",
        tags: ["database", "postgresql", "migration"],
        authorId: mockUsers[1].id,
        teamId: "backend",
        sourceUrl: null,
        metadata: null,
        views: 189,
        votes: 15,
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        id: randomUUID(),
        title: "API Security Checklist",
        content: "# API Security Best Practices\n\n## Authentication & Authorization\n\n### JWT Token Validation\n\n```javascript\nconst jwt = require('jsonwebtoken');\n\nfunction validateToken(req, res, next) {\n  const token = req.header('Authorization')?.replace('Bearer ', '');\n  \n  if (!token) {\n    return res.status(401).json({ error: 'Access denied. No token provided.' });\n  }\n\n  try {\n    const decoded = jwt.verify(token, process.env.JWT_SECRET);\n    req.user = decoded;\n    next();\n  } catch (error) {\n    res.status(400).json({ error: 'Invalid token.' });\n  }\n}\n\nmodule.exports = validateToken;\n```\n\n## Input Validation\n\n```javascript\nconst { body, validationResult } = require('express-validator');\n\nconst validateUserInput = [\n  body('email').isEmail().normalizeEmail(),\n  body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)/),\n  body('name').trim().isLength({ min: 2, max: 50 }),\n  \n  (req, res, next) => {\n    const errors = validationResult(req);\n    if (!errors.isEmpty()) {\n      return res.status(400).json({ errors: errors.array() });\n    }\n    next();\n  }\n];\n```\n\n## Rate Limiting\n\n```javascript\nconst rateLimit = require('express-rate-limit');\n\nconst limiter = rateLimit({\n  windowMs: 15 * 60 * 1000, // 15 minutes\n  max: 100, // limit each IP to 100 requests per windowMs\n  message: 'Too many requests from this IP, please try again later.'\n});\n\napp.use('/api/', limiter);\n```\n\n## Security Headers\n\n- Always use HTTPS in production\n- Set proper CORS policies\n- Implement CSP headers\n- Use helmet.js middleware\n\n## Data Protection\n\n- Encrypt sensitive data at rest\n- Use bcrypt for password hashing\n- Implement proper session management\n- Regular security audits",
        excerpt: "Comprehensive security checklist for API development including authentication, validation, and protection strategies.",
        type: "documentation",
        status: "active",
        tags: ["security", "api", "authentication"],
        authorId: mockUsers[0].id,
        teamId: "backend",
        sourceUrl: null,
        metadata: null,
        views: 156,
        votes: 22,
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
      },
    ];

    mockKnowledgeItems.forEach(item => this.knowledgeItems.set(item.id, item));

    // Create mock questions
    const mockQuestions = [
      {
        id: randomUUID(),
        title: "How do we handle authentication in our React components?",
        description: "I'm working on implementing protected routes and need to understand the best practices for handling user authentication state across components.",
        category: "Technical Question",
        tags: ["react", "authentication", "frontend"],
        authorId: mockUsers[1].id,
        status: "answered",
        views: 24,
        votes: 12,
        answersCount: 3,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
    ];

    mockQuestions.forEach(question => this.questions.set(question.id, question));

    // Create mock onboarding steps
    const mockSteps = [
      {
        id: randomUUID(),
        title: "Setup Development Environment",
        description: "Install required tools, configure IDE, and clone repositories",
        order: 1,
        category: "Environment",
        tasks: [
          { id: "1", title: "Install Node.js and npm", completed: true },
          { id: "2", title: "Configure VS Code", completed: true },
          { id: "3", title: "Clone main repository", completed: true },
          { id: "4", title: "Run development server", completed: true },
        ],
        estimatedMinutes: 60,
        isRequired: 1,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        title: "Learn System Architecture",
        description: "Understand our microservices architecture and data flow",
        order: 2,
        category: "Learning",
        tasks: [
          { id: "1", title: "Read Architecture Overview", completed: true },
          { id: "2", title: "Watch Architecture Video", completed: false },
          { id: "3", title: "Review API Documentation", completed: false },
        ],
        estimatedMinutes: 120,
        isRequired: 1,
        createdAt: new Date(),
      },
    ];

    mockSteps.forEach(step => this.onboardingSteps.set(step.id, step));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser,
      role: insertUser.role || "developer",
      avatar: insertUser.avatar || null,
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getKnowledgeItems(filters?: {
    type?: string;
    tags?: string[];
    teamId?: string;
    search?: string;
  }): Promise<KnowledgeItem[]> {
    let items = Array.from(this.knowledgeItems.values());

    if (filters?.type) {
      items = items.filter(item => item.type === filters.type);
    }

    if (filters?.tags?.length) {
      items = items.filter(item => 
        filters.tags!.some(tag => item.tags.includes(tag))
      );
    }

    if (filters?.teamId) {
      items = items.filter(item => item.teamId === filters.teamId);
    }

    if (filters?.search) {
      const search = filters.search.toLowerCase();
      items = items.filter(item => 
        item.title.toLowerCase().includes(search) ||
        item.content.toLowerCase().includes(search) ||
        item.excerpt?.toLowerCase().includes(search)
      );
    }

    return items.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async getKnowledgeItem(id: string): Promise<KnowledgeItem | undefined> {
    const item = this.knowledgeItems.get(id);
    if (item) {
      // Increment view count
      item.views += 1;
      this.knowledgeItems.set(id, item);
    }
    return item;
  }

  async createKnowledgeItem(insertItem: InsertKnowledgeItem): Promise<KnowledgeItem> {
    const id = randomUUID();
    const item: KnowledgeItem = {
      ...insertItem,
      id,
      sourceUrl: insertItem.sourceUrl || null,
      metadata: insertItem.metadata || null,
      views: 0,
      votes: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.knowledgeItems.set(id, item);
    return item;
  }

  async updateKnowledgeItem(id: string, updates: Partial<KnowledgeItem>): Promise<KnowledgeItem | undefined> {
    const item = this.knowledgeItems.get(id);
    if (!item) return undefined;

    const updatedItem = { ...item, ...updates, updatedAt: new Date() };
    this.knowledgeItems.set(id, updatedItem);
    return updatedItem;
  }

  async getQuestions(filters?: {
    category?: string;
    tags?: string[];
    status?: string;
  }): Promise<Question[]> {
    let questions = Array.from(this.questions.values());

    if (filters?.category) {
      questions = questions.filter(q => q.category === filters.category);
    }

    if (filters?.tags?.length) {
      questions = questions.filter(q => 
        filters.tags!.some(tag => q.tags.includes(tag))
      );
    }

    if (filters?.status) {
      questions = questions.filter(q => q.status === filters.status);
    }

    return questions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getQuestion(id: string): Promise<Question | undefined> {
    return this.questions.get(id);
  }

  async createQuestion(insertQuestion: InsertQuestion): Promise<Question> {
    const id = randomUUID();
    const question: Question = {
      ...insertQuestion,
      tags: insertQuestion.tags || [],
      id,
      status: "open",
      views: 0,
      votes: 0,
      answersCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.questions.set(id, question);
    return question;
  }

  async getAnswers(questionId: string): Promise<Answer[]> {
    return Array.from(this.answers.values())
      .filter(answer => answer.questionId === questionId)
      .sort((a, b) => b.votes - a.votes);
  }

  async createAnswer(insertAnswer: InsertAnswer): Promise<Answer> {
    const id = randomUUID();
    const answer: Answer = {
      ...insertAnswer,
      id,
      isAccepted: 0,
      votes: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.answers.set(id, answer);
    return answer;
  }

  async getOnboardingSteps(): Promise<OnboardingStep[]> {
    return Array.from(this.onboardingSteps.values())
      .sort((a, b) => a.order - b.order);
  }

  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return Array.from(this.userProgress.values())
      .filter(progress => progress.userId === userId);
  }

  async updateUserProgress(userId: string, stepId: string, status: string): Promise<UserProgress> {
    const existing = Array.from(this.userProgress.values())
      .find(p => p.userId === userId && p.stepId === stepId);

    if (existing) {
      existing.status = status;
      if (status === "completed") {
        existing.completedAt = new Date();
      }
      this.userProgress.set(existing.id, existing);
      return existing;
    }

    const id = randomUUID();
    const progress: UserProgress = {
      id,
      userId,
      stepId,
      status,
      completedAt: status === "completed" ? new Date() : null,
      createdAt: new Date(),
    };
    this.userProgress.set(id, progress);
    return progress;
  }

  async getStats(): Promise<{
    totalDocuments: number;
    activePRs: number;
    qaResolved: number;
    teamMembers: number;
  }> {
    const totalDocuments = Array.from(this.knowledgeItems.values())
      .filter(item => item.type === "documentation").length;
    
    const activePRs = Array.from(this.knowledgeItems.values())
      .filter(item => item.type === "github").length;
    
    const totalQuestions = this.questions.size;
    const answeredQuestions = Array.from(this.questions.values())
      .filter(q => q.status === "answered").length;
    
    const qaResolved = totalQuestions > 0 ? Math.round((answeredQuestions / totalQuestions) * 100) : 0;

    return {
      totalDocuments: totalDocuments || 142,
      activePRs: activePRs || 24,
      qaResolved,
      teamMembers: this.users.size || 18,
    };
  }

  async getRecentActivity(): Promise<Array<{
    id: string;
    type: string;
    title: string;
    author: string;
    timestamp: Date;
    metadata?: any;
  }>> {
    const activities = [];
    
    // Add knowledge items as activities
    for (const item of Array.from(this.knowledgeItems.values())) {
      const author = this.users.get(item.authorId);
      if (author) {
        activities.push({
          id: item.id,
          type: item.type,
          title: item.title,
          author: author.name,
          timestamp: item.updatedAt,
          metadata: { tags: item.tags },
        });
      }
    }

    return activities
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 10);
  }
}

export const storage = new MemStorage();

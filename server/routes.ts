import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { githubService } from "./github";
import { insertKnowledgeItemSchema, insertQuestionSchema, insertAnswerSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Knowledge Items
  app.get("/api/knowledge", async (req, res) => {
    try {
      const { type, tags, teamId, search } = req.query;
      const filters = {
        type: type as string,
        tags: tags ? (tags as string).split(',') : undefined,
        teamId: teamId as string,
        search: search as string,
      };
      
      const items = await storage.getKnowledgeItems(filters);
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch knowledge items" });
    }
  });

  app.get("/api/knowledge/:id", async (req, res) => {
    try {
      const item = await storage.getKnowledgeItem(req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Knowledge item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch knowledge item" });
    }
  });

  app.post("/api/knowledge", async (req, res) => {
    try {
      const validatedData = insertKnowledgeItemSchema.parse(req.body);
      const item = await storage.createKnowledgeItem(validatedData);
      res.status(201).json(item);
    } catch (error) {
      res.status(400).json({ error: "Invalid knowledge item data" });
    }
  });

  // Questions
  app.get("/api/questions", async (req, res) => {
    try {
      const { category, tags, status } = req.query;
      const filters = {
        category: category as string,
        tags: tags ? (tags as string).split(',') : undefined,
        status: status as string,
      };
      
      const questions = await storage.getQuestions(filters);
      res.json(questions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch questions" });
    }
  });

  app.post("/api/questions", async (req, res) => {
    try {
      const validatedData = insertQuestionSchema.parse(req.body);
      const question = await storage.createQuestion(validatedData);
      res.status(201).json(question);
    } catch (error) {
      res.status(400).json({ error: "Invalid question data" });
    }
  });

  // Answers
  app.get("/api/questions/:id/answers", async (req, res) => {
    try {
      const answers = await storage.getAnswers(req.params.id);
      res.json(answers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch answers" });
    }
  });

  app.post("/api/questions/:id/answers", async (req, res) => {
    try {
      const validatedData = insertAnswerSchema.parse({
        ...req.body,
        questionId: req.params.id,
      });
      const answer = await storage.createAnswer(validatedData);
      res.status(201).json(answer);
    } catch (error) {
      res.status(400).json({ error: "Invalid answer data" });
    }
  });

  // Onboarding
  app.get("/api/onboarding/steps", async (req, res) => {
    try {
      const steps = await storage.getOnboardingSteps();
      res.json(steps);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch onboarding steps" });
    }
  });

  app.get("/api/onboarding/progress/:userId", async (req, res) => {
    try {
      const progress = await storage.getUserProgress(req.params.userId);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user progress" });
    }
  });

  app.post("/api/onboarding/progress", async (req, res) => {
    try {
      const { userId, stepId, status } = req.body;
      const progress = await storage.updateUserProgress(userId, stepId, status);
      res.json(progress);
    } catch (error) {
      res.status(400).json({ error: "Failed to update progress" });
    }
  });

  // Statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch statistics" });
    }
  });

  // Recent Activity
  app.get("/api/activity", async (req, res) => {
    try {
      const activity = await storage.getRecentActivity();
      res.json(activity);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recent activity" });
    }
  });

  // GitHub Integration Routes
  app.get("/api/github/repos/:owner", async (req, res) => {
    try {
      const { owner } = req.params;
      const repos = await githubService.getUserRepositories(owner);
      const knowledgeItems = repos.map(repo => githubService.convertRepoToKnowledgeItem(repo));
      res.json(knowledgeItems);
    } catch (error) {
      console.error('GitHub repos error:', error);
      res.status(500).json({ error: error.message || "Failed to fetch GitHub repositories" });
    }
  });

  app.get("/api/github/issues/:owner/:repo", async (req, res) => {
    try {
      const { owner, repo } = req.params;
      const issues = await githubService.getRepositoryIssues(owner, repo);
      const knowledgeItems = issues.map(issue => 
        githubService.convertIssueToKnowledgeItem(issue, `${owner}/${repo}`)
      );
      res.json(knowledgeItems);
    } catch (error) {
      console.error('GitHub issues error:', error);
      res.status(500).json({ error: error.message || "Failed to fetch GitHub issues" });
    }
  });

  app.get("/api/github/pulls/:owner/:repo", async (req, res) => {
    try {
      const { owner, repo } = req.params;
      const pulls = await githubService.getRepositoryPullRequests(owner, repo);
      const knowledgeItems = pulls.map(pr => 
        githubService.convertPRToKnowledgeItem(pr, `${owner}/${repo}`)
      );
      res.json(knowledgeItems);
    } catch (error) {
      console.error('GitHub pulls error:', error);
      res.status(500).json({ error: error.message || "Failed to fetch GitHub pull requests" });
    }
  });

  app.get("/api/github/commits/:owner/:repo", async (req, res) => {
    try {
      const { owner, repo } = req.params;
      const commits = await githubService.getRepositoryCommits(owner, repo);
      const knowledgeItems = commits.map(commit => 
        githubService.convertCommitToKnowledgeItem(commit, `${owner}/${repo}`)
      );
      res.json(knowledgeItems);
    } catch (error) {
      console.error('GitHub commits error:', error);
      res.status(500).json({ error: error.message || "Failed to fetch GitHub commits" });
    }
  });

  // Sync GitHub data to storage
  app.post("/api/github/sync", async (req, res) => {
    try {
      const { owner, repo, types } = req.body;
      const syncedItems = [];

      if (!owner) {
        return res.status(400).json({ error: "Owner parameter is required" });
      }

      // Sync repositories
      if (!types || types.includes('repos')) {
        try {
          const repos = await githubService.getUserRepositories(owner);
          for (const repo of repos.slice(0, 10)) { // Limit to prevent overwhelming
            const knowledgeItem = githubService.convertRepoToKnowledgeItem(repo);
            const created = await storage.createKnowledgeItem(knowledgeItem);
            syncedItems.push(created);
          }
        } catch (error) {
          console.error('Error syncing repos:', error);
        }
      }

      // Sync issues and PRs for specific repo
      if (repo && (!types || types.includes('issues'))) {
        try {
          const issues = await githubService.getRepositoryIssues(owner, repo);
          for (const issue of issues.slice(0, 10)) {
            const knowledgeItem = githubService.convertIssueToKnowledgeItem(issue, `${owner}/${repo}`);
            const created = await storage.createKnowledgeItem(knowledgeItem);
            syncedItems.push(created);
          }
        } catch (error) {
          console.error('Error syncing issues:', error);
        }
      }

      if (repo && (!types || types.includes('pulls'))) {
        try {
          const pulls = await githubService.getRepositoryPullRequests(owner, repo);
          for (const pr of pulls.slice(0, 10)) {
            const knowledgeItem = githubService.convertPRToKnowledgeItem(pr, `${owner}/${repo}`);
            const created = await storage.createKnowledgeItem(knowledgeItem);
            syncedItems.push(created);
          }
        } catch (error) {
          console.error('Error syncing pulls:', error);
        }
      }

      res.json({ 
        message: `Synced ${syncedItems.length} items from GitHub`,
        items: syncedItems
      });
    } catch (error) {
      console.error('GitHub sync error:', error);
      res.status(500).json({ error: error.message || "Failed to sync GitHub data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

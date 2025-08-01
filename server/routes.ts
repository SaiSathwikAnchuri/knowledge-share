import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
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

  const httpServer = createServer(app);
  return httpServer;
}

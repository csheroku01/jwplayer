import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertVideoHistorySchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Enable CORS for video streaming
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    next();
  });

  // Get video history
  app.get("/api/video-history", async (req, res) => {
    try {
      const history = await storage.getVideoHistory();
      res.json(history);
    } catch (error) {
      res.status(500).json({ 
        message: "Failed to fetch video history",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Add video to history
  app.post("/api/video-history", async (req, res) => {
    try {
      const videoData = insertVideoHistorySchema.parse(req.body);
      const historyItem = await storage.addToHistory(videoData);
      res.json(historyItem);
    } catch (error) {
      res.status(400).json({ 
        message: "Invalid video data",
        error: error instanceof Error ? error.message : "Validation failed"
      });
    }
  });

  // Clear video history
  app.delete("/api/video-history", async (req, res) => {
    try {
      await storage.clearHistory();
      res.json({ message: "History cleared successfully" });
    } catch (error) {
      res.status(500).json({ 
        message: "Failed to clear history",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Validate video URL
  app.post("/api/validate-url", async (req, res) => {
    try {
      const { url } = req.body;
      if (!url || typeof url !== 'string') {
        return res.status(400).json({ 
          valid: false, 
          message: "URL is required and must be a string" 
        });
      }

      const isValid = await storage.validateVideoUrl(url);
      res.json({ 
        valid: isValid,
        message: isValid ? "URL is valid" : "URL is not a valid video URL"
      });
    } catch (error) {
      res.status(500).json({ 
        valid: false,
        message: "Failed to validate URL",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

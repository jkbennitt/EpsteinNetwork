import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { insertDocumentSchema, insertNameSchema, insertTimelineEventSchema } from "@shared/schema";
import { initializeAI, isAIInitialized, analyzeDocumentContent, findPatterns, generateInsights } from "./ai-service";

export async function registerRoutes(app: Express): Promise<Server> {
  // Dashboard stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  // Documents
  app.get("/api/documents", async (req, res) => {
    try {
      const { page = 1, limit = 10, type, search } = req.query;
      const documents = await storage.getDocuments({
        page: Number(page),
        limit: Number(limit),
        type: type as string,
        search: search as string,
      });
      res.json(documents);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  app.get("/api/documents/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const document = await storage.getDocument(id);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch document" });
    }
  });

  app.post("/api/documents", async (req, res) => {
    try {
      const validatedData = insertDocumentSchema.parse(req.body);
      const document = await storage.createDocument(validatedData);
      res.status(201).json(document);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid document data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create document" });
    }
  });

  // Names
  app.get("/api/names", async (req, res) => {
    try {
      const { search, limit = 50 } = req.query;
      const names = await storage.getNames({
        search: search as string,
        limit: Number(limit),
      });
      res.json(names);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch names" });
    }
  });

  app.get("/api/names/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const name = await storage.getName(id);
      if (!name) {
        return res.status(404).json({ error: "Name not found" });
      }
      res.json(name);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch name" });
    }
  });

  app.post("/api/names", async (req, res) => {
    try {
      const validatedData = insertNameSchema.parse(req.body);
      const name = await storage.createName(validatedData);
      res.status(201).json(name);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid name data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create name" });
    }
  });

  // Network data
  app.get("/api/network", async (req, res) => {
    try {
      const { filter, layout } = req.query;
      const networkData = await storage.getNetworkData({
        filter: filter as string,
        layout: layout as string,
      });
      res.json(networkData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch network data" });
    }
  });

  // Timeline events
  app.get("/api/timeline", async (req, res) => {
    try {
      const events = await storage.getTimelineEvents();
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch timeline events" });
    }
  });

  app.post("/api/timeline", async (req, res) => {
    try {
      const validatedData = insertTimelineEventSchema.parse(req.body);
      const event = await storage.createTimelineEvent(validatedData);
      res.status(201).json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid timeline event data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create timeline event" });
    }
  });

  // Search
  app.get("/api/search", async (req, res) => {
    try {
      const { q, type } = req.query;
      if (!q) {
        return res.status(400).json({ error: "Search query is required" });
      }
      const results = await storage.search(q as string, type as string);
      res.json(results);
    } catch (error) {
      res.status(500).json({ error: "Failed to perform search" });
    }
  });

  // Export
  app.get("/api/export/:format", async (req, res) => {
    try {
      const { format } = req.params;
      const { type } = req.query;
      
      if (!['csv', 'json', 'pdf'].includes(format)) {
        return res.status(400).json({ error: "Invalid export format" });
      }

      const data = await storage.exportData(format as 'csv' | 'json' | 'pdf', type as string);
      
      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="legal-documents.csv"');
      } else if (format === 'json') {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', 'attachment; filename="legal-documents.json"');
      } else if (format === 'pdf') {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="legal-documents.pdf"');
      }
      
      res.send(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to export data" });
    }
  });

  // Import routes
  app.post("/api/documents/upload", async (req, res) => {
    try {
      // Basic file upload handler - in production, would use multer for proper file handling
      const { metadata } = req.body;
      
      if (!metadata) {
        return res.status(400).json({ error: "Document metadata is required" });
      }

      const parsedMetadata = JSON.parse(metadata);
      const document = await storage.createDocument({
        ...parsedMetadata,
        documentId: `UPLOAD-${Date.now()}`,
        status: "pending"
      });

      res.status(201).json({ 
        success: true, 
        document,
        message: "Document uploaded successfully" 
      });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ error: "Failed to upload document" });
    }
  });

  // Bulk import from URL
  app.post("/api/documents/import-from-url", async (req, res) => {
    try {
      const { urls, metadata } = req.body;
      
      if (!urls || !Array.isArray(urls)) {
        return res.status(400).json({ error: "URLs array is required" });
      }

      const results = [];
      
      for (const url of urls) {
        try {
          // In production, would fetch and process the actual document
          const document = await storage.createDocument({
            title: `Document from ${url}`,
            documentId: `URL-${Date.now()}-${results.length}`,
            type: metadata?.type || 'court_filing',
            sourceUrl: url,
            status: "pending",
            content: `Document imported from: ${url}`
          });
          
          results.push({ url, document, status: 'success' });
        } catch (error) {
          results.push({ url, error: error instanceof Error ? error.message : 'Unknown error', status: 'failed' });
        }
      }

      res.json({
        success: true,
        results,
        message: `Processed ${results.length} documents`
      });
    } catch (error) {
      console.error("Bulk import error:", error);
      res.status(500).json({ error: "Failed to import documents" });
    }
  });

  // AI endpoints
  app.get("/api/ai/status", async (req, res) => {
    try {
      res.json({ configured: isAIInitialized() });
    } catch (error) {
      res.status(500).json({ error: "Failed to check AI status" });
    }
  });

  app.post("/api/ai/configure", async (req, res) => {
    try {
      const { apiKey } = req.body;
      
      if (!apiKey) {
        return res.status(400).json({ error: "API key is required" });
      }

      initializeAI(apiKey);
      res.json({ success: true, message: "AI service configured successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to configure AI service" });
    }
  });

  app.post("/api/ai/test", async (req, res) => {
    try {
      const { apiKey } = req.body;
      
      if (!apiKey) {
        return res.status(400).json({ error: "API key is required" });
      }

      // Test the API key by initializing with it
      initializeAI(apiKey);
      
      // Test with a simple content analysis
      const testResult = await analyzeDocumentContent("This is a test document to verify the AI service is working correctly.");
      
      res.json({ 
        success: true, 
        message: "AI service test successful",
        testResult: testResult.summary ? "Connected" : "Error"
      });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : "AI service test failed" });
    }
  });

  app.post("/api/ai/analyze-document", async (req, res) => {
    try {
      if (!isAIInitialized()) {
        return res.status(400).json({ error: "AI service not configured. Please add your Gemini API key in settings." });
      }

      const { content } = req.body;
      
      if (!content) {
        return res.status(400).json({ error: "Document content is required" });
      }

      const analysis = await analyzeDocumentContent(content);
      res.json(analysis);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to analyze document" });
    }
  });

  app.post("/api/ai/find-patterns", async (req, res) => {
    try {
      if (!isAIInitialized()) {
        return res.status(400).json({ error: "AI service not configured. Please add your Gemini API key in settings." });
      }

      const { documents } = req.body;
      
      if (!documents || !Array.isArray(documents)) {
        return res.status(400).json({ error: "Documents array is required" });
      }

      const patterns = await findPatterns(documents);
      res.json(patterns);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to find patterns" });
    }
  });

  app.post("/api/ai/generate-insights", async (req, res) => {
    try {
      if (!isAIInitialized()) {
        return res.status(400).json({ error: "AI service not configured. Please add your Gemini API key in settings." });
      }

      const { networkData } = req.body;
      
      if (!networkData) {
        return res.status(400).json({ error: "Network data is required" });
      }

      const insights = await generateInsights(networkData);
      res.json(insights);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to generate insights" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

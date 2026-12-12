import type { Express, Request, Response } from "express";
import { z } from "zod";
import { chatStorage } from "./storage";
import { isAuthenticated } from "../../auth";

export function registerChatRoutes(app: Express): void {
  app.use("/api/conversations", isAuthenticated);

  // Get all conversations
  app.get("/api/conversations", async (req: Request, res: Response) => {
    try {
      const conversations = await chatStorage.getAllConversations(req.session.userId!);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // Get single conversation with messages
  app.get("/api/conversations/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(String(req.params.id), 10);
      const conversation = await chatStorage.getConversation(id, req.session.userId!);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      const messages = await chatStorage.getMessagesByConversation(id, req.session.userId!);
      res.json({ ...conversation, messages });
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ error: "Failed to fetch conversation" });
    }
  });

  // Create new conversation
  app.post("/api/conversations", async (req: Request, res: Response) => {
    try {
      const { title } = req.body;
      const conversation = await chatStorage.createConversation(
        title || "New Chat",
        req.session.userId!,
      );
      res.status(201).json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ error: "Failed to create conversation" });
    }
  });

  // Delete conversation
  app.delete("/api/conversations/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(String(req.params.id), 10);
      const deleted = await chatStorage.deleteConversation(id, req.session.userId!);
      if (!deleted) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting conversation:", error);
      res.status(500).json({ error: "Failed to delete conversation" });
    }
  });

  // Send message and get AI response (streaming)
  app.post("/api/conversations/:id/messages", async (req: Request, res: Response) => {
    try {
      const conversationId = parseInt(String(req.params.id), 10);
      const parsed = z.object({ content: z.string().trim().min(1).max(4000) }).safeParse(req.body);
      if (!Number.isSafeInteger(conversationId) || conversationId <= 0 || !parsed.success) {
        return res.status(400).json({ error: "A valid conversation and message are required." });
      }
      const { content } = parsed.data;

      // Save user message
      const userMessage = await chatStorage.createMessage(
        conversationId,
        req.session.userId!,
        "user",
        content,
      );
      if (!userMessage) {
        return res.status(404).json({ error: "Conversation not found" });
      }

      const assistantContent =
        "DEMONSTRATION RESPONSE: SafeTaste does not use a language model. " +
        "Check ingredient labels and confirm preparation details with the food provider.";

      // Set up SSE
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      res.write(`data: ${JSON.stringify({ content: assistantContent })}\n\n`);

      await chatStorage.createMessage(
        conversationId,
        req.session.userId!,
        "assistant",
        assistantContent,
      );

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Error sending message:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to send message" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to send message" });
      }
    }
  });
}


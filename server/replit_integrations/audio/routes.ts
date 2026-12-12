import type { Express, Request, Response } from "express";
import { z } from "zod";
import { chatStorage } from "../chat/storage";
import { isAuthenticated } from "../../auth";

const audioRequestSchema = z.object({
  audio: z.string().min(1).max(16_777_216),
});

export function registerAudioRoutes(app: Express): void {
  app.post(
    "/api/voice-conversations/:id/messages",
    isAuthenticated,
    async (req: Request, res: Response) => {
      const conversationId = Number(req.params.id);
      const parsed = audioRequestSchema.safeParse(req.body);
      if (!Number.isSafeInteger(conversationId) || conversationId <= 0 || !parsed.success) {
        return res.status(400).json({ error: "Valid demonstration audio data is required." });
      }

      try {
        const transcript =
          "DEMONSTRATION: This prototype receives the audio upload but does not transcribe speech.";
        const response =
          "Voice recognition and generated audio are not enabled. Use the text chat demonstration instead.";
        const userMessage = await chatStorage.createMessage(
          conversationId,
          req.session.userId!,
          "user",
          transcript,
        );
        if (!userMessage) {
          return res.status(404).json({ error: "Conversation not found." });
        }

        await chatStorage.createMessage(
          conversationId,
          req.session.userId!,
          "assistant",
          response,
        );

        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");
        res.write(`data: ${JSON.stringify({ type: "user_transcript", data: transcript })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: "transcript", data: response })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: "done", transcript: response })}\n\n`);
        return res.end();
      } catch (error) {
        console.error("Unable to process demonstration audio:", error);
        if (!res.headersSent) {
          return res.status(500).json({ error: "Unable to process demonstration audio." });
        }
        res.write(`data: ${JSON.stringify({ type: "error", error: "Unable to process demonstration audio." })}\n\n`);
        return res.end();
      }
    },
  );
}

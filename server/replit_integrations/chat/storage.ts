import { db } from "../../db";
import { conversations, messages } from "@shared/schema";
import { and, desc, eq } from "drizzle-orm";

export interface IChatStorage {
  getConversation(id: number, userId: string): Promise<typeof conversations.$inferSelect | undefined>;
  getAllConversations(userId: string): Promise<(typeof conversations.$inferSelect)[]>;
  createConversation(title: string, userId: string): Promise<typeof conversations.$inferSelect>;
  deleteConversation(id: number, userId: string): Promise<boolean>;
  getMessagesByConversation(conversationId: number, userId: string): Promise<(typeof messages.$inferSelect)[]>;
  createMessage(conversationId: number, userId: string, role: string, content: string): Promise<typeof messages.$inferSelect | undefined>;
}

export const chatStorage: IChatStorage = {
  async getConversation(id: number, userId: string) {
    const [conversation] = await db
      .select()
      .from(conversations)
      .where(and(eq(conversations.id, id), eq(conversations.userId, userId)));
    return conversation;
  },

  async getAllConversations(userId: string) {
    return db
      .select()
      .from(conversations)
      .where(eq(conversations.userId, userId))
      .orderBy(desc(conversations.createdAt));
  },

  async createConversation(title: string, userId: string) {
    const [conversation] = await db
      .insert(conversations)
      .values({ title, userId })
      .returning();
    return conversation;
  },

  async deleteConversation(id: number, userId: string) {
    return db.transaction(async (tx) => {
      const [conversation] = await tx
        .select({ id: conversations.id })
        .from(conversations)
        .where(and(eq(conversations.id, id), eq(conversations.userId, userId)))
        .for("update");
      if (!conversation) {
        return false;
      }

      await tx.delete(messages).where(eq(messages.conversationId, id));
      await tx.delete(conversations).where(eq(conversations.id, id));
      return true;
    });
  },

  async getMessagesByConversation(conversationId: number, userId: string) {
    return db
      .select({
        id: messages.id,
        conversationId: messages.conversationId,
        role: messages.role,
        content: messages.content,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .innerJoin(conversations, eq(messages.conversationId, conversations.id))
      .where(and(
        eq(messages.conversationId, conversationId),
        eq(conversations.userId, userId),
      ))
      .orderBy(messages.createdAt);
  },

  async createMessage(conversationId: number, userId: string, role: string, content: string) {
    const conversation = await this.getConversation(conversationId, userId);
    if (!conversation) {
      return undefined;
    }

    const [message] = await db
      .insert(messages)
      .values({ conversationId, role, content })
      .returning();
    return message;
  },
};


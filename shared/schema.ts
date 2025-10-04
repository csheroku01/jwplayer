import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const videoHistory = pgTable("video_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoUrl: text("video_url").notNull(),
  title: text("title").notNull(),
  watchedAt: timestamp("watched_at").notNull().default(sql`now()`),
});

export const insertVideoHistorySchema = createInsertSchema(videoHistory).omit({
  id: true,
  watchedAt: true,
});

export type InsertVideoHistory = z.infer<typeof insertVideoHistorySchema>;
export type VideoHistory = typeof videoHistory.$inferSelect;

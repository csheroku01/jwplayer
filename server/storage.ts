import { type VideoHistory, type InsertVideoHistory } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getVideoHistory(): Promise<VideoHistory[]>;
  addToHistory(video: InsertVideoHistory): Promise<VideoHistory>;
  clearHistory(): Promise<void>;
  validateVideoUrl(url: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private videoHistory: Map<string, VideoHistory>;

  constructor() {
    this.videoHistory = new Map();
  }

  async getVideoHistory(): Promise<VideoHistory[]> {
    return Array.from(this.videoHistory.values())
      .sort((a, b) => new Date(b.watchedAt).getTime() - new Date(a.watchedAt).getTime());
  }

  async addToHistory(video: InsertVideoHistory): Promise<VideoHistory> {
    const id = randomUUID();
    const historyItem: VideoHistory = {
      ...video,
      id,
      watchedAt: new Date(),
    };
    this.videoHistory.set(id, historyItem);
    return historyItem;
  }

  async clearHistory(): Promise<void> {
    this.videoHistory.clear();
  }

  async validateVideoUrl(url: string): Promise<boolean> {
    try {
      const urlObj = new URL(url);
      // Basic validation for video URL
      const validExtensions = ['.mp4', '.webm', '.ogg', '.m3u8'];
      const hasValidExtension = validExtensions.some(ext => 
        urlObj.pathname.toLowerCase().includes(ext)
      );
      return hasValidExtension || urlObj.hostname.includes('stream');
    } catch {
      return false;
    }
  }
}

export const storage = new MemStorage();

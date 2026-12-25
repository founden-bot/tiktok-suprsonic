export declare const VERSION: string;
export declare const DEFAULT_BASE_URL: string;
export declare const KEY_URL: string;

export interface BaseOptions {
  apiKey?: string;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

export interface DownloadTikTokOptions extends BaseOptions {
  quality?: "360" | "480" | "720" | "1080" | "best";
  format?: "mp4" | "mp3" | "m4a";
  startSeconds?: number;
  endSeconds?: number;
  webhookUrl?: string;
  outputDir?: string;
  outputPath?: string;
  maxWaitMs?: number;
  sleepImpl?: (ms: number) => Promise<void>;
}

export interface TikTokDownloadResult {
  status: string;
  downloadUrl: string | null;
  expiresAt: string | null;
  filename: string | null;
  filesizeMb: number | null;
  durationSeconds: number | null;
  quality: string;
  format: string;
  title: string | null;
  jobId: string | null;
  creditsUsed: number;
  savedPath: string | null;
}

export interface TikTokInfoOptions extends BaseOptions {
  captions?: string;
  captionTimes?: boolean;
}

export interface TikTokCaptionsOptions extends BaseOptions {
  language?: string;
  withTimestamps?: boolean;
}

export interface TikTokCaptionsResult {
  title: string | null;
  transcript: string | null;
  language: string | null;
  segments: Array<{ start: number; end: number; text: string }> | null;
  creditsUsed: number;
}

export interface ListTikTokProfileOptions extends BaseOptions {
  maxVideos?: number;
}

export interface TikTokProfileResult {
  title: string | null;
  videos: Array<{ url: string; title?: string; duration_seconds?: number }>;
  creditsUsed: number;
}

export declare function downloadTikTok(url: string, options?: DownloadTikTokOptions): Promise<TikTokDownloadResult>;
export declare function getTikTokInfo(url: string, options?: TikTokInfoOptions): Promise<Record<string, unknown> & { creditsUsed: number }>;
export declare function getTikTokCaptions(url: string, options?: TikTokCaptionsOptions): Promise<TikTokCaptionsResult>;
export declare function listTikTokProfile(profileUrl: string, options?: ListTikTokProfileOptions): Promise<TikTokProfileResult>;

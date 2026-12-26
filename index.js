/**
 * TikTok video download API client for Node.js (no watermark MP4, MP3/M4A audio, captions, profile videos).
 * Zero runtime dependencies: runs on Node 18+ fetch with no Playwright, no Chromium, no cookies, no proxies.
 */

import { createWriteStream, readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

export const VERSION = "0.1.4";
export const DEFAULT_BASE_URL = "https://suprsonic.ai";
export const KEY_URL =
  "https://suprsonic.ai/get-api-key?utm_source=tiktok-suprsonic&utm_medium=npm";
const STARTER_PACK_URL =
  "https://suprsonic.ai/get-api-key?buy_pack=starter_500&utm_source=tiktok-suprsonic&utm_medium=402";

const USER_AGENT = `tiktok-suprsonic/${VERSION}`;

function savedKey() {
  try {
    const root = (process.env.XDG_CONFIG_HOME || "").trim() || join(homedir(), ".config");
    return readFileSync(join(root, "suprsonic", "key"), "utf8").trim();
  } catch {
    return "";
  }
}

function resolveKey(apiKey) {
  const key = (apiKey ?? process.env.SUPRSONIC_API_KEY ?? savedKey()).trim();
  if (!key) {
    throw new Error(
      `Run \`npx suprsonic-ai-sdk login\` or \`uvx suprsonic login\` (25 free credits, no card, saves ~/.config/suprsonic/key), set SUPRSONIC_API_KEY, or pass { apiKey }. Key page: ${KEY_URL}`,
    );
  }
  return key;
}

function normalizeBase(baseUrl) {
  return (baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
}

async function postJson(endpoint, body, { apiKey, baseUrl, fetchImpl = globalThis.fetch } = {}) {
  const key = resolveKey(apiKey);
  const url = `${normalizeBase(baseUrl)}${endpoint}`;
  const response = await fetchImpl(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "User-Agent": USER_AGENT,
    },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload?.success) {
    const err = payload?.error ?? payload?.detail ?? {};
    const errObj = typeof err === "object" && err !== null ? err : { message: String(err) };
    const baseMsg = errObj.message || errObj.detail || errObj.title || `HTTP ${response.status}`;
    const payUrl = errObj.payment_url || (response.status === 402 ? STARTER_PACK_URL : null);
    const alt = errObj.alternative_action || null;
    let message = alt && !baseMsg.includes(alt) ? `${baseMsg} ${alt}` : baseMsg;
    if (response.status === 402 && payUrl && !message.includes(payUrl) && !message.includes("suprsonic.ai")) {
      message = `${message} Add 500 non-expiring credits ($9 once): ${payUrl}`;
    }
    const error = new Error(message);
    error.status = response.status;
    error.code = errObj.code ?? null;
    if (payUrl) error.paymentUrl = payUrl;
    throw error;
  }
  return payload;
}

async function sleep(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Download a public TikTok video without watermark (MP4) or extract audio (MP3/M4A).
 * Automatically waits and polls when TikTok temporarily asks for a retry.
 * Pass `outputDir` or `outputPath` to save the file straight to disk.
 */
export async function downloadTikTok(url, options = {}) {
  const {
    quality = "720",
    format = "mp4",
    startSeconds,
    endSeconds,
    webhookUrl,
    outputDir,
    outputPath,
    maxWaitMs = 10 * 60 * 1000,
    apiKey,
    baseUrl,
    fetchImpl = globalThis.fetch,
    sleepImpl = sleep,
  } = options;

  const requestBody = { url, quality, format };
  if (startSeconds !== undefined) requestBody.start_seconds = startSeconds;
  if (endSeconds !== undefined) requestBody.end_seconds = endSeconds;
  if (webhookUrl !== undefined) requestBody.webhook_url = webhookUrl;

  let payload = await postJson("/v1/video/download", requestBody, { apiKey, baseUrl, fetchImpl });
  let data = payload.data ?? {};
  const deadline = Date.now() + maxWaitMs;

  while (!webhookUrl && data.status === "processing" && data.job_id) {
    if (Date.now() >= deadline) {
      throw new Error(`TikTok download timed out while processing (job_id: ${data.job_id})`);
    }
    const waitSeconds = Number(data.retry_after_seconds ?? 5);
    await sleepImpl(Math.max(0, Math.min(waitSeconds * 1000, deadline - Date.now())));
    payload = await postJson("/v1/video/download", { job_id: data.job_id }, { apiKey, baseUrl, fetchImpl });
    data = payload.data ?? {};
  }

  let savedPath = null;
  if ((outputDir || outputPath) && data.download_url) {
    const target = outputPath || join(outputDir, basename(data.filename || `tiktok.${format}`));
    if (outputDir) await mkdir(outputDir, { recursive: true });
    const fileResp = await fetchImpl(data.download_url, { headers: { "User-Agent": USER_AGENT } });
    if (!fileResp.ok || !fileResp.body) {
      throw new Error(`Failed to fetch TikTok file bytes: HTTP ${fileResp.status}`);
    }
    await pipeline(Readable.fromWeb(fileResp.body), createWriteStream(target));
    savedPath = target;
  }

  return {
    status: data.status ?? "done",
    downloadUrl: data.download_url ?? null,
    expiresAt: data.expires_at ?? null,
    filename: data.filename ?? null,
    filesizeMb: data.filesize_mb ?? null,
    durationSeconds: data.duration_seconds ?? null,
    quality: data.quality ?? quality,
    format: data.format ?? format,
    title: data.title ?? null,
    jobId: data.job_id ?? null,
    creditsUsed: payload.credits_used ?? 0,
    savedPath,
  };
}

/**
 * Inspect a TikTok video's metadata and optionally fetch its captions/transcript (1 credit, 0 when none).
 */
export async function getTikTokInfo(url, options = {}) {
  const { captions, captionTimes = false, apiKey, baseUrl, fetchImpl } = options;
  const body = { url };
  if (captions !== undefined) body.captions = captions;
  if (captionTimes) body.caption_times = true;
  const payload = await postJson("/v1/video/info", body, { apiKey, baseUrl, fetchImpl });
  return { ...payload.data, creditsUsed: payload.credits_used ?? 0 };
}

/**
 * Fetch captions/transcript for a TikTok video (1 credit, 0 when none).
 */
export async function getTikTokCaptions(url, options = {}) {
  const { language = "original", withTimestamps = false, apiKey, baseUrl, fetchImpl } = options;
  const info = await getTikTokInfo(url, {
    captions: language,
    captionTimes: withTimestamps,
    apiKey,
    baseUrl,
    fetchImpl,
  });
  return {
    title: info.title ?? null,
    transcript: info.captions?.transcript ?? null,
    language: info.captions?.language ?? null,
    segments: info.captions?.segments ?? null,
    creditsUsed: info.creditsUsed,
  };
}

/**
 * List up to 200 public videos from a TikTok profile URL (1 credit).
 */
export async function listTikTokProfile(profileUrl, options = {}) {
  const { maxVideos = 50, apiKey, baseUrl, fetchImpl } = options;
  const payload = await postJson(
    "/v1/video/info",
    { url: profileUrl, max_videos: maxVideos },
    { apiKey, baseUrl, fetchImpl },
  );
  return {
    title: payload.data?.title ?? null,
    videos: payload.data?.videos ?? [],
    creditsUsed: payload.credits_used ?? 0,
  };
}

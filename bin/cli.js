#!/usr/bin/env node
import { downloadTikTok, getTikTokCaptions } from "../index.js";

const args = process.argv.slice(2);
const url = args.find((a) => !a.startsWith("--"));
if (!url || args.includes("--help") || args.includes("-h")) {
  console.log("Usage: tiktok-video-download-api <tiktok-url> [--format mp4|mp3|m4a] [--quality 720|1080] [--out dir] [--captions]");
  process.exit(url ? 0 : 1);
}

function flagValue(name, fallback) {
  const idx = args.indexOf(name);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
}

if (args.includes("--captions")) {
  const res = await getTikTokCaptions(url, { language: flagValue("--lang", "original") });
  if (!res.transcript) {
    console.error("No captions available for this TikTok.");
    process.exit(1);
  }
  console.log(res.transcript);
} else {
  const format = flagValue("--format", "mp4");
  const quality = flagValue("--quality", "720");
  const outputDir = flagValue("--out", ".");
  const res = await downloadTikTok(url, { format, quality, outputDir });
  console.log(`${res.savedPath ?? res.downloadUrl} (${res.quality}, ${res.format}, ${res.creditsUsed} credits)`);
}

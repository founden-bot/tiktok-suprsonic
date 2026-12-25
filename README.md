# TikTok video download API for Node.js (no watermark)

Download public TikTok videos without watermark as H.264 MP4 or audio-only MP3/M4A, read TikTok captions, and list a profile's videos from Node.js, serverless functions, or Docker. Zero runtime dependencies: no Playwright, no Chromium, no `ms_token` cookies, and no residential proxies.

```js
import { downloadTikTok } from "tiktok-suprsonic";

const result = await downloadTikTok("https://www.tiktok.com/@nasa/video/7720719284049022221", {
  quality: "1080",
  format: "mp4",
  outputDir: "tiktoks",
});
console.log(result.savedPath, result.downloadUrl);
```

## Install

```bash
npm install tiktok-suprsonic
export SUPRSONIC_API_KEY=omk_...
```

A key comes with **25 free credits** once your email is confirmed (no card, enough for 8 no-watermark MP4 downloads, 12 MP3/M4A files, or 25 caption/profile lookups): [get a free API key](https://suprsonic.ai/get-api-key?utm_source=tiktok-suprsonic&utm_medium=npm). After that, $9 buys 500 non-expiring credits (166 videos or 250 audio files). A video that fails costs 0 credits.

## Audio only, captions, and profile listing

```js
import { downloadTikTok, getTikTokCaptions, listTikTokProfile } from "tiktok-suprsonic";

// Audio only as MP3 or M4A (2 credits)
const audio = await downloadTikTok(url, { format: "mp3", outputDir: "audio" });

// Existing TikTok captions (1 credit, 0 when none)
const { transcript, language } = await getTikTokCaptions(url, { language: "original" });

// List up to 200 public videos from an account (1 credit)
const { videos } = await listTikTokProfile("https://www.tiktok.com/@nasa", { maxVideos: 25 });
```

## CLI

```bash
npx tiktok-suprsonic "https://www.tiktok.com/@nasa/video/7720719284049022221" --out ./downloads
npx tiktok-suprsonic "https://www.tiktok.com/@nasa/video/7720719284049022221" --format mp3
npx tiktok-suprsonic "https://www.tiktok.com/@nasa/video/7720719284049022221" --captions
```

## Why no watermark?

TikTok adds its logo and creator handle to the file returned by its Save button. The stream TikTok's own web player plays has no watermark. Suprsonic fetches the player stream (up to 1080p H.264/AAC), and when TikTok temporarily throttles a request, `downloadTikTok()` polls automatically until the file is ready (polling is free).

## Pricing and links

- Video download (MP4): 3 credits ($0.054 on $9 Starter Pack; 0 on failure)
- Audio only (MP3 or M4A): 2 credits ($0.036 on $9 Starter Pack)
- Captions or profile list: 1 credit
- Full API guide and live demo: https://suprsonic.ai/compare/tiktok-video-download-api?utm_source=tiktok-suprsonic&utm_medium=npm
- No-code TikTok tools: [TikTok video downloader (no watermark)](https://suprsonic.ai/tiktok-video-downloader?utm_source=tiktok-suprsonic&utm_medium=github), [TikTok profile downloader](https://suprsonic.ai/tiktok-profile-downloader?utm_source=tiktok-suprsonic&utm_medium=github), [TikTok transcript tool](https://suprsonic.ai/tiktok-transcript?utm_source=tiktok-suprsonic&utm_medium=github), [TikTok & Reels video ad breakdown](https://suprsonic.ai/ad-breakdown?utm_source=tiktok-suprsonic&utm_medium=github), and [Hugging Face Space](https://huggingface.co/spaces/suprsonic/tiktok-video-downloader)
- Keyless pay-per-call (x402 & Stripe MPP): https://suprsonic.ai/pay-per-call

Made by [Suprsonic](https://suprsonic.ai?utm_source=tiktok-suprsonic&utm_medium=npm), not affiliated with TikTok or ByteDance. MIT license.

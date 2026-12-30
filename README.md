# TikTok video download API for Python and Node.js (no watermark)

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

## In Python

```python
import os
import requests

video = requests.post(
    "https://suprsonic.ai/v1/video/download",
    headers={"Authorization": f"Bearer {os.environ['SUPRSONIC_API_KEY']}"},
    json={"url": "https://www.tiktok.com/@nasa/video/7720719284049022221", "quality": "720"},
    timeout=180,
).json()["data"]
print(video["filename"], video["download_url"])  # the MP4, behind a link that works for an hour
```

`"format": "mp3"` or `"m4a"` gives the sound alone. [`examples/download.py`](examples/download.py) does the whole job with nothing to
install: it waits for a long video, saves the file and says why when one is refused.

```bash
python examples/download.py "https://www.tiktok.com/@nasa/video/7720719284049022221"
```

## Install

```bash
npm install tiktok-suprsonic
export SUPRSONIC_API_KEY=omk_...
```

A key comes with **25 free credits** once your email is confirmed (no card, enough for 8 no-watermark MP4 downloads, 12 MP3/M4A files, or 25 caption/profile lookups): [get a free API key](https://suprsonic.ai/get-api-key?utm_source=tiktok-suprsonic&utm_medium=npm). After that, $9 buys 500 credits valid for 12 months (166 videos or 250 audio files). A video that fails costs 0 credits.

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

## Run in Docker (`linux/amd64` & `linux/arm64`)

Run from any server, Mac, Linux host, or CI pipeline with zero Node setup or proxies:

```bash
docker run --rm \
  -v "$PWD/videos:/videos" \
  -e SUPRSONIC_API_KEY="omk_your_key" \
  suprsonicai/tiktok-downloader "https://www.tiktok.com/@brand/video/7400000000000000000" --out /videos
```

- **Docker Hub:** `suprsonicai/tiktok-downloader:latest`
- **GHCR:** `ghcr.io/founden-bot/tiktok-suprsonic:latest`
- **Browser tool:** [suprsonic.ai/tiktok-video-downloader](https://suprsonic.ai/tiktok-video-downloader?utm_source=dockerhub&utm_medium=tiktok_downloader)
- **Free API key (25 credits, no card):** [suprsonic.ai/get-api-key](https://suprsonic.ai/get-api-key?utm_source=dockerhub&utm_medium=tiktok-downloader)
- **Pro Annual Pass ($290 for 24,000 credits valid for 12 months):** [suprsonic.ai/get-api-key?buy_pack=annual_pro_290](https://suprsonic.ai/get-api-key?buy_pack=annual_pro_290&utm_source=dockerhub&utm_medium=tiktok-downloader)

## 1-Click Login, Official MCP OCI Containers & Self-Serve Pricing

- **1-click terminal login (saves `~/.config/suprsonic/key`, 25 free credits, no card):** `uvx suprsonic login`
- **Multi-arch Docker & Official MCP Registry OCI:** `docker run --rm suprsonicai/tiktok-downloader` (plus `docker run --rm -i suprsonicai/video-mcp-server` with 1-click in-chat device login)
- **Scale on Stripe (failed calls cost $0):** [Start 7-day Pro trial ($0 today, then $29/mo)](https://suprsonic.ai/app/subscription?plan=pro&sent_by=tiktok_suprsonic&screen_hint=signup) | [$9 Starter Pack (500 cr)](https://suprsonic.ai/get-api-key?buy_pack=starter_500&utm_source=github&utm_medium=tiktok_suprsonic) | [$29 Developer Pack (2,500 cr)](https://suprsonic.ai/get-api-key?buy_pack=dev_29&utm_source=github&utm_medium=tiktok_suprsonic) | [$290 Pro Annual Pass (24,000 cr)](https://suprsonic.ai/get-api-key?buy_pack=annual_pro_290&utm_source=github&utm_medium=tiktok_suprsonic)

## Direct S3 / R2 Delivery, 50 Clips for 3 Credits & Credit Packs

- **Direct S3 / Cloudflare R2 / GCS upload (`upload_url`):** Stream finished MP4, MP3, or M4A files straight into your bucket with zero local disk or server egress (`npm install youtube-to-s3` or `npm install youtube-to-r2` or `pip install youtube-to-s3`).
- **Frame-accurate clipping (`start_seconds` / `end_seconds`):** Cut up to **50 clips from one video within 24 hours for 3 credits total** (`npm install video-clip-suprsonic`).
- **Hosted Video MCP (Claude, Codex, Cursor, ChatGPT):** `https://suprsonic.ai/v1/mcp/video` ([Setup](https://suprsonic.ai/mcp?utm_source=github&utm_medium=readme&utm_campaign=tiktok-gh)).
- **Prepaid packs (valid 12 months, no subscription) & Pro plan (failed calls cost 0 credits):**
  - [Starter Pack ($9 once, 500 credits)](https://suprsonic.ai/get-api-key?buy_pack=starter_500&utm_source=github&utm_medium=readme&utm_campaign=tiktok-gh): ~166 MP4s or 250 audio files
  - [Builder Pack ($25 once, 2,000 credits)](https://suprsonic.ai/get-api-key?buy_pack=builder_2000&utm_source=github&utm_medium=readme&utm_campaign=tiktok-gh): ~666 MP4s or 1,000 audio files
  - [Pro Plan ($29/mo, 2,000 credits/mo, 7-day free trial)](https://suprsonic.ai/plans?plan=pro&utm_source=github&utm_medium=readme&utm_campaign=tiktok-gh)

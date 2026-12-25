import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { downloadTikTok, getTikTokCaptions, listTikTokProfile, VERSION } from "../index.js";

test("downloadTikTok polls processing jobs and saves video bytes to disk", async () => {
  const seen = [];
  const dir = await mkdtemp(join(tmpdir(), "tt-test-"));
  try {
    const fakeFetch = async (url, init = {}) => {
      const headers = new Headers(init.headers);
      if (String(url) === "https://cdn.test/video.mp4") {
        return new Response("fake-mp4-bytes", { status: 200 });
      }
      const body = JSON.parse(init.body);
      seen.push({ url: String(url), ua: headers.get("user-agent"), body });
      if (seen.length === 1) {
        return new Response(
          JSON.stringify({ success: true, data: { status: "processing", job_id: "vdl_99", retry_after_seconds: 1 } }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }
      return new Response(
        JSON.stringify({
          success: true,
          credits_used: 3,
          data: {
            status: "done",
            download_url: "https://cdn.test/video.mp4",
            filename: "nasa_launch.mp4",
            filesize_mb: 12.4,
            duration_seconds: 42,
            quality: "1080p",
            format: "mp4",
            title: "Launch",
            job_id: "vdl_99",
          },
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    };

    const res = await downloadTikTok("https://www.tiktok.com/@nasa/video/7720719284049022221", {
      apiKey: "omk_test",
      quality: "1080",
      outputDir: dir,
      fetchImpl: fakeFetch,
      sleepImpl: async () => {},
    });
    assert.equal(seen.length, 2);
    assert.equal(seen[0].ua, `tiktok-suprsonic/${VERSION}`);
    assert.deepEqual(seen[1].body, { job_id: "vdl_99" });
    assert.equal(res.creditsUsed, 3);
    assert.equal(res.savedPath, join(dir, "nasa_launch.mp4"));
    assert.equal(await readFile(res.savedPath, "utf8"), "fake-mp4-bytes");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("getTikTokCaptions and listTikTokProfile call /v1/video/info", async () => {
  const seen = [];
  const fakeFetch = async (url, init) => {
    const body = JSON.parse(init.body);
    seen.push({ url: String(url), body });
    if (body.captions) {
      return new Response(
        JSON.stringify({
          success: true,
          credits_used: 1,
          data: { title: "Demo", captions: { language: "en", transcript: "Hello TikTok" } },
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    }
    return new Response(
      JSON.stringify({
        success: true,
        credits_used: 1,
        data: { title: "@nasa", videos: [{ url: "https://www.tiktok.com/@nasa/video/1" }] },
      }),
      { status: 200, headers: { "content-type": "application/json" } },
    );
  };

  const cap = await getTikTokCaptions("https://www.tiktok.com/@nasa/video/1", { apiKey: "omk_test", fetchImpl: fakeFetch });
  assert.equal(cap.transcript, "Hello TikTok");
  const prof = await listTikTokProfile("https://www.tiktok.com/@nasa", { apiKey: "omk_test", maxVideos: 10, fetchImpl: fakeFetch });
  assert.equal(prof.videos.length, 1);
  assert.equal(seen[0].body.captions, "original");
  assert.equal(seen[1].body.max_videos, 10);
});

test("missing API key throws with key signup URL", async () => {
  const saved = process.env.SUPRSONIC_API_KEY;
  delete process.env.SUPRSONIC_API_KEY;
  try {
    await assert.rejects(() => downloadTikTok("https://www.tiktok.com/@nasa/video/1"), /get-api-key/);
  } finally {
    if (saved !== undefined) process.env.SUPRSONIC_API_KEY = saved;
  }
});

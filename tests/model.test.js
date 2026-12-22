import test from "node:test";
import assert from "node:assert/strict";
import { DEMO_NOTES, isHttpUrl, normalizeImportedNote, parseMoments, searchNotes, toSeconds, videoUrlAtTime, youtubeUrlAtTime } from "../src/model.js";

test("search filters case-insensitively across title, summary, tags and moment text", () => {
  assert.deepEqual(searchNotes(DEMO_NOTES, { query: "GRID" }).map((note) => note.id), ["demo-grid"]);
  assert.deepEqual(searchNotes(DEMO_NOTES, { query: "排水" }).map((note) => note.id), ["demo-bonsai"]);
  assert.deepEqual(searchNotes(DEMO_NOTES, { tag: "生活" }).map((note) => note.id), ["demo-coffee", "demo-bonsai"]);
  assert.deepEqual(searchNotes(DEMO_NOTES, { favoritesOnly: true }).map((note) => note.id), ["demo-focus", "demo-coffee"]);
});

test("timestamp parser supports minute and hour formats and rejects invalid seconds", () => {
  assert.equal(toSeconds("02:18"), 138);
  assert.equal(toSeconds("1:02:03"), 3723);
  assert.equal(toSeconds("02:61"), null);
  assert.equal(toSeconds("nope"), null);
  assert.deepEqual(parseMoments("00:42 | First\n1:02:03 — Long clip\nnot a timestamp\n02:61 | Invalid"), [
    { time: "00:42", text: "First" },
    { time: "1:02:03", text: "Long clip" },
  ]);
});

test("YouTube timestamp links preserve existing query data and reject other hosts", () => {
  assert.equal(youtubeUrlAtTime("https://www.youtube.com/watch?v=abc", "02:18"), "https://www.youtube.com/watch?v=abc&t=138");
  assert.equal(youtubeUrlAtTime("https://youtu.be/abc", "1:02:03"), "https://youtu.be/abc?t=3723");
  assert.equal(youtubeUrlAtTime("https://example.com/video", "02:18"), null);
  assert.equal(youtubeUrlAtTime("javascript:alert(1)", "02:18"), null);
});

test("imports sanitize unsafe URLs and invalid moments", () => {
  assert.equal(isHttpUrl("https://example.com"), true);
  assert.equal(isHttpUrl("javascript:alert(1)"), false);
  const cleaned = normalizeImportedNote({ title: " Imported ", sourceUrl: "javascript:alert(1)", tags: ["study", 10], moments: [{ time: "no", text: "bad" }, { time: "00:10", text: "good" }] });
  assert.equal(cleaned.title, "Imported");
  assert.equal(cleaned.sourceUrl, "");
  assert.deepEqual(cleaned.tags, ["study"]);
  assert.deepEqual(cleaned.moments, [{ time: "00:10", text: "good" }]);
  assert.equal(normalizeImportedNote({ title: "  " }), null);
});

test("Bilibili timestamp links preserve multi-part parameter and reject lookalike hosts", () => {
  assert.equal(videoUrlAtTime("https://www.bilibili.com/video/BV1xx411c7mD", "02:18"), "https://www.bilibili.com/video/BV1xx411c7mD?t=138");
  assert.equal(videoUrlAtTime("https://www.bilibili.com/video/BV1xx411c7mD?p=3", "1:02:03"), "https://www.bilibili.com/video/BV1xx411c7mD?p=3&t=3723");
  assert.equal(videoUrlAtTime("https://m.bilibili.com/video/BV1xx411c7mD?t=9", "00:42"), "https://m.bilibili.com/video/BV1xx411c7mD?t=42");
  assert.equal(videoUrlAtTime("https://b23.tv/abc123", "00:42"), "https://b23.tv/abc123?t=42");
  assert.equal(videoUrlAtTime("https://bilibili.com.evil.example/video/BV1", "00:42"), null);
  assert.equal(videoUrlAtTime("https://www.bilibili.com/video/BV1", "02:61"), null);
});

# Clipnote

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[中文](README.md) | English

**Turn the best parts of a video into notes you can find again.** Clipnote is a lightweight, local-first video-notes app: save a summary, tags, and key timestamps, then find them later with search.

> All demo data is fictional. This repository contains no personal images, videos, or raw analysis notes.

## Features

- Search titles, summaries, tags, and key moments by keyword; filter by tag or favorites.
- Create, edit, delete, and favorite notes; each entry can store a video link and timestamps.
- For YouTube and Bilibili links, clicking a timestamp opens the video at that position in a new tab.
- Export a JSON backup, or import notes from a JSON file.
- Responsive UI; no account, backend, database, or third-party dependencies.

## Privacy

Notes are stored in your browser's `localStorage`. They are never uploaded to a server or sent to analytics or advertising services. Clearing this site's browser data deletes your local notes, so export a backup regularly. Imported JSON is validated, and video links only accept HTTP or HTTPS.

## Run

You need Python 3 (only to serve the static files locally). From the project directory:

```bash
python3 -m http.server 4173
```

Then open <http://localhost:4173>. You can also deploy the repository to any static hosting service; there is no build step.

## Development and tests

Node.js 18 or newer is needed for the built-in tests (the app itself does not depend on Node):

```bash
npm test
```

## Import format

An exported file can be re-imported directly. Minimal format:

```json
{
  "notes": [
    {
      "title": "Example video note",
      "sourceUrl": "https://www.bilibili.com/video/BV1xx411c7mD",
      "tags": ["study"],
      "summary": "Worth remembering.",
      "moments": [{ "time": "02:18", "text": "Key point" }]
    }
  ]
}
```

## Project structure

```
index.html      Page structure
styles.css      Responsive styles
src/model.js    Search, timestamp, and data-validation logic
src/storage.js  Browser local storage
src/main.js     Page interactions
tests/          Node built-in tests
```

## License

[MIT](LICENSE)

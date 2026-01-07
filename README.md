# YouTube Transcript Fetcher - Chrome Extension

A Chrome extension that adds one-click transcript fetching to any YouTube video.

## Features

- **One-Click Transcripts**: Click the "Transcript" button next to any YouTube video
- **Clickable Timestamps**: Jump to any point in the video by clicking timestamps
- **Search**: Search within the transcript to find specific content
- **Copy**: Copy the entire transcript to clipboard
- **Dark Mode**: Automatically adapts to YouTube's dark/light theme
- **Context Menu**: Right-click on any YouTube video page to fetch transcript

## Installation

### From Source (Developer Mode)

1. Clone this repository or download the `chrome-extension` folder
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `chrome-extension` folder
6. The extension icon should appear in your toolbar

### Building for Chrome Web Store

1. Zip the contents of the `chrome-extension` folder
2. Upload to Chrome Web Store Developer Dashboard

## Usage

1. Navigate to any YouTube video
2. Look for the purple **Transcript** button near the video actions
3. Click to open the transcript panel
4. Use the controls:
   - **Copy**: Copy full transcript to clipboard
   - **Timestamps**: Toggle timestamp visibility
   - **Search**: Find text within the transcript
   - **Close**: Hide the panel

Click any timestamp to jump to that point in the video.

## API

This extension uses the YouTube Transcript API hosted at:
- Production: `https://api1.youtubesummaries.cc`
- Docs: `https://api1.youtubesummaries.cc/docs`

## Permissions

- `activeTab`: To inject the transcript panel into YouTube pages
- `storage`: To save user preferences (future feature)
- Host permissions for `youtube.com` and the API server

## Tech Stack

- **Manifest V3**: Latest Chrome extension API
- **Content Script**: Injects UI into YouTube pages
- **Service Worker**: Handles background tasks
- **No external dependencies**: Pure vanilla JavaScript

## Screenshots

The extension adds a transcript panel to the right side of YouTube videos:

```
┌─────────────────────────────────────┐
│  Transcript                    ✕ □ │
├─────────────────────────────────────┤
│  🔍 Search transcript...            │
├─────────────────────────────────────┤
│  0:00  Hello everyone...            │
│  0:05  Welcome to this video...     │
│  0:12  Today we'll discuss...       │
│  ...                                │
└─────────────────────────────────────┘
```

## Development

```bash
# Watch for changes (no build step needed)
# Just reload the extension in chrome://extensions/ after making changes
```

## License

MIT License - See the main repository for details.

## Author

Reza Jafar
- GitHub: [@creativerezz](https://github.com/creativerezz)
- X: [@creativerezz](https://x.com/creativerezz)

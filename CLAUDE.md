# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

YouTube Transcript Fetcher is a Chrome extension (Manifest V3) that adds one-click transcript fetching, AI chat, and video analysis features to YouTube. It uses a backend API at `https://api1.youtubesummaries.cc` for transcript retrieval and AI-powered features.

## Development

No build step is required. The extension uses vanilla JavaScript with no external dependencies.

**To test changes:**
1. Go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" and select this folder (or reload if already loaded)

## Architecture

### Core Files

- **manifest.json** - Extension configuration (Manifest V3), defines permissions, content scripts, and service worker
- **content.js** - Main script injected into YouTube pages. Creates the transcript button and panel UI, handles transcript display, AI chat, and video analysis
- **background.js** - Service worker that handles transcript API fetching and context menu integration
- **popup.js** - Extension popup that checks API health and triggers transcript panel on current tab
- **options.js** - Settings page logic for button position, default tab, and theme preferences
- **app.js** - Pop-out window functionality (duplicates some content.js logic for standalone use)
- **styles.css** - All UI styles for the panel, tabs, chat interface, and analysis views

### UI Structure

The content script injects a multi-tab panel with three views:
1. **Transcript tab** - Displays timestamped transcript lines with search and copy functionality
2. **Chat tab** - AI chat interface that answers questions about the video
3. **Analyze tab** - Preset AI analysis types (summary, patterns, insights, key points, action items, topics)

### API Endpoints

All API calls go to `API_BASE = 'https://api1.youtubesummaries.cc'`:
- `POST /youtube/video-timestamps` - Fetch video transcript (body: `{video: string, languages: string[]}`)
- `POST /youtube/ai/chat` - Chat with AI about the video (body: `{video, messages}`)
- `POST /youtube/ai/analyze` - Run analysis on video (body: `{video, type}`)
- `GET /health` - API health check

### State Management

State is managed through module-level variables in content.js:
- `currentVideoId` - Currently loaded video
- `transcriptData` - Raw transcript array
- `chatHistory` - Chat message history for context
- `panelVisible` - Panel visibility state
- `settings` - User preferences from chrome.storage.sync

### YouTube Integration

- Button is injected into YouTube's action bar (or floats based on settings)
- Panel is inserted into `#secondary-inner` or `#related` sidebar
- Uses MutationObserver to detect SPA navigation (`yt-navigate-finish` event)
- Adapts to YouTube's dark/light theme via CSS custom properties

### User Settings (chrome.storage.sync)

- `buttonPosition`: 'embedded' | 'floating'
- `defaultTab`: 'transcript' | 'chat' | 'analyze'
- `theme`: 'system' | 'light' | 'dark'

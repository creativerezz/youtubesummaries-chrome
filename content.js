/**
 * YouTube Transcript Fetcher - Content Script
 * Injects transcript panel with chat and analysis features
 */

const API_BASE = 'https://api1.youtubesummaries.cc';

// State
let currentVideoId = null;
let panelVisible = false;
let transcriptData = null;
let chatHistory = [];
let currentTab = 'transcript';
let settings = {
  buttonPosition: 'embedded',
  defaultTab: 'transcript',
  theme: 'system'
};

/**
 * Extract video ID from current URL
 */
function getVideoId() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('v');
}

/**
 * Create the transcript button
 */
/**
 * Create the transcript button
 */
function createTranscriptButton() {
  const existingBtn = document.getElementById('yt-transcript-btn');
  if (existingBtn) return existingBtn;

  const button = document.createElement('button');
  button.id = 'yt-transcript-btn';

  if (settings.buttonPosition === 'floating') {
    button.classList.add('floating');
  }

  button.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 5v14h18V5H3zm16 12H5V7h14v10zm-2-8H7v2h10V9zm0 4H7v2h10v-2z"/>
    </svg>
    <span>Transcript & AI</span>
  `;
  button.title = 'Get Video Transcript & AI Analysis';
  button.addEventListener('click', togglePanel);

  return button;
}

/**
 * Create the main panel
 */
function createTranscriptPanel() {
  const existingPanel = document.getElementById('yt-transcript-panel');
  if (existingPanel) return existingPanel;

  const panel = document.createElement('div');
  panel.id = 'yt-transcript-panel';
  panel.innerHTML = `
    <div class="yt-resize-handle"></div>
    <div class="yt-transcript-header">
      <h3>Video Assistant</h3>
      <div class="yt-transcript-controls">
        <button id="yt-transcript-popout" title="Open in new tab">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/>
          </svg>
        </button>
        <button id="yt-transcript-close" title="Close panel">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Tab Navigation -->
    <div class="yt-transcript-tabs">
      <button class="yt-tab active" data-tab="transcript">Transcript</button>
      <button class="yt-tab" data-tab="chat">Chat</button>
      <button class="yt-tab" data-tab="analyze">Analyze</button>
    </div>

    <!-- Tab Content -->
    <div class="yt-tab-content">
      <!-- Transcript Tab -->
      <div id="tab-transcript" class="yt-tab-pane active">
        <div class="yt-transcript-toolbar">
          <button id="yt-transcript-copy" title="Copy transcript">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
            </svg>
            Copy
          </button>
          <input type="text" id="yt-transcript-search-input" placeholder="Search transcript...">
        </div>
        <div id="yt-transcript-content">
          <div class="yt-transcript-loading">
            <div class="yt-transcript-spinner"></div>
            <span>Loading transcript...</span>
          </div>
        </div>
      </div>

      <!-- Chat Tab -->
      <div id="tab-chat" class="yt-tab-pane">
        <div id="yt-chat-messages">
          <div class="yt-chat-welcome">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor" opacity="0.5">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
            </svg>
            <p>Ask anything about this video!</p>
            <span>The AI has read the transcript and can answer your questions.</span>
          </div>
        </div>
        <div class="yt-chat-input-area">
          <input type="text" id="yt-chat-input" placeholder="Ask about the video...">
          <button id="yt-chat-send" title="Send message">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- Analyze Tab -->
      <div id="tab-analyze" class="yt-tab-pane">
        <div class="yt-analyze-buttons">
          <button class="yt-analyze-btn" data-type="summary">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M14 17H4v2h10v-2zm6-8H4v2h16V9zM4 15h16v-2H4v2zM4 5v2h16V5H4z"/>
            </svg>
            Summary
          </button>
          <button class="yt-analyze-btn" data-type="patterns">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H8V4h12v12z"/>
            </svg>
            Patterns
          </button>
          <button class="yt-analyze-btn" data-type="insights">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/>
            </svg>
            Insights
          </button>
          <button class="yt-analyze-btn" data-type="key_points">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11 15h2v2h-2v-2zm0-8h2v6h-2V7zm1-5C6.47 2 2 6.5 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10A10 10 0 0 0 12 2z"/>
            </svg>
            Key Points
          </button>
          <button class="yt-analyze-btn" data-type="action_items">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/>
            </svg>
            Action Items
          </button>
          <button class="yt-analyze-btn" data-type="topics">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z"/>
            </svg>
            Topics
          </button>
        </div>
        <div id="yt-analyze-result">
          <div class="yt-analyze-placeholder">
            <p>Select an analysis type above to get AI-powered insights about this video.</p>
          </div>
        </div>
      </div>
    </div>
  `;

  // Add event listeners
  panel.querySelector('#yt-transcript-close').addEventListener('click', hidePanel);
  panel.querySelector('#yt-transcript-popout').addEventListener('click', popOutPanel);
  panel.querySelector('#yt-transcript-copy').addEventListener('click', copyTranscript);
  panel.querySelector('#yt-transcript-search-input').addEventListener('input', searchTranscript);

  // Resize logic
  const handle = panel.querySelector('.yt-resize-handle');
  let startY, startHeight;

  function initResize(e) {
    startY = e.clientY;
    startHeight = parseInt(document.defaultView.getComputedStyle(panel).height, 10);
    document.documentElement.addEventListener('mousemove', doResize, false);
    document.documentElement.addEventListener('mouseup', stopResize, false);
  }

  function doResize(e) {
    const newHeight = startHeight - (e.clientY - startY);
    if (newHeight > 200 && newHeight < window.innerHeight - 100) {
      panel.style.height = newHeight + 'px';
      panel.style.maxHeight = 'none'; // Override CSS max-height
    }
  }

  function stopResize() {
    document.documentElement.removeEventListener('mousemove', doResize, false);
    document.documentElement.removeEventListener('mouseup', stopResize, false);
  }

  handle.addEventListener('mousedown', initResize, false);

  // Tab switching
  panel.querySelectorAll('.yt-tab').forEach(tab => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });

  // Chat
  panel.querySelector('#yt-chat-send').addEventListener('click', sendChatMessage);
  panel.querySelector('#yt-chat-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendChatMessage();
  });

  // Analysis buttons
  panel.querySelectorAll('.yt-analyze-btn').forEach(btn => {
    btn.addEventListener('click', () => runAnalysis(btn.dataset.type));
  });

  return panel;
}

/**
 * Switch between tabs
 */
function switchTab(tabName) {
  currentTab = tabName;

  // Update tab buttons
  document.querySelectorAll('.yt-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.tab === tabName);
  });

  // Update tab content
  document.querySelectorAll('.yt-tab-pane').forEach(pane => {
    pane.classList.toggle('active', pane.id === `tab-${tabName}`);
  });
}

/**
 * Insert elements into the page
 */
function injectElements() {
  const secondaryInner = document.querySelector('#secondary-inner, #related');
  const belowPlayer = document.querySelector('#below');

  const button = createTranscriptButton();

  const actionsContainer = document.querySelector('#actions, #menu-container, #top-level-buttons-computed');

  if (settings.buttonPosition === 'floating') {
    if (!document.getElementById('yt-transcript-btn')) {
      document.body.appendChild(button);
    }
  } else {
    if (actionsContainer && !document.getElementById('yt-transcript-btn')) {
      const wrapper = document.createElement('div');
      wrapper.id = 'yt-transcript-btn-wrapper';
      wrapper.appendChild(button);
      actionsContainer.appendChild(wrapper);
    }
  }

  const panel = createTranscriptPanel();

  if (secondaryInner && !document.getElementById('yt-transcript-panel')) {
    secondaryInner.insertBefore(panel, secondaryInner.firstChild);
  } else if (belowPlayer && !document.getElementById('yt-transcript-panel')) {
    belowPlayer.insertBefore(panel, belowPlayer.firstChild);
  }
}

/**
 * Toggle panel visibility
 */
async function togglePanel() {
  const panel = document.getElementById('yt-transcript-panel');
  if (!panel) return;

  panelVisible = !panelVisible;

  if (panelVisible) {
    panel.classList.add('visible');
    const videoId = getVideoId();
    if (videoId && videoId !== currentVideoId) {
      currentVideoId = videoId;
      chatHistory = [];
      await fetchTranscript(videoId);
    }

    // Switch to default tab if opening for first time
    if (settings.defaultTab && settings.defaultTab !== 'transcript') {
      switchTab(settings.defaultTab);
    }
  } else {
    panel.classList.remove('visible');
  }
}

/**
 * Hide the panel
 */
function hidePanel() {
  const panel = document.getElementById('yt-transcript-panel');
  if (panel) {
    panel.classList.remove('visible');
    panelVisible = false;
  }
}

/**
 * Open panel in new tab
 */
function popOutPanel() {
  const videoId = getVideoId();
  if (videoId) {
    const url = chrome.runtime.getURL(`options.html?v=${videoId}&mode=popout`);
    window.open(url, '_blank');
  }
}

/**
 * Fetch transcript from API
 */
async function fetchTranscript(videoId) {
  const content = document.getElementById('yt-transcript-content');
  if (!content) return;

  content.innerHTML = `
    <div class="yt-transcript-loading">
      <div class="yt-transcript-spinner"></div>
      <span>Loading transcript...</span>
    </div>
  `;

  try {
    const response = await fetch(`${API_BASE}/youtube/video-timestamps`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        video: videoId,
        languages: ['en']
      })
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const timestamps = await response.json();
    transcriptData = timestamps;
    renderTranscript(timestamps);
  } catch (error) {
    console.error('Failed to fetch transcript:', error);
    content.innerHTML = `
      <div class="yt-transcript-error">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
        </svg>
        <p>Could not load transcript</p>
        <span>This video may not have captions available</span>
        <button onclick="location.reload()">Retry</button>
      </div>
    `;
  }
}

/**
 * Render transcript content
 */
function renderTranscript(timestamps) {
  const content = document.getElementById('yt-transcript-content');
  if (!content || !timestamps) return;

  const items = timestamps.map((line, index) => {
    const match = line.match(/^(\d+:\d+)\s*-\s*(.*)$/s);
    if (!match) return `<div class="yt-transcript-line">${line}</div>`;

    const [, timestamp, text] = match;
    const seconds = parseTimestamp(timestamp);

    return `
      <div class="yt-transcript-line" data-time="${seconds}" data-index="${index}">
        <span class="yt-transcript-timestamp" data-time="${seconds}">${timestamp}</span>
        <span class="yt-transcript-text">${text}</span>
      </div>
    `;
  }).join('');

  content.innerHTML = `<div class="yt-transcript-lines">${items}</div>`;

  content.querySelectorAll('.yt-transcript-line').forEach(el => {
    el.addEventListener('click', () => {
      const time = parseFloat(el.dataset.time);
      if (!isNaN(time)) seekToTime(time);
    });
  });
}

/**
 * Parse timestamp string to seconds
 */
function parseTimestamp(timestamp) {
  const parts = timestamp.split(':').map(Number);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

/**
 * Seek video to specific time
 */
function seekToTime(seconds) {
  const video = document.querySelector('video');
  if (video) {
    video.currentTime = seconds;
    video.play();
  }
}

/**
 * Copy transcript to clipboard
 */
async function copyTranscript() {
  if (!transcriptData) return;
  const text = transcriptData.join('\n');
  try {
    await navigator.clipboard.writeText(text);
    showToast('Transcript copied!');
  } catch (error) {
    showToast('Failed to copy', true);
  }
}

/**
 * Search within transcript
 */
function searchTranscript(e) {
  const query = e.target.value.toLowerCase().trim();
  const lines = document.querySelectorAll('.yt-transcript-line');

  lines.forEach(line => {
    const text = line.querySelector('.yt-transcript-text')?.textContent.toLowerCase() || '';
    const isMatch = query && text.includes(query);
    line.classList.toggle('search-match', isMatch);
    line.classList.toggle('search-hidden', query && !isMatch);
  });
}

/**
 * Send chat message
 */
async function sendChatMessage() {
  const input = document.getElementById('yt-chat-input');
  const message = input.value.trim();
  if (!message || !currentVideoId) return;

  input.value = '';
  const messagesContainer = document.getElementById('yt-chat-messages');

  // Remove welcome message if present
  const welcome = messagesContainer.querySelector('.yt-chat-welcome');
  if (welcome) welcome.remove();

  // Add user message
  addChatMessage('user', message);
  chatHistory.push({ role: 'user', content: message });

  // Show typing indicator
  const typingId = addTypingIndicator();

  try {
    const response = await fetch(`${API_BASE}/youtube/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        video: currentVideoId,
        messages: chatHistory,
      }),
    });

    removeTypingIndicator(typingId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP ${response.status}`);
    }

    const data = await response.json();
    addChatMessage('assistant', data.response);
    chatHistory.push({ role: 'assistant', content: data.response });

  } catch (error) {
    removeTypingIndicator(typingId);
    addChatMessage('error', `Error: ${error.message}`);
  }
}

/**
 * Add a chat message to the UI
 */
function addChatMessage(role, content) {
  const messagesContainer = document.getElementById('yt-chat-messages');
  const messageEl = document.createElement('div');
  messageEl.className = `yt-chat-message ${role}`;

  // Convert markdown-like formatting
  const formattedContent = content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');

  messageEl.innerHTML = `<div class="yt-chat-bubble">${formattedContent}</div>`;
  messagesContainer.appendChild(messageEl);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

/**
 * Add typing indicator
 */
function addTypingIndicator() {
  const messagesContainer = document.getElementById('yt-chat-messages');
  const id = 'typing-' + Date.now();
  const indicator = document.createElement('div');
  indicator.id = id;
  indicator.className = 'yt-chat-message assistant typing';
  indicator.innerHTML = `
    <div class="yt-chat-bubble">
      <div class="yt-typing-dots">
        <span></span><span></span><span></span>
      </div>
    </div>
  `;
  messagesContainer.appendChild(indicator);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
  return id;
}

/**
 * Remove typing indicator
 */
function removeTypingIndicator(id) {
  const indicator = document.getElementById(id);
  if (indicator) indicator.remove();
}

/**
 * Run AI analysis
 */
async function runAnalysis(analysisType) {
  if (!currentVideoId) return;

  const resultContainer = document.getElementById('yt-analyze-result');

  // Update button states
  document.querySelectorAll('.yt-analyze-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === analysisType);
  });

  resultContainer.innerHTML = `
    <div class="yt-analyze-loading">
      <div class="yt-transcript-spinner"></div>
      <span>Analyzing video...</span>
      <p>This may take a few seconds</p>
    </div>
  `;

  try {
    const response = await fetch(
      `${API_BASE}/youtube/ai/analyze`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          video: currentVideoId,
          type: analysisType
        })
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP ${response.status}`);
    }

    const data = await response.json();
    renderAnalysisResult(analysisType, data);

  } catch (error) {
    resultContainer.innerHTML = `
      <div class="yt-analyze-error">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
        </svg>
        <p>Analysis failed</p>
        <span>${error.message}</span>
        <button onclick="runAnalysis('${analysisType}')">Retry</button>
      </div>
    `;
  }
}

/**
 * Render analysis result
 */
function renderAnalysisResult(type, data) {
  const resultContainer = document.getElementById('yt-analyze-result');

  const typeLabels = {
    summary: 'Summary',
    patterns: 'Patterns',
    insights: 'Insights',
    key_points: 'Key Points',
    action_items: 'Action Items',
    topics: 'Topics',
  };

  // Convert markdown-like formatting
  const formattedResult = data.result
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^### (.*$)/gm, '<h4>$1</h4>')
    .replace(/^## (.*$)/gm, '<h3>$1</h3>')
    .replace(/^# (.*$)/gm, '<h2>$1</h2>')
    .replace(/^- (.*$)/gm, '<li>$1</li>')
    .replace(/^(\d+)\. (.*$)/gm, '<li>$2</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>');

  resultContainer.innerHTML = `
    <div class="yt-analyze-result-content">
      <div class="yt-analyze-result-header">
        <h4>${typeLabels[type] || type}</h4>
        <button class="yt-copy-result" title="Copy result">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
          </svg>
        </button>
      </div>
      <div class="yt-analyze-result-body">
        <p>${formattedResult}</p>
      </div>
    </div>
  `;

  // Add copy handler
  resultContainer.querySelector('.yt-copy-result').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(data.result);
      showToast('Analysis copied!');
    } catch (e) {
      showToast('Failed to copy', true);
    }
  });
}

/**
 * Show toast notification
 */
function showToast(message, isError = false) {
  const existing = document.querySelector('.yt-transcript-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `yt-transcript-toast ${isError ? 'error' : 'success'}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('visible'), 10);
  setTimeout(() => {
    toast.classList.remove('visible');
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

/**
 * Watch for navigation changes
 */
function watchNavigation() {
  let lastUrl = location.href;

  const observer = new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      handleNavigation();
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('popstate', handleNavigation);
  window.addEventListener('yt-navigate-finish', handleNavigation);
}

/**
 * Handle navigation to new page
 */
function handleNavigation() {
  currentVideoId = null;
  transcriptData = null;
  chatHistory = [];
  panelVisible = false;

  const panel = document.getElementById('yt-transcript-panel');
  if (panel) panel.classList.remove('visible');

  if (location.pathname === '/watch') {
    setTimeout(injectElements, 1000);
  }
}

/**
 * Initialize extension
 */
function init() {
  if (location.pathname !== '/watch') return;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(injectElements, 1500));
  } else {
    setTimeout(injectElements, 1500);
  }

  watchNavigation();
}

/**
 * Load settings from storage
 */
async function loadSettings() {
  try {
    const items = await chrome.storage.sync.get({
      buttonPosition: 'embedded',
      defaultTab: 'transcript',
      theme: 'system'
    });
    settings = items;
  } catch (e) {
    console.error('Failed to load settings:', e);
  }
}

// Listen for messages from popup/background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'togglePanel') {
    togglePanel();
    sendResponse({ success: true });
  }
  return true;
});

// Start
loadSettings().then(init);

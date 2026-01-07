/**
 * YouTube Transcript Fetcher - Popup Script
 */

const API_BASE = 'https://api1.youtubesummaries.cc';

// Check API status on popup open
async function checkApiStatus() {
  const dot = document.getElementById('status-dot');
  const text = document.getElementById('status-text');

  try {
    const response = await fetch(`${API_BASE}/health`);
    const data = await response.json();

    if (data.status === 'healthy') {
      dot.classList.remove('error');
      text.textContent = 'API is online and ready';
    } else {
      throw new Error('Unhealthy');
    }
  } catch (error) {
    dot.classList.add('error');
    text.textContent = 'API is currently unavailable';
  }
}

// Check if current tab is a YouTube video
async function checkCurrentTab() {
  const btn = document.getElementById('fetch-btn');

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (tab?.url?.includes('youtube.com/watch')) {
      btn.disabled = false;
      btn.addEventListener('click', () => fetchTranscriptForTab(tab));
    } else {
      btn.textContent = 'Open a YouTube video first';
    }
  } catch (error) {
    console.error('Error checking tab:', error);
    btn.textContent = 'Cannot access current tab';
  }
}

// Fetch transcript for current tab
async function fetchTranscriptForTab(tab) {
  const btn = document.getElementById('fetch-btn');
  btn.disabled = true;
  btn.textContent = 'Fetching...';

  try {
    // Send message to content script to show panel
    await chrome.tabs.sendMessage(tab.id, { action: 'togglePanel' });
    window.close();
  } catch (error) {
    console.error('Error sending message:', error);
    btn.textContent = 'Error - Try refreshing the page';
    btn.disabled = false;
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  checkApiStatus();
  checkCurrentTab();
});

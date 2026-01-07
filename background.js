/**
 * YouTube Transcript Fetcher - Background Service Worker
 */

// Listen for messages from content script or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'fetchTranscript') {
    fetchTranscript(message.videoId)
      .then(sendResponse)
      .catch(error => sendResponse({ error: error.message }));
    return true; // Keep channel open for async response
  }
});

// Fetch transcript from API
async function fetchTranscript(videoId) {
  const response = await fetch(
    `https://api1.youtubesummaries.cc/youtube/video-timestamps`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        video: videoId,
        languages: ['en']
      })
    }
  );

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}

// Handle extension install/update
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('YouTube Transcript Fetcher installed');
  } else if (details.reason === 'update') {
    console.log('YouTube Transcript Fetcher updated to', chrome.runtime.getManifest().version);
  }
});

// Optional: Add context menu item
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'fetchTranscript',
    title: 'Get Video Transcript',
    contexts: ['page'],
    documentUrlPatterns: ['*://www.youtube.com/watch*', '*://youtube.com/watch*']
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'fetchTranscript') {
    chrome.tabs.sendMessage(tab.id, { action: 'togglePanel' });
  }
});

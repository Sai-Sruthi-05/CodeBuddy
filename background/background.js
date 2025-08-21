class CodeBuddyBackground {
  constructor() { this.init(); }

  init() {
    this.setupMessageListener();
    this.setupContextMenu();
    this.setupInstallListener();
  }

  setupMessageListener() {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      switch (request.action) {
        case 'openPopup':
          this.openPopup();
          break;
        case 'getSettings':
          this.getSettings(sendResponse);
          return true;
        case 'saveSettings':
          this.saveSettings(request.settings, sendResponse);
          return true;
      }
    });
  }

  setupContextMenu() {
    chrome.runtime.onInstalled.addListener(() => {
      chrome.contextMenus.create({
        id: 'codebuddy-hint',
        title: '🤖 Get CodeBuddy Hint',
        contexts: ['page'],
        documentUrlPatterns: ['https://leetcode.com/problems/*']
      });
      chrome.contextMenus.create({
        id: 'codebuddy-explain',
        title: '🤔 Explain with CodeBuddy',
        contexts: ['page'],
        documentUrlPatterns: ['https://leetcode.com/problems/*']
      });
    });

    chrome.contextMenus.onClicked.addListener((info, tab) => {
      if (!tab?.id) return;
      switch (info.menuItemId) {
        case 'codebuddy-hint':
          this.requestHint(tab);
          break;
        case 'codebuddy-explain':
          this.requestExplanation(tab);
          break;
      }
    });
  }

  setupInstallListener() {
    chrome.runtime.onInstalled.addListener(details => {
      if (details.reason === 'install') {
        this.showWelcomeNotification();
        this.setDefaultSettings();
      }
    });
  }

  // ✅ Opens the SAME popup as clicking the extension icon
  async openPopup() {
    try {
      await chrome.action.openPopup();
    } catch (err) {
      console.error("Failed to open popup:", err);
    }
  }

  async requestHint(tab) {
    try {
      await chrome.tabs.sendMessage(tab.id, { action: 'getProblemData' });
      this.openPopup();
    } catch (e) {
      console.error('Error requesting hint:', e);
    }
  }

  async requestExplanation(tab) {
    try {
      await chrome.tabs.sendMessage(tab.id, { action: 'getProblemData' });
      this.openPopup();
    } catch (e) {
      console.error('Error requesting explanation:', e);
    }
  }

  getSettings(sendResponse) {
    chrome.storage.sync.get(['codebuddySettings'], result => {
      const defaults = {
        apiProvider: 'openai',
        hintLevel: 'beginner',
        autoHint: false,
        notifications: true
      };
      sendResponse(result.codebuddySettings || defaults);
    });
  }

  saveSettings(settings, sendResponse) {
    chrome.storage.sync.set({ codebuddySettings: settings }, () => sendResponse({ success: true }));
  }

  setDefaultSettings() {
    const defaults = {
      apiProvider: 'openai',
      hintLevel: 'beginner',
      autoHint: false,
      notifications: true
    };
    chrome.storage.sync.set({ codebuddySettings: defaults });
  }

  showWelcomeNotification() {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: 'CodeBuddy Installed! 🎉',
      message: 'Your AI coding assistant is ready. Visit any LeetCode problem to get started!'
    });
  }
}

new CodeBuddyBackground();

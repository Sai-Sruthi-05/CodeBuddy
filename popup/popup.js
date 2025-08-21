class CodeBuddyPopup {
  constructor() {
    const DEV_MODE = false; 
    this.backendUrl = DEV_MODE 
    ? "http://localhost:3000"
    : "https://codebuddy-va5d.onrender.com";
    this.buttonsDisabled = true;
    this.init();
  }

  async init() {
    await this.ensureUserId();      
    await this.logUserVisit();      
    this.bindEvents();
    await this.checkConnection();
    await this.loadSettings();
  }

  async ensureUserId() {
    let userId = await new Promise(resolve => {
      chrome.storage.sync.get(['userId'], result => resolve(result.userId));
    });

    if (!userId) {
      userId = 'user_' + Math.random().toString(36).substr(2, 9);
      await new Promise(resolve => {
        chrome.storage.sync.set({ userId }, resolve);
      });
      console.log(`🔑 New userId assigned: ${userId}`);
    }
  }

  async logUserVisit() {
    const userId = await new Promise(resolve => {
      chrome.storage.sync.get(['userId'], result => resolve(result.userId));
    });

    try {
      await fetch(`${this.backendUrl}/log-visit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          timestamp: new Date().toISOString()
        })
      });
      console.log(`📌 Visit logged for ${userId}`);
    } catch (err) {
      console.warn('⚠️ User visit logging failed', err);
    }
  }

  bindEvents() {
    document.getElementById('getHintBtn').addEventListener('click', () => {
      if (!this.buttonsDisabled) this.getHint();
    });
    document.getElementById('explainBtn').addEventListener('click', () => {
      if (!this.buttonsDisabled) this.explainProblem();
    });
    document.getElementById('settingsBtn').addEventListener('click', () => this.toggleSettings());
    document.getElementById('saveSettings').addEventListener('click', () => this.saveSettings());
  }

  setButtonsEnabled(enabled) {
    this.buttonsDisabled = !enabled;
    ['getHintBtn', 'explainBtn'].forEach(id => {
      const btn = document.getElementById(id);
      btn.disabled = !enabled;
      btn.classList.toggle('disabled', !enabled);
    });
  }

  async checkConnection() {
    const statusIndicator = document.getElementById('statusIndicator');
    const statusText = document.getElementById('statusText');

    try {
      const scriptOk = await this.testContentScript();
      if (!scriptOk) {
        const injected = await this.injectContentScriptIfNeeded();
        if (!injected) throw new Error('Content script not loaded');
      }

      const response = await fetch(`${this.backendUrl}/health`).catch(() => null);
      if (response && response.ok) {
        statusIndicator.className = 'status-indicator connected';
        statusText.textContent = 'Connected to AI service';
      } else {
        statusIndicator.className = 'status-indicator';
        statusText.textContent = 'Extension ready (offline mode)';
      }

      this.setButtonsEnabled(true);
    } catch (error) {
      statusIndicator.className = 'status-indicator error';
      statusText.textContent = 'Please open a LeetCode problem page';
      this.setButtonsEnabled(false);
      console.error('Connection check failed:', error);
    }
  }

  async testContentScript() {
    return new Promise(resolve => {
      chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
        const tab = tabs[0];
        if (tab?.url?.includes('leetcode.com')) {
          chrome.tabs.sendMessage(tab.id, { action: 'testConnection' }, response => {
            resolve(!chrome.runtime.lastError && response?.success);
          });
        } else {
          resolve(false);
        }
      });
    });
  }

  async injectContentScriptIfNeeded() {
    return new Promise(resolve => {
      chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
        const tab = tabs[0];
        if (tab?.url?.includes('leetcode.com')) {
          chrome.scripting.executeScript(
            { target: { tabId: tab.id }, files: ['content/content.js'] },
            () => {
              if (chrome.runtime.lastError) {
                console.warn('Script injection failed:', chrome.runtime.lastError);
                resolve(false);
              } else {
                setTimeout(() => this.testContentScript().then(resolve), 250);
              }
            }
          );
        } else {
          resolve(false);
        }
      });
    });
  }

  async getCurrentProblem() {
    return new Promise(resolve => {
      chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
        const tab = tabs[0];
        if (tab?.url?.includes('leetcode.com')) {
          chrome.tabs.sendMessage(tab.id, { action: 'getProblemData' }, response => {
            if (chrome.runtime.lastError) {
              resolve({
                title: 'LeetCode Problem',
                difficulty: 'Medium',
                description: 'Problem data not available',
                url: tab.url
              });
            } else {
              resolve(
                response || {
                  title: 'LeetCode Problem',
                  difficulty: 'Medium',
                  description: 'Problem data not available',
                  url: tab.url
                }
              );
            }
          });
        } else {
          resolve({
            title: 'Demo Problem',
            difficulty: 'Medium',
            description: 'Please visit a LeetCode problem page to get specific hints.',
            url: 'https://leetcode.com'
          });
        }
      });
    });
  }

  async getHint() {
    await this.handleAIRequest('getHintBtn', '/api/hint', 'hint', 'showHint');
  }

  async explainProblem() {
    await this.handleAIRequest('explainBtn', '/api/explain', 'explanation', 'showExplanation');
  }

  async handleAIRequest(buttonId, endpoint, dataKey, messageAction) {
    const btn = document.getElementById(buttonId);
    const originalText = btn.textContent;

    try {
      btn.textContent = '🔄 Processing...';
      btn.classList.add('loading');

      const problemData = await this.getCurrentProblem();
      const settings = await this.getStoredSettings();

      const response = await fetch(`${this.backendUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problem: problemData, settings })
      });

      const result = await response.json();

      if (result.success) {
        chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
          chrome.tabs.sendMessage(tabs[0].id, { action: messageAction, [dataKey]: result[dataKey] });
        });
        window.close();
      } else {
        this.showError(result.error || 'Failed to process request');
      }
    } catch (error) {
      console.error('Error in AI request:', error);
      this.showError('Network error. Please check your connection.');
    } finally {
      btn.textContent = originalText;
      btn.classList.remove('loading');
    }
  }

  toggleSettings() {
    const panel = document.getElementById('settingsPanel');
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
  }

  saveSettings() {
    const settings = {
      apiProvider: document.getElementById('apiProvider').value,
      hintLevel: document.getElementById('hintLevel').value
    };
    chrome.storage.sync.set({ codebuddySettings: settings }, () => {
      this.showSuccess('Settings saved!');
      setTimeout(() => this.toggleSettings(), 900);
    });
  }

  async loadSettings() {
    const settings = await this.getStoredSettings();
    document.getElementById('apiProvider').value = settings.apiProvider;
    document.getElementById('hintLevel').value = settings.hintLevel;
  }

  async getStoredSettings() {
    return new Promise(resolve => {
      chrome.storage.sync.get(['codebuddySettings'], result => {
        resolve(result.codebuddySettings || { apiProvider: 'gemini', hintLevel: 'beginner' });
      });
    });
  }

  showError(message) {
    this.showMessage(message, '#f8d7da', '#721c24');
  }

  showSuccess(message) {
    this.showMessage(message, '#d4edda', '#155724');
  }

  showMessage(message, bgColor, textColor) {
    const container = document.querySelector('.container');
    const msgDiv = document.createElement('div');
    msgDiv.className = 'error-message';
    msgDiv.style.background = bgColor;
    msgDiv.style.color = textColor;
    msgDiv.textContent = message;
    container.appendChild(msgDiv);
    setTimeout(() => msgDiv.remove(), 3000);
  }
}

document.addEventListener('DOMContentLoaded', () => new CodeBuddyPopup());

class CodeBuddyContent {
  constructor() {
    this.isDragging = false;
    this.dragOffset = { x: 0, y: 0 };
    this.init();
  }

  init() {
    this.createHintButton();
    this.setupMessageListener();
    this.observePageChanges();
  }

  createHintButton() {
    const existingBtn = document.getElementById('codebuddy-hint-btn');
    if (existingBtn) existingBtn.remove();

    const hintButton = document.createElement('button');
    hintButton.id = 'codebuddy-hint-btn';
    hintButton.className = 'codebuddy-hint-button';
    hintButton.innerHTML = '🤖 CodeBuddy';
    hintButton.title = 'Drag to move, Click to open CodeBuddy';

    this.makeDraggable(hintButton);

    // ✅ now floating button triggers extension popup (not in-page modal)
    hintButton.addEventListener('click', () => {
      if (!this.isDragging) {
        console.log('CodeBuddy: Floating button clicked → opening popup');
        chrome.runtime.sendMessage({ action: "openPopup" });
      }
    });

    this.insertHintButton(hintButton);
  }

  makeDraggable(button) {
    let startTime = 0;
    let startPos = { x: 0, y: 0 };

    button.addEventListener('mousedown', e => {
      startTime = Date.now();
      startPos = { x: e.clientX, y: e.clientY };

      const rect = button.getBoundingClientRect();
      this.dragOffset.x = e.clientX - rect.left;
      this.dragOffset.y = e.clientY - rect.top;

      e.preventDefault();
    });

    document.addEventListener('mousemove', e => {
      const distance = Math.hypot(e.clientX - startPos.x, e.clientY - startPos.y);
      if (startTime && distance > 5) {
        if (!this.isDragging) {
          this.isDragging = true;
          button.style.opacity = '0.8';
          button.style.cursor = 'grabbing';
        }

        const x = e.clientX - this.dragOffset.x;
        const y = e.clientY - this.dragOffset.y;
        const maxX = window.innerWidth - button.offsetWidth;
        const maxY = window.innerHeight - button.offsetHeight;
        button.style.left = Math.max(0, Math.min(x, maxX)) + 'px';
        button.style.top = Math.max(0, Math.min(y, maxY)) + 'px';
        button.style.right = 'auto';
        button.style.bottom = 'auto';
      }
    });

    document.addEventListener('mouseup', () => {
      if (this.isDragging) {
        this.isDragging = false;
        button.style.opacity = '1';
        button.style.cursor = 'grab';
      }
      startTime = 0;
    });
  }

  insertHintButton(button) {
    button.style.position = 'fixed';
    button.style.top = '120px';
    button.style.right = '20px';
    button.style.zIndex = '999999';
    button.style.cursor = 'grab';
    document.body.appendChild(button);
    console.log('CodeBuddy: Draggable button inserted');
  }

  // ------------------------------
  // Still keep these for popup → content.js communication
  // ------------------------------
  setupMessageListener() {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      switch (request.action) {
        case 'getProblemData':
          sendResponse(this.extractProblemData());
          break;
        case 'showHint':
          this.displayHint(request.hint);
          break;
        case 'showExplanation':
          this.displayExplanation(request.explanation);
          break;
        case 'testConnection':
          sendResponse({ success: true, message: 'Content script is working!' });
          break;
      }
      return true;
    });
  }

  extractProblemData() {
    const data = {
      title: '',
      description: '',
      difficulty: '',
      url: window.location.href,
      found: false
    };

    const titleSelectors = [
      '[data-cy="question-title"]',
      '.text-title-large',
      '.text-lg.font-medium',
      '.css-v3d350',
      '.question-title',
      'h1',
      '[class*="title"]'
    ];
    for (const selector of titleSelectors) {
      const el = document.querySelector(selector);
      if (el) { data.title = el.textContent.trim(); data.found = true; break; }
    }
    if (!data.title) {
      const urlMatch = window.location.pathname.match(/\/problems\/([^/]+)/);
      if (urlMatch) { data.title = urlMatch[1].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()); data.found = true; }
    }

    const difficultySelectors = [
      '[class*="text-difficulty-easy"]',
      '[class*="text-difficulty-medium"]',
      '[class*="text-difficulty-hard"]',
      '[class*="difficulty"]',
      '.difficulty-easy',
      '.difficulty-medium',
      '.difficulty-hard'
    ];
    for (const selector of difficultySelectors) {
      const el = document.querySelector(selector);
      if (el) { data.difficulty = this.extractDifficultyFromElement(el); break; }
    }
    if (!data.difficulty) {
      const t = document.body.textContent.toLowerCase();
      if (t.includes('easy')) data.difficulty = 'Easy';
      else if (t.includes('medium')) data.difficulty = 'Medium';
      else if (t.includes('hard')) data.difficulty = 'Hard';
      else data.difficulty = 'Medium';
    }

    const descSelectors = [
      '[data-track-load="description_content"]',
      '[class*="content"]',
      '[class*="description"]',
      '.question-content',
      '.content__u3I1'
    ];
    for (const selector of descSelectors) {
      const el = document.querySelector(selector);
      if (el) { data.description = el.textContent.trim().substring(0, 800); break; }
    }

    if (!data.title) data.title = 'LeetCode Problem';
    if (!data.description) data.description = 'Problem description not available';
    return data;
  }

  extractDifficultyFromElement(el) {
    const allText = `${el.textContent.toLowerCase()} ${el.className.toLowerCase()}`;
    if (allText.includes('easy')) return 'Easy';
    if (allText.includes('medium')) return 'Medium';
    if (allText.includes('hard')) return 'Hard';
    return 'Medium';
  }

  displayHint(hint) { this.showModal('💡 Smart Hint', hint, 'hint'); }
  displayExplanation(explanation) { this.showModal('🤔 Problem Explanation', explanation, 'explanation'); }

  showModal(title, content) {
    const existing = document.getElementById('codebuddy-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'codebuddy-modal';
    modal.className = 'codebuddy-modal';
    modal.innerHTML = `
      <div class="codebuddy-modal-content">
        <div class="codebuddy-modal-header">
          <h3>${title}</h3>
          <button class="codebuddy-modal-close">&times;</button>
        </div>
        <div class="codebuddy-modal-body">
          <div class="codebuddy-content-text">${this.formatContent(content)}</div>
        </div>
        <div class="codebuddy-modal-footer">
          <button class="codebuddy-btn codebuddy-btn-primary" onclick="this.closest('.codebuddy-modal').remove()">Got it! 👍</button>
        </div>
      </div>`;
    modal.querySelector('.codebuddy-modal-close').addEventListener('click', () => modal.remove());
    modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
    document.body.appendChild(modal);
  }

  formatContent(content) {
    return content
      .replace(/\n/g, '<br>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>');
  }

  observePageChanges() {
    let currentUrl = window.location.href;
    const observer = new MutationObserver(() => {
      if (window.location.href !== currentUrl) {
        currentUrl = window.location.href;
        setTimeout(() => this.createHintButton(), 1500);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new CodeBuddyContent());
} else {
  new CodeBuddyContent();
}

console.log('CodeBuddy Content Script Loaded! 🤖');

# 🤖 CodeBuddy - Smart Coding Assistant

A Chrome extension that provides AI-powered hints and explanations for LeetCode problems, helping developers learn and improve their coding skills.

## ✨ Features

- 🧠 **Smart Hints**: Get AI-generated hints tailored to problem difficulty
- 📚 **Problem Explanations**: Understand problems with beginner-friendly explanations  
- 🎯 **Adaptive Learning**: Hints adjust based on your skill level
- 🚀 **Easy Integration**: Works seamlessly with LeetCode interface
- ⚙️ **Customizable**: Choose between Gemini and Hugging Face AI providers

## 🛠️ Tech Stack

### Frontend (Chrome Extension)
- **Manifest V3** - Modern Chrome extension architecture
- **Vanilla JavaScript** - Lightweight and fast
- **CSS3** - Beautiful, responsive UI
- **Chrome APIs** - Storage, messaging, and content scripts

### Backend (Node.js Server)
- **Express.js** - Web server framework
- **Gemini API** - Primary AI service
- **Hugging Face API** - Alternative AI provider
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management
- **Mongoose** - ODM for MongoDB

## 🚀 Quick Start

You don’t need to run any backend or set up APIs — just load the extension and use it! 🎉  

### 1. Install the Extension
1. Clone or download this repository (ZIP and extract).  
2. Open Chrome and go to `chrome://extensions/`.  
3. Enable **Developer mode** (top-right toggle).  
4. Click **Load unpacked**.  
5. Select the project folder (where `manifest.json` is located).  

### 2. Use the Extension
1. Open any **LeetCode problem page**.  
2. Look for the **🤖 CodeBuddy** button near the problem title.  
3. Click the extension icon in Chrome’s toolbar to open the popup.  
4. Try:  
   - 💡 **Get Smart Hint** → AI-generated hints  
   - 🤔 **Explain Problem** → Beginner-friendly explanation  


## 📁 Project Structure

```
codebuddy-extension/
├── manifest.json                  # Extension configuration
├── package.json                   # Node.js dependencies
├── package-lock.json              #For all the packages
├── README.md                      # This file
├── .env                           # Environment variables template
│
├── popup/                         # Extension popup UI
│   ├── popup.html                 # Popup interface
│   ├── popup.css                  # Popup styling
│   └── popup.js                   # Popup functionality
│
├── content/                       # Content scripts (injected into LeetCode)
│   ├── content.js                 # Main content script
│   └── content.css                # Content script styling
│
├── background/                    # Background service worker
│   └── background.js              # Extension background logic
│
├── server/                        # Backend Node.js server
│   └── services/                  # Service modules
│   |    ├── aiService.js          # AI provider integration
│   |    ├── hintService.js        # Hint generation logic
│   |    └── explanationService.js # Explanation generation
|   └── public/
|       └── dashboard.html         #To display logs 
|── index.js                       # Main server file
└── icons/                         # Extension icons (add your own)
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## 🔧 Configuration

### AI Providers

The extension supports two AI providers:

1. **Gemini (Recommended)**
   - More accurate and context-aware responses
   - Requires Gemini API key
   - Uses gemini-pro model

2. **Hugging Face**
   - Free alternative option
   - Requires Hugging Face API key
   - Uses DialoGPT-medium model (configurable)

### Hint Levels

- **Beginner**: Simple, step-by-step guidance
- **Intermediate**: Structured algorithmic hints
- **Advanced**: Optimization-focused suggestions


## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.


## 🌟 Roadmap

- [ ] Support for more coding platforms (HackerRank, CodeSignal)
- [ ] Custom hint templates
- [ ] Offline mode with cached responses
- [ ] Integration with popular IDEs

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/Sai-Sruthi-05/CodeBuddy/issues) page
2. Create a new issue with detailed description
3. Include error logs and browser console output

---

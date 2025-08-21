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

### Prerequisites
- Node.js (v14 or higher)
- Chrome browser
- Gemini API key or Hugging Face API key

### 1. Clone and Setup Backend

```bash
# Clone the repository
git clone <your-repo-url>
cd codebuddy-extension

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Add your API keys to .env file
GEMINI_API_KEY=your_openai_api_key_here
HUGGINGFACE_API_KEY=your_huggingface_api_key_here
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/codebuddy
```

### 2. Start the Backend Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will run on `http://localhost:3000`

### 3. Load Chrome Extension

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (top right toggle)
3. Click "Load unpacked"
4. Select the project folder (containing `manifest.json`)
5. The CodeBuddy extension should now appear in your extensions

### 4. Test the Extension

1. Visit any LeetCode problem page
2. Look for the "🤖 CodeBuddy" button near the problem title
3. Click the extension icon in the toolbar to open the popup
4. Try getting hints and explanations!

## 📁 Project Structure

```
codebuddy-extension/
├── manifest.json              # Extension configuration
├── package.json              # Node.js dependencies
├── README.md                 # This file
├── .env                      # Environment variables template
│
├── popup/                   # Extension popup UI
│   ├── popup.html          # Popup interface
│   ├── popup.css           # Popup styling
│   └── popup.js            # Popup functionality
│
├── content/                 # Content scripts (injected into LeetCode)
│   ├── content.js          # Main content script
│   └── content.css         # Content script styling
│
├── background/              # Background service worker
│   └── background.js       # Extension background logic
│
├── server/                  # Backend Node.js server
│   └── services/           # Service modules
│       ├── aiService.js    # AI provider integration
│       ├── hintService.js  # Hint generation logic
│       └── explanationService.js # Explanation generation
|── index.js                 # Main server file
└── icons/                   # Extension icons (add your own)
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

## 🚀 Deployment

### Backend Deployment (Render.com)

1. Create account on [Render.com](https://render.com)
2. Connect your GitHub repository
3. Create a new Web Service
4. Set environment variables in Render dashboard
5. Deploy and get your backend URL

### MongoDB Setup
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas)  
2. Whitelist `0.0.0.0/0` or your Render/Vercel server IP  
3. Copy your connection string and set it as `MONGODB_URI` in Render environment variables  
4. Deploy your backend — it will now connect to MongoDB automatically  

### Update Extension Configuration

After deploying the backend, update the `backendUrl` in `popup/popup.js`:

```javascript
this.backendUrl = 'https://your-app-name.render.com';
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Troubleshooting

### Common Issues

1. **Extension not loading**
   - Check that all files are in the correct structure
   - Verify `manifest.json` is valid
   - Check Chrome developer console for errors

2. **Backend connection failed**
   - Ensure the server is running on port 3000
   - Check that API keys are properly set in `.env`
   - Verify CORS is enabled for your domain

3. **AI responses not working**
   - Verify API keys are valid and have sufficient credits
   - Check server logs for error messages
   - Test API connection using the health endpoint

### Debug Mode

Enable debug logging by adding to your `.env`:
```
NODE_ENV=development
```

## 🌟 Roadmap

- [ ] Support for more coding platforms (HackerRank, CodeSignal)
- [ ] Custom hint templates
- [ ] Offline mode with cached responses
- [ ] Integration with popular IDEs

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-username/codebuddy-extension/issues) page
2. Create a new issue with detailed description
3. Include error logs and browser console output

---

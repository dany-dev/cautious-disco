# 🚀 Quick Setup Guide

## API Key Configuration

The application requires an OpenAI API key to function. You have two options:

### Option 1: Environment Variable (Recommended for Production)

1. Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Edit the `.env.local` file in the project root
3. Replace `your_openai_api_key_here` with your actual API key:

```env
OPENAI_API_KEY=sk-your-actual-api-key-here
```

### Option 2: In-App Setup (Easier for Development)

1. Start the application: `npm run dev`
2. The app will automatically show a setup screen
3. Enter your OpenAI API key in the provided field
4. Click "Test & Continue"

## Features Overview

### Core Features
- **Real-time Chat**: Streaming AI responses
- **Prompt Templates**: Pre-built templates for common use cases
- **Conversation History**: Save and manage multiple conversations
- **Advanced Settings**: Fine-tune AI parameters

### Getting Started
1. Configure your API key (see above)
2. Start chatting with the AI
3. Try the pre-built templates
4. Explore advanced settings for different use cases

## Troubleshooting

### Common Issues

**"API key not configured" error:**
- Make sure you've entered a valid OpenAI API key
- Check that the key starts with `sk-`
- Verify your OpenAI account has credits

**Application won't start:**
- Run `npm install` to install dependencies
- Ensure Node.js 18+ is installed
- Check that port 3000 is available

**API errors:**
- Check your internet connection
- Verify your OpenAI API key is valid
- Ensure you haven't exceeded rate limits

## Need Help?

- 📖 Check the full [README.md](README.md) for detailed documentation
- 🔧 View browser console for technical errors
- 💬 Check OpenAI's [API documentation](https://platform.openai.com/docs) for API-specific issues

---

**Happy prompting! 🎯**
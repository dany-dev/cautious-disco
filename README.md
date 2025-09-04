# AI Prompt Engineer

A modern, ChatGPT-like web application for prompt engineering with advanced AI features. Built with Next.js, TypeScript, and OpenAI's API.

## Features

### Core Functionality
- **Real-time Chat**: Streaming AI responses for instant feedback
- **Prompt Templates**: Create, save, and reuse custom prompt templates
- **Conversation History**: Save and manage multiple conversations
- **Advanced Settings**: Fine-tune AI parameters (temperature, max tokens, model selection)

### Advanced Features
- **Export/Import**: Backup and restore conversations and templates
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Modern UI**: Beautiful, intuitive interface with smooth animations
- **Error Handling**: Comprehensive error handling with user-friendly messages

## Getting Started

### Prerequisites
- Node.js 18+
- OpenAI API key

### Installation

1. Clone or download this project
2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure your OpenAI API key:
   - Copy `.env.local` file
   - Replace `your_openai_api_key_here` with your actual OpenAI API key

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Basic Chat
1. Type your message in the input field
2. Press Enter or click the send button
3. Watch the AI respond in real-time

### Using Templates
1. Click the "Templates" button in the header
2. Browse existing templates or create new ones
3. Click "Use Template" to apply it to your chat

### Managing Conversations
1. Click the "History" button to view saved conversations
2. Click on any conversation to load it
3. Use "New Conversation" to start fresh

### Advanced Settings
1. Click the "Settings" button for AI parameter controls
2. Adjust temperature, max tokens, and other settings
3. Changes apply to new messages

### Export/Import
- **Conversations**: Use the History panel's export/import buttons
- **Templates**: Use the Templates panel's export/import buttons
- Files are saved as JSON for easy backup and sharing

## Configuration

### Environment Variables
```env
OPENAI_API_KEY=your_openai_api_key_here
NEXT_PUBLIC_APP_NAME=AI Prompt Engineer
NEXT_PUBLIC_APP_VERSION=1.0.0
```

### Default Settings
- **Model**: GPT-5
- **Temperature**: 0.7 (balanced creativity)
- **Max Tokens**: 1000
- **Top P**: 1.0
- **Frequency Penalty**: 0
- **Presence Penalty**: 0

## Project Structure

```
src/
├── app/
│   ├── api/chat/          # Chat API endpoints
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── components/
│   ├── ChatContainer.tsx  # Main chat interface
│   ├── ChatMessage.tsx    # Individual message component
│   ├── ChatInput.tsx      # Message input component
│   ├── PromptTemplates.tsx # Template management
│   ├── ConversationHistory.tsx # History management
│   ├── AdvancedSettings.tsx # Settings panel
│   └── index.ts           # Component exports
├── lib/
│   └── openai.ts          # OpenAI service
├── types/
│   └── index.ts           # TypeScript types
└── utils/
    ├── storage.ts         # Local storage utilities
    └── defaultTemplates.ts # Default prompt templates
```

## Technologies Used

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **AI**: OpenAI API
- **State Management**: React hooks
- **Storage**: Browser localStorage

## API Reference

### POST /api/chat
Send a chat message and receive AI response.

**Request Body:**
```json
{
  "messages": [
    {
      "id": "msg_123",
      "role": "user",
      "content": "Hello, AI!",
      "timestamp": "2024-01-01T00:00:00.000Z"
    }
  ],
  "settings": {
    "model": "gpt-5",
    "temperature": 0.7,
    "maxTokens": 1000,
    "topP": 1,
    "frequencyPenalty": 0,
    "presencePenalty": 0
  },
  "stream": true
}
```

**Response:**
Streaming response with AI-generated content or JSON with complete response.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For issues or questions:
1. Check the browser console for errors
2. Verify your OpenAI API key is correctly configured
3. Ensure you have sufficient API credits
4. Check network connectivity

---

**Built with ❤️ for prompt engineers everywhere**

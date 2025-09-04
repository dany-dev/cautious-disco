'use client';

import { useState, useEffect } from 'react';
import { ChatContainer } from '@/components/ChatContainer';
import { ApiKeySetup } from '@/components/ApiKeySetup';
import { ChatSettings } from '@/types';

const defaultSettings: ChatSettings = {
  model: 'gpt-5',
  temperature: 0.7,
  maxTokens: 1000,
  topP: 1,
  frequencyPenalty: 0,
  presencePenalty: 0,
};

export default function Home() {
  const [settings] = useState<ChatSettings>(defaultSettings);
  const [isApiKeyConfigured, setIsApiKeyConfigured] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkApiKeyConfiguration();
  }, []);

  const checkApiKeyConfiguration = () => {
    // Check if API key is configured in environment or localStorage
    const envApiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
    const localApiKey = typeof window !== 'undefined' ? localStorage.getItem('openai_api_key') : null;

    const hasApiKey = Boolean(
      (envApiKey && envApiKey !== 'your_openai_api_key_here') ||
      (localApiKey && localApiKey.trim() !== '' && localApiKey !== 'your_openai_api_key_here')
    );

    setIsApiKeyConfigured(hasApiKey);
    setIsLoading(false);
  };

  const handleApiKeyConfigured = () => {
    setIsApiKeyConfigured(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isApiKeyConfigured) {
    return <ApiKeySetup onApiKeyConfigured={handleApiKeyConfigured} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            AI Prompt Engineer
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Craft, test, and refine your AI prompts with advanced tools and real-time feedback.
            Similar to ChatGPT but designed specifically for prompt engineering.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden h-[calc(100vh-200px)] min-h-[600px]">
          <ChatContainer settings={settings} />
        </div>

        <footer className="text-center mt-6 text-sm text-gray-500">
          <p>Built with Next.js, OpenAI, and Tailwind CSS</p>
        </footer>
      </div>
    </div>
  );
}

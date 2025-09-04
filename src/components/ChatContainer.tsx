'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Message, ChatSettings, PromptTemplate, Conversation } from '@/types';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { PromptTemplates } from './PromptTemplates';
import { ConversationHistory } from './ConversationHistory';
import { AdvancedSettings } from './AdvancedSettings';
import { Loader2, MessageSquare, BookOpen, History, Settings } from 'lucide-react';
import { LocalStorage } from '@/utils/storage';
import { defaultTemplates } from '@/utils/defaultTemplates';

const defaultSettings: ChatSettings = {
  model: 'gpt-5',
  temperature: 0.7,
  maxTokens: 1000,
  topP: 1,
  frequencyPenalty: 0,
  presencePenalty: 0,
};

interface ChatContainerProps {
  initialMessages?: Message[];
  settings?: ChatSettings;
  onMessagesChange?: (messages: Message[]) => void;
}

export const ChatContainer: React.FC<ChatContainerProps> = ({
  initialMessages = [],
  settings,
  onMessagesChange,
}) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [currentSettings, setCurrentSettings] = useState<ChatSettings>(settings || defaultSettings);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize default templates if none exist
  useEffect(() => {
    const existingTemplates = LocalStorage.getTemplates();
    if (existingTemplates.length === 0) {
      defaultTemplates.forEach(template => {
        LocalStorage.saveTemplate(template);
      });
    }
  }, []);

  // Scroll to bottom when new messages are added
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Notify parent of messages changes
  useEffect(() => {
    onMessagesChange?.(messages);
  }, [messages, onMessagesChange]);

  const handleSendMessage = async (content: string) => {
    if (!settings) {
      setError('Chat settings not configured');
      return;
    }

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
    };

    // Add user message
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    // Create streaming assistant message
    const assistantMessageId = `msg_${Date.now() + 1}`;
    const streamingMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, streamingMessage]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          settings,
          stream: true,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get response');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('Failed to get response reader');
      }

      let accumulatedContent = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);

            if (data === '[DONE]') {
              // Streaming complete
              setMessages(prev => prev.map(msg =>
                msg.id === assistantMessageId
                  ? { ...msg, content: accumulatedContent }
                  : msg
              ));
              break;
            }

            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                accumulatedContent += parsed.content;

                // Update the streaming message in real-time
                setMessages(prev => prev.map(msg =>
                  msg.id === assistantMessageId
                    ? { ...msg, content: accumulatedContent }
                    : msg
                ));
              }
            } catch (e) {
              // Ignore parsing errors for incomplete chunks
            }
          }
        }
      }
    } catch (err) {
      console.error('Error sending message:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');

      // Remove the streaming message on error
      setMessages(prev => prev.filter(msg => msg.id !== assistantMessageId));
    } finally {
      setIsLoading(false);
    }
  };

  const clearMessages = () => {
    setMessages([]);
    setError(null);
  };

  const handleSelectTemplate = (template: PromptTemplate) => {
    // Add the template as a system message or user message
    const templateMessage: Message = {
      id: `template_${Date.now()}`,
      role: 'user',
      content: template.content,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, templateMessage]);
  };

  const handleLoadConversation = (conversation: Conversation) => {
    setMessages(conversation.messages);
    setError(null);
  };

  const handleNewConversation = () => {
    setMessages([]);
    setError(null);
  };

  const handleSettingsChange = (newSettings: ChatSettings) => {
    setCurrentSettings(newSettings);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">AI Prompt Engineer</h1>
            <p className="text-xs text-gray-600 hidden sm:block">Powered by OpenAI</p>
          </div>
        </div>

        {/* Desktop buttons */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => setIsHistoryOpen(true)}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-white/50 transition-all duration-200 shadow-sm"
          >
            <History className="w-4 h-4" />
            History
          </button>
          <button
            onClick={() => setIsTemplatesOpen(true)}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-white/50 transition-all duration-200 shadow-sm"
          >
            <BookOpen className="w-4 h-4" />
            Templates
          </button>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-white/50 transition-all duration-200 shadow-sm"
          >
            <Settings className="w-4 h-4" />
            Settings
          </button>
          <button
            onClick={clearMessages}
            className="text-sm text-red-600 hover:text-red-700 px-3 py-2 rounded-lg hover:bg-red-50 transition-all duration-200 shadow-sm"
          >
            Clear Chat
          </button>
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden">
          <button
            onClick={() => setIsHistoryOpen(true)}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-white/50 transition-all duration-200 shadow-sm"
          >
            <History className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg mb-2">Start a conversation</p>
              <p className="text-sm">Send a message to begin chatting with AI</p>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex gap-3 p-4 bg-gray-50">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <Loader2 className="w-4 h-4 text-white animate-spin" />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-500 mb-1">AI Assistant is typing...</div>
                </div>
              </div>
            )}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Error Message */}
      {error && (
        <div className="px-6 py-4 bg-gradient-to-r from-red-50 to-red-25 border-t border-red-200">
          <div className="flex items-start gap-3">
            <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-xs">!</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-red-800 mb-1">Error</p>
              <p className="text-sm text-red-700">{error}</p>
              <button
                onClick={() => setError(null)}
                className="mt-2 text-xs text-red-600 hover:text-red-800 underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Input */}
      <ChatInput
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        placeholder="Ask me anything..."
      />

      {/* Templates Modal */}
      <PromptTemplates
        isOpen={isTemplatesOpen}
        onClose={() => setIsTemplatesOpen(false)}
        onSelectTemplate={handleSelectTemplate}
      />

      {/* History Modal */}
      <ConversationHistory
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        currentMessages={messages}
        onLoadConversation={handleLoadConversation}
        onNewConversation={handleNewConversation}
      />

      {/* Settings Modal */}
      <AdvancedSettings
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={currentSettings}
        onSettingsChange={handleSettingsChange}
      />
    </div>
  );
};
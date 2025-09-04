'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Conversation, Message } from '@/types';
import { LocalStorage } from '@/utils/storage';
import { MessageSquare, Plus, Trash2, Edit, X, Save, Download, Upload } from 'lucide-react';

interface ConversationHistoryProps {
  currentMessages: Message[];
  onLoadConversation: (conversation: Conversation) => void;
  onNewConversation: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const ConversationHistory: React.FC<ConversationHistoryProps> = ({
  currentMessages,
  onLoadConversation,
  onNewConversation,
  isOpen,
  onClose,
}) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      loadConversations();
    }
  }, [isOpen]);

  // Auto-save current conversation
  useEffect(() => {
    if (currentMessages.length > 0) {
      saveCurrentConversation();
    }
  }, [currentMessages]);

  const loadConversations = () => {
    const loadedConversations = LocalStorage.getConversations();
    setConversations(loadedConversations);
  };

  const saveCurrentConversation = () => {
    if (currentMessages.length === 0) return;

    const title = generateConversationTitle(currentMessages);
    const conversation: Conversation = {
      id: 'current',
      title,
      messages: currentMessages,
      createdAt: new Date(),
      updatedAt: new Date(),
      settings: {
        model: 'gpt-5',
        temperature: 0.7,
        maxTokens: 1000,
        topP: 1,
        frequencyPenalty: 0,
        presencePenalty: 0,
      },
    };

    LocalStorage.saveConversation(conversation);
  };

  const generateConversationTitle = (messages: Message[]): string => {
    const firstUserMessage = messages.find(msg => msg.role === 'user');
    if (firstUserMessage) {
      return firstUserMessage.content.slice(0, 50) + (firstUserMessage.content.length > 50 ? '...' : '');
    }
    return 'New Conversation';
  };

  const handleLoadConversation = (conversation: Conversation) => {
    onLoadConversation(conversation);
    onClose();
  };

  const handleDeleteConversation = (conversationId: string) => {
    if (confirm('Are you sure you want to delete this conversation?')) {
      LocalStorage.deleteConversation(conversationId);
      loadConversations();
    }
  };

  const handleEditTitle = (conversation: Conversation) => {
    setEditingId(conversation.id);
    setEditingTitle(conversation.title);
  };

  const handleSaveTitle = (conversationId: string) => {
    const updatedConversations = conversations.map(conv =>
      conv.id === conversationId
        ? { ...conv, title: editingTitle, updatedAt: new Date() }
        : conv
    );
    setConversations(updatedConversations);

    // Update in localStorage
    const conversationToUpdate = updatedConversations.find(c => c.id === conversationId);
    if (conversationToUpdate) {
      LocalStorage.saveConversation(conversationToUpdate);
    }

    setEditingId(null);
    setEditingTitle('');
  };

  const handleNewConversation = () => {
    onNewConversation();
    onClose();
  };

  const handleExport = () => {
    setIsExporting(true);
    try {
      const exportData = LocalStorage.exportConversations();
      const blob = new Blob([exportData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `conversations-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export conversations');
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const text = await file.text();
      const success = LocalStorage.importConversations(text);

      if (success) {
        loadConversations();
        alert('Conversations imported successfully!');
      } else {
        alert('Failed to import conversations. Please check the file format.');
      }
    } catch (error) {
      console.error('Import failed:', error);
      alert('Failed to import conversations. Please check the file.');
    } finally {
      setIsImporting(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Conversation History</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b space-y-3">
          <button
            onClick={handleNewConversation}
            className="w-full flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Conversation
          </button>

          <div className="flex gap-2">
            <button
              onClick={handleExport}
              disabled={isExporting || conversations.length === 0}
              className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-3 py-2 rounded-md transition-colors text-sm"
            >
              <Download className="w-4 h-4" />
              {isExporting ? 'Exporting...' : 'Export'}
            </button>
            <button
              onClick={handleImport}
              disabled={isImporting}
              className="flex-1 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-3 py-2 rounded-md transition-colors text-sm"
            >
              <Upload className="w-4 h-4" />
              {isImporting ? 'Importing...' : 'Import'}
            </button>
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        <div className="overflow-y-auto max-h-96">
          {conversations.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No conversations yet</p>
              <p className="text-sm">Start a conversation to see it here</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {conversations.map((conversation) => (
                <div
                  key={conversation.id}
                  className="p-4 hover:bg-gray-50 cursor-pointer group"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className="flex-1 min-w-0"
                      onClick={() => handleLoadConversation(conversation)}
                    >
                      {editingId === conversation.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                handleSaveTitle(conversation.id);
                              } else if (e.key === 'Escape') {
                                setEditingId(null);
                                setEditingTitle('');
                              }
                            }}
                            className="flex-1 px-2 py-1 text-sm border rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            autoFocus
                          />
                          <button
                            onClick={() => handleSaveTitle(conversation.id)}
                            className="text-green-500 hover:text-green-700"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <h4 className="font-medium text-gray-900 truncate">
                            {conversation.title}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-500">
                              {conversation.messages.length} messages
                            </span>
                            <span className="text-xs text-gray-500">
                              {conversation.updatedAt.toLocaleDateString()}
                            </span>
                          </div>
                        </>
                      )}
                    </div>

                    {editingId !== conversation.id && (
                      <div className="flex gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditTitle(conversation);
                          }}
                          className="text-gray-400 hover:text-blue-500 p-1"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteConversation(conversation.id);
                          }}
                          className="text-gray-400 hover:text-red-500 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
import { Conversation, PromptTemplate } from '@/types';

const CONVERSATIONS_KEY = 'ai-prompt-engineer-conversations';
const TEMPLATES_KEY = 'ai-prompt-engineer-templates';
const SETTINGS_KEY = 'ai-prompt-engineer-settings';

export class LocalStorage {
  // Conversation management
  static getConversations(): Conversation[] {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(CONVERSATIONS_KEY);
      if (!stored) return [];
      const conversations = JSON.parse(stored);
      return conversations.map((conv: any) => ({
        ...conv,
        createdAt: new Date(conv.createdAt),
        updatedAt: new Date(conv.updatedAt),
        messages: conv.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        })),
      }));
    } catch (error) {
      console.error('Error loading conversations:', error);
      return [];
    }
  }

  static saveConversation(conversation: Conversation): void {
    if (typeof window === 'undefined') return;
    try {
      const conversations = this.getConversations();
      const existingIndex = conversations.findIndex(c => c.id === conversation.id);

      if (existingIndex >= 0) {
        conversations[existingIndex] = conversation;
      } else {
        conversations.unshift(conversation); // Add to beginning
      }

      // Keep only last 50 conversations
      const limitedConversations = conversations.slice(0, 50);
      localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(limitedConversations));
    } catch (error) {
      console.error('Error saving conversation:', error);
    }
  }

  static deleteConversation(conversationId: string): void {
    if (typeof window === 'undefined') return;
    try {
      const conversations = this.getConversations();
      const filtered = conversations.filter(c => c.id !== conversationId);
      localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error deleting conversation:', error);
    }
  }

  // Template management
  static getTemplates(): PromptTemplate[] {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(TEMPLATES_KEY);
      if (!stored) return [];
      const templates = JSON.parse(stored);
      return templates.map((template: any) => ({
        ...template,
        createdAt: new Date(template.createdAt),
        updatedAt: new Date(template.updatedAt),
      }));
    } catch (error) {
      console.error('Error loading templates:', error);
      return [];
    }
  }

  static saveTemplate(template: PromptTemplate): void {
    if (typeof window === 'undefined') return;
    try {
      const templates = this.getTemplates();
      const existingIndex = templates.findIndex(t => t.id === template.id);

      if (existingIndex >= 0) {
        templates[existingIndex] = template;
      } else {
        templates.push(template);
      }

      localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
    } catch (error) {
      console.error('Error saving template:', error);
    }
  }

  static deleteTemplate(templateId: string): void {
    if (typeof window === 'undefined') return;
    try {
      const templates = this.getTemplates();
      const filtered = templates.filter(t => t.id !== templateId);
      localStorage.setItem(TEMPLATES_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error deleting template:', error);
    }
  }

  // Settings management
  static getSettings(): Record<string, any> {
    if (typeof window === 'undefined') return {};
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Error loading settings:', error);
      return {};
    }
  }

  static saveSettings(settings: Record<string, any>): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }

  // Export/Import functionality
  static exportConversations(): string {
    const conversations = this.getConversations();
    return JSON.stringify(conversations, null, 2);
  }

  static importConversations(jsonData: string): boolean {
    try {
      const conversations = JSON.parse(jsonData);
      if (!Array.isArray(conversations)) return false;

      // Validate conversation structure
      for (const conv of conversations) {
        if (!conv.id || !conv.title || !Array.isArray(conv.messages)) {
          return false;
        }
      }

      localStorage.setItem(CONVERSATIONS_KEY, jsonData);
      return true;
    } catch (error) {
      console.error('Error importing conversations:', error);
      return false;
    }
  }

  static exportTemplates(): string {
    const templates = this.getTemplates();
    return JSON.stringify(templates, null, 2);
  }

  static importTemplates(jsonData: string): boolean {
    try {
      const templates = JSON.parse(jsonData);
      if (!Array.isArray(templates)) return false;

      // Validate template structure
      for (const template of templates) {
        if (!template.id || !template.name || !template.content) {
          return false;
        }
      }

      localStorage.setItem(TEMPLATES_KEY, jsonData);
      return true;
    } catch (error) {
      console.error('Error importing templates:', error);
      return false;
    }
  }
}
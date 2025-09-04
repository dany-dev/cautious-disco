'use client';

import React, { useState, useEffect } from 'react';
import { ChatSettings } from '@/types';
import { OpenAIService } from '@/lib/openai';
import { Settings, X, Save } from 'lucide-react';

interface AdvancedSettingsProps {
  settings: ChatSettings;
  onSettingsChange: (settings: ChatSettings) => void;
  isOpen: boolean;
  onClose: () => void;
}

interface ModelOption {
  id: string;
  name: string;
  description: string;
}

export const AdvancedSettings: React.FC<AdvancedSettingsProps> = ({
  settings,
  onSettingsChange,
  isOpen,
  onClose,
}) => {
  const [localSettings, setLocalSettings] = useState<ChatSettings>(settings);
  const [availableModels, setAvailableModels] = useState<ModelOption[]>([]);
  const [isLoadingModels, setIsLoadingModels] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLocalSettings(settings);
      loadAvailableModels();
    }
  }, [isOpen, settings]);

  const loadAvailableModels = async () => {
    setIsLoadingModels(true);
    try {
      const models = await OpenAIService.listAvailableModels();
      setAvailableModels(models);
    } catch (error) {
      console.error('Error loading models:', error);
      // Fallback to common models
      setAvailableModels([
        { id: 'gpt-5', name: 'GPT-5', description: 'Fastest with improved performance' },
        { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', description: 'Fast and cost-effective' },
        { id: 'gpt-4', name: 'GPT-4', description: 'Most capable model' },
        { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', description: 'Latest GPT-4 with improved performance' },
      ]);
    } finally {
      setIsLoadingModels(false);
    }
  };

  const handleSave = () => {
    onSettingsChange(localSettings);
    onClose();
  };

  const updateSetting = (key: keyof ChatSettings, value: any) => {
    setLocalSettings(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-500" />
            <h2 className="text-xl font-semibold text-gray-900">Advanced Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="space-y-6">
            {/* Model Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                AI Model
              </label>
              {isLoadingModels ? (
                <div className="flex items-center gap-2 text-gray-500">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                  Loading models...
                </div>
              ) : (
                <select
                  value={localSettings.model}
                  onChange={(e) => updateSetting('model', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {availableModels.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.name} - {model.description}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Temperature */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Temperature: {localSettings.temperature}
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={localSettings.temperature}
                onChange={(e) => updateSetting('temperature', parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Deterministic (0)</span>
                <span>Creative (2)</span>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                Controls randomness. Lower values make responses more focused and deterministic.
              </p>
            </div>

            {/* Max Tokens */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Tokens: {localSettings.maxTokens}
              </label>
              <input
                type="range"
                min="50"
                max="4000"
                step="50"
                value={localSettings.maxTokens}
                onChange={(e) => updateSetting('maxTokens', parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Short (50)</span>
                <span>Long (4000)</span>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                Maximum length of the response. Higher values allow longer responses.
              </p>
            </div>

            {/* Top P */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Top P: {localSettings.topP}
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={localSettings.topP}
                onChange={(e) => updateSetting('topP', parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Focused (0)</span>
                <span>Diverse (1)</span>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                Controls diversity via nucleus sampling. Lower values consider fewer options.
              </p>
            </div>

            {/* Frequency Penalty */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Frequency Penalty: {localSettings.frequencyPenalty}
              </label>
              <input
                type="range"
                min="-2"
                max="2"
                step="0.1"
                value={localSettings.frequencyPenalty}
                onChange={(e) => updateSetting('frequencyPenalty', parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Repetitive (-2)</span>
                <span>Varied (2)</span>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                Reduces repetition of frequent tokens. Positive values decrease repetition.
              </p>
            </div>

            {/* Presence Penalty */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Presence Penalty: {localSettings.presencePenalty}
              </label>
              <input
                type="range"
                min="-2"
                max="2"
                step="0.1"
                value={localSettings.presencePenalty}
                onChange={(e) => updateSetting('presencePenalty', parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Repetitive (-2)</span>
                <span>Varied (2)</span>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                Reduces repetition of any tokens that have appeared. Positive values encourage new topics.
              </p>
            </div>

            {/* Current Settings Summary */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-gray-900 mb-2">Current Settings Summary</h3>
              <div className="text-xs text-gray-600 space-y-1">
                <div>Model: {localSettings.model}</div>
                <div>Temperature: {localSettings.temperature}</div>
                <div>Max Tokens: {localSettings.maxTokens}</div>
                <div>Top P: {localSettings.topP}</div>
                <div>Frequency Penalty: {localSettings.frequencyPenalty}</div>
                <div>Presence Penalty: {localSettings.presencePenalty}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};
import OpenAI from 'openai';
import { ChatSettings, Message, ChatResponse } from '@/types';

const getApiKey = () => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === 'your_openai_api_key_here') {
    throw new Error('OpenAI API key is not configured. Please add your API key to the .env.local file.');
  }
  return apiKey;
};

let openai: OpenAI | null = null;

const getOpenAIClient = () => {
  if (!openai) {
    try {
      openai = new OpenAI({
        apiKey: getApiKey(),
        organization: process.env.OPENAI_ORG_ID,
      });
    } catch (error) {
      throw error;
    }
  }
  return openai;
};

export class OpenAIService {
  static async generateChatResponse(
    messages: Message[],
    settings: ChatSettings,
    stream: boolean = false
  ): Promise<ChatResponse | ReadableStream> {
    try {
      const openaiMessages = messages.map(msg => ({
        role: msg.role as 'user' | 'assistant' | 'system',
        content: msg.content,
      }));

      if (stream) {
        const stream = await getOpenAIClient().chat.completions.create({
          model: settings.model,
          messages: openaiMessages,
          temperature: settings.temperature,
          max_tokens: settings.maxTokens,
          top_p: settings.topP,
          frequency_penalty: settings.frequencyPenalty,
          presence_penalty: settings.presencePenalty,
          stream: true,
        });

        return this.createStreamingResponse(stream);
      } else {
        const completion = await getOpenAIClient().chat.completions.create({
          model: settings.model,
          messages: openaiMessages,
          temperature: settings.temperature,
          max_tokens: settings.maxTokens,
          top_p: settings.topP,
          frequency_penalty: settings.frequencyPenalty,
          presence_penalty: settings.presencePenalty,
        });

        const message: Message = {
          id: completion.id || `msg_${Date.now()}`,
          role: 'assistant',
          content: completion.choices[0]?.message?.content || '',
          timestamp: new Date(),
        };

        return {
          message,
          usage: completion.usage ? {
            promptTokens: completion.usage.prompt_tokens,
            completionTokens: completion.usage.completion_tokens,
            totalTokens: completion.usage.total_tokens,
          } : undefined,
        };
      }
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error(`Failed to generate response: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static createStreamingResponse(stream: AsyncIterable<OpenAI.Chat.Completions.ChatCompletionChunk>) {
    const encoder = new TextEncoder();

    return new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || '';
            if (content) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`));
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });
  }

  static async listAvailableModels() {
    try {
      const models = await getOpenAIClient().models.list();
      return models.data
        .filter(model => model.id.includes('gpt'))
        .map(model => ({
          id: model.id,
          name: model.id,
          description: `${model.id} - ${model.owned_by}`,
        }));
    } catch (error) {
      console.error('Error fetching models:', error);
      return [];
    }
  }
}

export default getOpenAIClient;
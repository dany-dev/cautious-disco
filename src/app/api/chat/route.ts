import { NextRequest, NextResponse } from 'next/server';
import { OpenAIService } from '@/lib/openai';
import { ChatRequest, Message } from '@/types';

export async function POST(request: NextRequest) {
  try {
    // Check for API key in headers (from client-side setup)
    const authHeader = request.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const clientApiKey = authHeader.substring(7);
      if (clientApiKey && clientApiKey !== 'your_openai_api_key_here') {
        // Temporarily set the API key for this request
        process.env.OPENAI_API_KEY = clientApiKey;
      }
    }

    // Validate request body
    let body: ChatRequest;
    try {
      body = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        {
          error: 'Invalid JSON in request body',
          message: 'Please ensure your request contains valid JSON'
        },
        { status: 400 }
      );
    }

    const { messages, settings, stream = true } = body;

    // Validate input
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        {
          error: 'Invalid messages',
          message: 'Messages array is required and cannot be empty'
        },
        { status: 400 }
      );
    }

    if (!settings) {
      return NextResponse.json(
        {
          error: 'Missing settings',
          message: 'Chat settings are required'
        },
        { status: 400 }
      );
    }

    // Validate settings
    if (!settings.model || typeof settings.model !== 'string') {
      return NextResponse.json(
        {
          error: 'Invalid model',
          message: 'A valid model must be specified'
        },
        { status: 400 }
      );
    }

    if (typeof settings.temperature !== 'number' || settings.temperature < 0 || settings.temperature > 2) {
      return NextResponse.json(
        {
          error: 'Invalid temperature',
          message: 'Temperature must be a number between 0 and 2'
        },
        { status: 400 }
      );
    }

    // Generate response
    const response = await OpenAIService.generateChatResponse(messages, settings, stream);

    if (stream) {
      return new NextResponse(response as ReadableStream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    } else {
      return NextResponse.json(response);
    }
  } catch (error) {
    console.error('Chat API error:', error);

    // Handle specific OpenAI errors
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          {
            error: 'Authentication failed',
            message: 'Please check your OpenAI API key configuration'
          },
          { status: 401 }
        );
      }

      if (error.message.includes('quota') || error.message.includes('billing')) {
        return NextResponse.json(
          {
            error: 'Quota exceeded',
            message: 'Your OpenAI API quota has been exceeded. Please check your billing.'
          },
          { status: 429 }
        );
      }

      if (error.message.includes('model')) {
        console.log("error", error)
        return NextResponse.json(
          {
            error: 'Model not available',
            message: 'The selected model is not available. Please choose a different model.'
          },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'An unexpected error occurred'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const models = await OpenAIService.listAvailableModels();
    return NextResponse.json({ models });
  } catch (error) {
    console.error('Models API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch available models' },
      { status: 500 }
    );
  }
}
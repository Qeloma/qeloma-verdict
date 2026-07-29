/**
 * QelomaVerdict - OpenAI-Compatible / Gemini Model Provider
 * Connects to Gemini API via @google/genai SDK with graceful fallbacks.
 */

import { GoogleGenAI } from '@google/genai';
import { IAIProvider, PromptOptions, ProviderResponse } from './ai-provider.interface';

export class OpenAICompatibleProvider implements IAIProvider {
  public name = 'gemini-2.5-flash';
  private client: GoogleGenAI | null = null;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      this.client = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
  }

  public isAvailable(): boolean {
    return !!process.env.GEMINI_API_KEY && !!this.client;
  }

  public async executePrompt<T = any>(options: PromptOptions): Promise<ProviderResponse<T>> {
    if (!this.client) {
      throw new Error('Gemini API key is not configured');
    }

    const startTime = Date.now();
    const promptText = options.systemPrompt
      ? `${options.systemPrompt}\n\nUser Prompt:\n${options.userPrompt}`
      : options.userPrompt;

    const modelsToTry = [this.name, 'gemini-2.0-flash', 'gemini-1.5-flash'];
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      try {
        const response = await this.client.models.generateContent({
          model: modelName,
          contents: promptText,
          config: {
            temperature: options.temperature ?? 0.1,
            responseMimeType: 'application/json',
          },
        });

        const executionTimeMs = Date.now() - startTime;
        const rawText = response.text || '{}';

        let parsedData: T;
        try {
          parsedData = JSON.parse(rawText) as T;
        } catch (err) {
          const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
          parsedData = JSON.parse(cleaned) as T;
        }

        return {
          data: parsedData,
          rawText,
          modelName,
          executionTimeMs,
        };
      } catch (err: any) {
        lastError = err;
        // If it's a 429 quota error, continue to try next candidate model
        if (err?.status === 429 || err?.message?.includes('429') || err?.message?.includes('quota')) {
          continue;
        }
        throw err;
      }
    }

    throw lastError || new Error('All model executions failed');
  }
}

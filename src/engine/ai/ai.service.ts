/**
 * QelomaVerdict - Guarded AI Service
 * Wraps AI execution with schema validation, retry logic, confidence gates, and fallback logic.
 */

import { IAIProvider, PromptOptions, ProviderResponse } from './ai-provider.interface';
import { OpenAICompatibleProvider } from './openai-compatible.provider';
import { RulesProvider } from './rules.provider';
import { ExecutionSource } from '../types';

export interface GuardedExecutionOptions extends PromptOptions {
  confidenceThreshold?: number; // Minimum confidence allowed before falling back
  schemaValidator?: (data: any) => boolean;
}

export interface GuardedResult<T> {
  data: T;
  source: ExecutionSource;
  confidence: number;
  modelMetadata: {
    provider: string;
    modelName: string;
    executionTimeMs: number;
  };
}

export class AIService {
  private primaryProvider: IAIProvider;
  private fallbackProvider: IAIProvider;

  constructor() {
    this.primaryProvider = new OpenAICompatibleProvider();
    this.fallbackProvider = new RulesProvider();
  }

  public async executeGuarded<T = any>(options: GuardedExecutionOptions): Promise<GuardedResult<T>> {
    const confidenceThreshold = options.confidenceThreshold ?? 0.6;

    // Try Primary AI Provider if available
    if (this.primaryProvider.isAvailable()) {
      try {
        let response = await this.primaryProvider.executePrompt<T>(options);

        // Validate schema or shape if validator provided
        let isValid = options.schemaValidator ? options.schemaValidator(response.data) : true;

        // If invalid, perform 1 retry
        if (!isValid) {
          console.warn('AI output schema validation failed. Retrying once...');
          response = await this.primaryProvider.executePrompt<T>({
            ...options,
            userPrompt: options.userPrompt + '\n\nIMPORTANT: Return strictly valid JSON adhering to the schema.',
          });
          isValid = options.schemaValidator ? options.schemaValidator(response.data) : true;
        }

        if (isValid) {
          // Check confidence if present in response data
          const extractedConfidence = (response.data as any)?.confidence ?? 0.95;
          if (extractedConfidence >= confidenceThreshold) {
            return {
              data: response.data,
              source: 'ai',
              confidence: extractedConfidence,
              modelMetadata: {
                provider: 'Gemini API',
                modelName: response.modelName,
                executionTimeMs: response.executionTimeMs,
              },
            };
          } else {
            console.warn(
              `AI response confidence (${extractedConfidence}) below threshold (${confidenceThreshold}). Falling back to rules.`
            );
          }
        }
      } catch (err: any) {
        if (err?.status === 429 || err?.message?.includes('429') || err?.message?.includes('quota')) {
          console.warn('Primary AI quota/rate limit reached. Seamlessly falling back to deterministic QelomaVerdict Rules Engine.');
        } else {
          console.warn('Primary AI execution unavailable, using Rules Engine fallback:', err?.message || err);
        }
      }
    }

    // Fallback to deterministic RulesProvider
    const fallbackResponse = await this.fallbackProvider.executePrompt<T>(options);
    const fallbackConfidence = (fallbackResponse.data as any)?.confidence ?? 0.9;

    return {
      data: fallbackResponse.data,
      source: 'rules-fallback',
      confidence: fallbackConfidence,
      modelMetadata: {
        provider: 'QelomaVerdict Rules Engine',
        modelName: fallbackResponse.modelName,
        executionTimeMs: fallbackResponse.executionTimeMs,
      },
    };
  }
}

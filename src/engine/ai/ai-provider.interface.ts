/**
 * QelomaVerdict - AI Model Provider Interface
 * Abstraction for LLM backends (Gemini 2.5/3.6 Flash, OpenAI, local models)
 */

export interface PromptOptions {
  systemPrompt?: string;
  userPrompt: string;
  responseSchema?: Record<string, any>;
  temperature?: number;
  maxTokens?: number;
}

export interface ProviderResponse<T = any> {
  data: T;
  rawText: string;
  modelName: string;
  executionTimeMs: number;
}

export interface IAIProvider {
  name: string;
  isAvailable(): boolean;
  executePrompt<T = any>(options: PromptOptions): Promise<ProviderResponse<T>>;
}

/**
 * QelomaVerdict - Capability Plugin Interface
 * Self-describing plugins defining prompt templates, schemas, confidence gates, and fallback paths.
 */

import { CapabilityId } from '../types';
import { AIService } from '../ai/ai.service';

export interface CapabilityContext {
  inputEnvelope: any;
  policy: any;
  evidence?: any[];
  criteriaResults?: any[];
  verdict?: any;
  oversight?: any;
}

export interface CapabilityResult<T = any> {
  id: CapabilityId;
  output: T;
  confidence: number;
  source: 'ai' | 'rules-fallback';
  modelMetadata: {
    provider: string;
    modelName: string;
    executionTimeMs: number;
  };
}

export interface ICapabilityPlugin<TInput = any, TOutput = any> {
  readonly id: CapabilityId;
  readonly name: string;
  readonly description: string;
  readonly inputSchema: Record<string, any>;
  readonly outputSchema: Record<string, any>;
  readonly confidenceGate: number;

  execute(ctx: CapabilityContext, aiService: AIService): Promise<CapabilityResult<TOutput>>;
}

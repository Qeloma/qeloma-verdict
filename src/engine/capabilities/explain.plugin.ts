/**
 * QelomaVerdict Capability: EXPLAIN
 * Generates transparent, plain-language explanations of decisions tailored for operators or data subjects.
 */

import { ICapabilityPlugin, CapabilityContext, CapabilityResult } from './capability.interface';
import { CapabilityId } from '../types';
import { AIService } from '../ai/ai.service';

export interface ExplanationOutput {
  summary: string;
  keyFactors: string[];
  suggestedActions: string[];
  generatedAt: string;
}

export class ExplainCapabilityPlugin implements ICapabilityPlugin {
  readonly id: CapabilityId = 'EXPLAIN';
  readonly name = 'Transparent Explanation Generator';
  readonly description = 'Generates accessible, plain-language decision explanations for data subjects & operators.';
  readonly inputSchema = { type: 'object', required: ['verdict', 'evidence', 'criteriaResults'] };
  readonly outputSchema = { type: 'object', required: ['summary', 'keyFactors', 'suggestedActions'] };
  readonly confidenceGate = 0.7;

  async execute(ctx: CapabilityContext, aiService: AIService): Promise<CapabilityResult<ExplanationOutput>> {
    const verdict = ctx.verdict;
    const criteriaResults = ctx.criteriaResults || [];
    const audience = ctx.policy?.explainConfig?.targetAudience || 'data-subject';

    const prompt = `
[CAPABILITY: EXPLAIN_DECISION]
Generate a clear, respectful, plain-language explanation of this automated decision for a ${audience}.
Avoid unnecessary internal technical jargon. Highlight key contributing factors and next steps.

VERDICT: ${JSON.stringify(verdict)}
CRITERIA EVALUATION: ${JSON.stringify(criteriaResults)}

Return JSON in format:
{
  "summary": "Clear 2-3 sentence overview of why this decision was reached.",
  "keyFactors": [
    "Factor 1: e.g. Credit ratio met required policy threshold",
    "Factor 2: e.g. Identity documentation verified"
  ],
  "suggestedActions": [
    "Action 1: e.g. You may request human review within 30 days if you believe information was inaccurate."
  ]
}
`;

    const result = await aiService.executeGuarded<Omit<ExplanationOutput, 'generatedAt'>>({
      userPrompt: prompt,
      confidenceThreshold: this.confidenceGate,
      schemaValidator: (data) => data && typeof data.summary === 'string' && Array.isArray(data.keyFactors),
    });

    const explanationOutput: ExplanationOutput = {
      ...result.data,
      generatedAt: new Date().toISOString(),
    };

    return {
      id: this.id,
      output: explanationOutput,
      confidence: result.confidence,
      source: result.source,
      modelMetadata: result.modelMetadata,
    };
  }
}

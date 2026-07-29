/**
 * QelomaVerdict Capability: DECIDE
 * Synthesizes criteria evaluation results and policy requirements into a final automated decision verdict.
 */

import { ICapabilityPlugin, CapabilityContext, CapabilityResult } from './capability.interface';
import { CapabilityId, OutcomeType } from '../types';
import { AIService } from '../ai/ai.service';

export interface VerdictOutput {
  outcome: OutcomeType;
  confidence: number;
  summary: string;
}

export class DecideCapabilityPlugin implements ICapabilityPlugin {
  readonly id: CapabilityId = 'DECIDE';
  readonly name = 'Automated Verdict Synthesis';
  readonly description = 'Synthesizes criterion evaluation results into an authoritative outcome verdict.';
  readonly inputSchema = { type: 'object', required: ['criteriaResults', 'policy'] };
  readonly outputSchema = { type: 'object', required: ['outcome', 'confidence', 'summary'] };
  readonly confidenceGate = 0.7;

  async execute(ctx: CapabilityContext, aiService: AIService): Promise<CapabilityResult<VerdictOutput>> {
    const criteriaResults = ctx.criteriaResults || [];
    const policy = ctx.policy;

    const prompt = `
[CAPABILITY: DECIDE_VERDICT]
Determine the overall outcome verdict based on evaluated criteria and policy mandatory requirements.

CRITERIA EVALUATION: ${JSON.stringify(criteriaResults)}
POLICY DEFAULT OUTCOME TYPE: ${policy.outcomeType}

Return JSON in format:
{
  "outcome": "APPROVED" | "REJECTED" | "NEEDS_REVIEW" | "CONDITIONAL",
  "confidence": 0.95,
  "summary": "Clear, objective 1-2 sentence justification for this decision verdict."
}
`;

    const result = await aiService.executeGuarded<VerdictOutput>({
      userPrompt: prompt,
      confidenceThreshold: this.confidenceGate,
      schemaValidator: (data) =>
        data && ['APPROVED', 'REJECTED', 'NEEDS_REVIEW', 'CONDITIONAL'].includes(data.outcome),
    });

    return {
      id: this.id,
      output: result.data,
      confidence: result.confidence,
      source: result.source,
      modelMetadata: result.modelMetadata,
    };
  }
}

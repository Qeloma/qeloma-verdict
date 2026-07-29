/**
 * QelomaVerdict Capability: CRITERIA
 * Evaluates policy criteria using extracted evidence items, computing scores and pass/fail reasoning.
 */

import { ICapabilityPlugin, CapabilityContext, CapabilityResult } from './capability.interface';
import { CapabilityId, CriterionResult } from '../types';
import { AIService } from '../ai/ai.service';

export class CriteriaCapabilityPlugin implements ICapabilityPlugin {
  readonly id: CapabilityId = 'CRITERIA';
  readonly name = 'Policy Criteria Evaluation';
  readonly description = 'Evaluates input evidence against versioned policy criteria expressions.';
  readonly inputSchema = { type: 'object', required: ['evidence', 'policy'] };
  readonly outputSchema = { type: 'array', items: { type: 'object' } };
  readonly confidenceGate = 0.7;

  async execute(ctx: CapabilityContext, aiService: AIService): Promise<CapabilityResult<CriterionResult[]>> {
    const evidence = ctx.evidence || [];
    const policy = ctx.policy;
    const payload = ctx.inputEnvelope.payload;

    const prompt = `
[CAPABILITY: CRITERIA_EVALUATION]
Evaluate each criterion in the policy against the payload and extracted evidence.

PAYLOAD: ${JSON.stringify(payload)}
EVIDENCE: ${JSON.stringify(evidence)}
CRITERIA: ${JSON.stringify(policy.criteria)}

Return JSON in format:
{
  "results": [
    {
      "criterionId": "crit-1",
      "name": "Criterion Name",
      "passed": true,
      "score": 0.95,
      "weight": 0.3,
      "reasoning": "Detailed justification of why passed or failed based on evidence",
      "evidenceRefIds": ["ev-1"]
    }
  ]
}
`;

    const result = await aiService.executeGuarded<{ results: CriterionResult[] }>({
      userPrompt: prompt,
      confidenceThreshold: this.confidenceGate,
      schemaValidator: (data) => Array.isArray(data?.results),
    });

    return {
      id: this.id,
      output: result.data.results || [],
      confidence: result.confidence,
      source: result.source,
      modelMetadata: result.modelMetadata,
    };
  }
}

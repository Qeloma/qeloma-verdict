/**
 * QelomaVerdict Capability: EVIDENCE
 * Extracts, normalizes, and scores evidence items from raw input payload against policy requirements.
 */

import { ICapabilityPlugin, CapabilityContext, CapabilityResult } from './capability.interface';
import { CapabilityId, EvidenceItem } from '../types';
import { AIService } from '../ai/ai.service';

export class EvidenceCapabilityPlugin implements ICapabilityPlugin {
  readonly id: CapabilityId = 'EVIDENCE';
  readonly name = 'Evidence Extraction & Normalization';
  readonly description = 'Extracts structured evidence items and confidence scores from input payload.';
  readonly inputSchema = { type: 'object', required: ['inputEnvelope', 'policy'] };
  readonly outputSchema = { type: 'array', items: { type: 'object' } };
  readonly confidenceGate = 0.65;

  async execute(ctx: CapabilityContext, aiService: AIService): Promise<CapabilityResult<EvidenceItem[]>> {
    const payload = ctx.inputEnvelope.payload;
    const policy = ctx.policy;

    const prompt = `
[CAPABILITY: EVIDENCE_EXTRACTION]
Extract all relevant facts and data points from the input payload required by the policy criteria.

PAYLOAD: ${JSON.stringify(payload)}
POLICY CRITERIA: ${JSON.stringify(policy.criteria)}

Return JSON with format:
{
  "evidence": [
    {
      "id": "ev-1",
      "field": "field_name",
      "value": "extracted_value",
      "extractedFrom": "payload.field_name",
      "confidence": 0.95,
      "relevanceScore": 0.9,
      "notes": "Explanation of relevance"
    }
  ]
}
`;

    const result = await aiService.executeGuarded<{ evidence: EvidenceItem[] }>({
      userPrompt: prompt,
      confidenceThreshold: this.confidenceGate,
      schemaValidator: (data) => Array.isArray(data?.evidence),
    });

    return {
      id: this.id,
      output: result.data.evidence || [],
      confidence: result.confidence,
      source: result.source,
      modelMetadata: result.modelMetadata,
    };
  }
}

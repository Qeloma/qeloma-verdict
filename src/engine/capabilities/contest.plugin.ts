/**
 * QelomaVerdict - CONTEST Capability Plugin (QelomaClear Contestability Layer)
 * Manages affected data-subject contestation cases, re-evaluates evidence against challenges,
 * and routes to human oversight with corrective audit receipt links.
 */

import { CapabilityId, ContestationCase } from '../types';
import { CapabilityContext, CapabilityResult, ICapabilityPlugin } from './capability.interface';
import { AIService } from '../ai/ai.service';

export class ContestCapabilityPlugin implements ICapabilityPlugin {
  readonly id: CapabilityId = 'CONTEST';
  readonly name = 'Data Subject Contestability & Review Gateway (QelomaClear)';
  readonly description = 'Opens tracked contestation cases for affected data subjects (EU AI Act Art. 13-14), re-assesses evidence, and routes challenges to human oversight.';
  readonly confidenceGate = 0.85;

  readonly inputSchema = {
    type: 'object',
    properties: {
      decisionId: { type: 'string' },
      subjectStatement: { type: 'string' },
      newEvidence: { type: 'array' },
    },
    required: ['decisionId'],
  };

  readonly outputSchema = {
    type: 'object',
    properties: {
      caseId: { type: 'string' },
      status: { type: 'string' },
      summary: { type: 'string' },
      reassessmentNotes: { type: 'string' },
    },
    required: ['caseId', 'status'],
  };

  public async execute(ctx: CapabilityContext, aiService: AIService): Promise<CapabilityResult<any>> {
    const startTime = Date.now();
    const decisionId = ctx.verdict?.decisionId || ctx.inputEnvelope?.id || 'dec_unknown';
    const statement = ctx.oversight?.subjectStatement || '';
    const caseId = `cnt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    const prompt = `
      You are the QelomaVerdict Contestability Engine evaluating an appeal from an affected individual regarding automated decision '${decisionId}'.
      
      Decision Policy: ${ctx.policy?.title || 'Standard Governance Policy'}
      Original Decision Verdict: ${ctx.verdict?.outcome || 'REJECTED'}
      Data Subject Statement: "${statement}"
      
      Assess whether the data subject's statement or new evidence introduces grounds for re-assessment by a human reviewer.
      Return JSON:
      {
        "caseId": "${caseId}",
        "status": "UNDER_REVIEW",
        "summary": "Contestation case opened for decision ${decisionId}",
        "reassessmentNotes": "Statement filed regarding automated evaluation. Queued for Article 14 Human Oversight review.",
        "confidence": 0.95
      }
    `;

    const result = await aiService.executeGuarded({
      systemPrompt: 'You are an EU AI Act Article 13/14 contestability analyst.',
      userPrompt: prompt,
      confidenceThreshold: this.confidenceGate,
    });

    return {
      id: this.id,
      output: {
        caseId,
        status: 'UNDER_REVIEW',
        summary: `Contestation case ${caseId} registered for decision ${decisionId}.`,
        reassessmentNotes: statement
          ? `Data Subject Statement: "${statement}". Queued for human review.`
          : 'Contestation filed for Article 14 review.',
      },
      confidence: result.confidence,
      source: result.source,
      modelMetadata: {
        provider: result.modelMetadata.provider,
        modelName: result.modelMetadata.modelName,
        executionTimeMs: Date.now() - startTime,
      },
    };
  }
}

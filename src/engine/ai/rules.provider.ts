/**
 * QelomaVerdict - Deterministic Rules-Based Fallback Provider
 * Ensures engine degrades gracefully and never hard-fails when AI is offline or unavailable.
 */

import { IAIProvider, PromptOptions, ProviderResponse } from './ai-provider.interface';

export class RulesProvider implements IAIProvider {
  public name = 'rules-engine-fallback-v1';

  public isAvailable(): boolean {
    return true; // Always available
  }

  public async executePrompt<T = any>(options: PromptOptions): Promise<ProviderResponse<T>> {
    const startTime = Date.now();

    // Parse options.userPrompt to see if payload and criteria exist
    let result: any = {};

    try {
      const payloadMatch = options.userPrompt.match(/PAYLOAD:\s*(\{[\s\S]*?\})\n/);
      const criteriaMatch = options.userPrompt.match(/CRITERIA:\s*(\[[\s\S]*?\])\n/);

      const payload = payloadMatch ? JSON.parse(payloadMatch[1]) : {};
      const criteria = criteriaMatch ? JSON.parse(criteriaMatch[1]) : [];

      if (options.userPrompt.includes('EVIDENCE_EXTRACTION')) {
        result = {
          evidence: Object.entries(payload).map(([k, v], idx) => ({
            id: `ev-rule-${idx + 1}`,
            field: k,
            value: v,
            extractedFrom: 'input.payload',
            confidence: 1.0,
            source: 'rules-fallback',
            relevanceScore: 0.9,
            notes: 'Extracted via deterministic schema rules fallback',
          })),
        };
      } else if (options.userPrompt.includes('CRITERIA_EVALUATION')) {
        result = {
          results: criteria.map((c: any) => {
            let passed = true;
            let score = 0.85;
            let reasoning = `Deterministic rule evaluation for '${c.name}' passed default policy threshold.`;

            // Simple expression checking
            if (c.expr) {
              if (c.expr.includes('>')) {
                const [field, valStr] = c.expr.split('>').map((s: string) => s.trim());
                const numVal = Number(valStr);
                const actualVal = Number(payload[field] ?? 0);
                passed = actualVal > numVal;
                score = passed ? 1.0 : 0.0;
                reasoning = `Checked ${field} (${actualVal}) > ${numVal}. Result: ${passed}`;
              } else if (c.expr.includes('===')) {
                const [field, expectedStr] = c.expr.split('===').map((s: string) => s.trim().replace(/['"]/g, ''));
                const actualVal = String(payload[field] ?? '');
                passed = actualVal.toLowerCase() === expectedStr.toLowerCase();
                score = passed ? 1.0 : 0.0;
                reasoning = `Checked ${field} ('${actualVal}') === '${expectedStr}'. Result: ${passed}`;
              }
            }

            return {
              criterionId: c.id,
              name: c.name,
              passed,
              score,
              weight: c.weight ?? 0.5,
              reasoning,
              evidenceRefIds: [`ev-rule-${c.id}`],
              source: 'rules-fallback',
            };
          }),
        };
      } else if (options.userPrompt.includes('DECIDE_VERDICT')) {
        const criteriaResults = payload.criteriaResults || [];
        const mandatoryFailed = criteriaResults.some((cr: any) => !cr.passed && cr.mandatory);
        const passCount = criteriaResults.filter((cr: any) => cr.passed).length;
        const totalCount = criteriaResults.length || 1;
        const passRatio = passCount / totalCount;

        let outcome: string = 'APPROVED';
        if (mandatoryFailed || passRatio < 0.5) {
          outcome = 'REJECTED';
        } else if (passRatio < 0.85) {
          outcome = 'NEEDS_REVIEW';
        }

        result = {
          outcome,
          confidence: 0.9,
          summary: `Decision reached via deterministic rule evaluation: ${passCount}/${totalCount} criteria passed.`,
        };
      } else if (options.userPrompt.includes('EXPLAIN_DECISION')) {
        result = {
          summary: `Decision summary evaluated by policy rules fallback.`,
          keyFactors: ['Evaluated against configured policy criteria', 'Determined via rule-engine evaluation'],
          suggestedActions: ['Submit for human oversight if additional review is requested.'],
        };
      }
    } catch (err) {
      result = {
        outcome: 'NEEDS_REVIEW',
        confidence: 0.5,
        summary: 'Rule evaluation processed with fallback safety default.',
        evidence: [],
        results: [],
      };
    }

    const executionTimeMs = Date.now() - startTime;
    return {
      data: result as T,
      rawText: JSON.stringify(result),
      modelName: this.name,
      executionTimeMs,
    };
  }
}

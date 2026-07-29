/**
 * QelomaVerdict - EU AI Act Compliance Export Service
 * Compiles Article 12 (Log Record-keeping), Article 13 (Transparency), and Article 14 (Human Oversight) packs.
 */

import { DecisionRecord, VerificationReport } from '../types';
import { LedgerService } from '../ledger/ledger.service';

export interface EuAiActCompliancePack {
  complianceStandard: 'EU AI Act (2024/1689)';
  generatedAt: string;
  articleMapping: {
    article12_RecordKeeping: {
      decisionId: string;
      inputSha256: string;
      policyId: string;
      policyVersion: string;
      policySha256: string;
      modelProvider: string;
      modelName: string;
      timestamp: string;
    };
    article13_Transparency: {
      verdictOutcome: string;
      confidence: number;
      summary: string;
      evaluatedCriteriaCount: number;
      extractedEvidenceCount: number;
      explanation?: DecisionRecord['explanation'];
    };
    article14_HumanOversight: DecisionRecord['oversight'];
    integrityVerification: VerificationReport;
  };
  reasoningReceipt: DecisionRecord['receipt'];
  fullRecord: DecisionRecord;
}

export class ExportService {
  constructor(private ledgerService: LedgerService) {}

  public buildCompliancePack(record: DecisionRecord): EuAiActCompliancePack {
    const verificationReport = this.ledgerService.verifyReceipt(record.receipt);

    return {
      complianceStandard: 'EU AI Act (2024/1689)',
      generatedAt: new Date().toISOString(),
      articleMapping: {
        article12_RecordKeeping: {
          decisionId: record.id,
          inputSha256: record.inputEnvelope.sha256,
          policyId: record.policy.id,
          policyVersion: record.policy.version,
          policySha256: record.policy.sha256,
          modelProvider: record.receipt.modelMetadata.provider,
          modelName: record.receipt.modelMetadata.modelName,
          timestamp: record.createdAt,
        },
        article13_Transparency: {
          verdictOutcome: record.verdict.outcome,
          confidence: record.verdict.confidence,
          summary: record.verdict.summary,
          evaluatedCriteriaCount: record.criteria.length,
          extractedEvidenceCount: record.evidence.length,
          explanation: record.explanation,
        },
        article14_HumanOversight: record.oversight,
        integrityVerification: verificationReport,
      },
      reasoningReceipt: record.receipt,
      fullRecord: record,
    };
  }
}

/**
 * QelomaVerdict - Frontend Shared Types
 */

export type OutcomeType = 'APPROVED' | 'REJECTED' | 'NEEDS_REVIEW' | 'CONDITIONAL';

export type SurfaceType = 'record' | 'oversight' | 'explanation' | 'verifier' | 'policies' | 'hub' | 'ambassador';

export interface EvidenceItem {
  id: string;
  field: string;
  value: any;
  extractedFrom: string;
  confidence: number;
  source: 'ai' | 'rules-fallback';
  relevanceScore: number;
  notes?: string;
}

export interface CriterionResult {
  criterionId: string;
  name: string;
  passed: boolean;
  score: number;
  weight: number;
  reasoning: string;
  evidenceRefIds: string[];
  source: 'ai' | 'rules-fallback';
}

export interface OversightState {
  required: boolean;
  mode: 'inline' | 'async' | 'none';
  status: 'PENDING' | 'APPROVED' | 'OVERRIDDEN' | 'BYPASSED' | 'NONE';
  reviewerId?: string;
  reviewerRole?: string;
  decisionOverride?: OutcomeType;
  reason?: string;
  timestamp?: string;
}

export interface ReceiptIntegrity {
  schemaVersion: string;
  prevHash: string;
  hash: string;
  signature: string;
  keyId: string;
}

export interface ReasoningReceipt {
  id: string;
  decisionId: string;
  tenantId: string;
  inputSha256: string;
  policy: {
    id: string;
    version: string;
    sha256: string;
    title: string;
  };
  verdict: {
    outcome: OutcomeType;
    confidence: number;
    summary: string;
  };
  evidence: EvidenceItem[];
  criteria: CriterionResult[];
  oversight: OversightState;
  modelMetadata: {
    provider: string;
    modelName: string;
    temperature: number;
    executionTimeMs: number;
  };
  source: 'ai' | 'rules-fallback';
  parentReceiptId?: string;
  isCorrection?: boolean;
  createdAt: string;
  integrity: ReceiptIntegrity;
}

export interface DecisionRecord {
  id: string;
  tenantId: string;
  inputEnvelope: {
    id: string;
    tenantId: string;
    sourceSystem: string;
    payload: Record<string, any>;
    sha256: string;
    receivedAt: string;
  };
  policy: {
    id: string;
    version: string;
    title: string;
    domain: string;
    sha256: string;
    criteria: Array<{
      id: string;
      name: string;
      description: string;
      expr: string;
      weight: number;
      mandatory: boolean;
    }>;
    outcomeType: OutcomeType;
    oversight: {
      mode: 'inline' | 'async' | 'none';
      triggerConfidenceBelow?: number;
      triggerOnOutcomes?: OutcomeType[];
    };
  };
  verdict: {
    outcome: OutcomeType;
    confidence: number;
    summary: string;
  };
  evidence: EvidenceItem[];
  criteria: CriterionResult[];
  oversight: OversightState;
  receipt: ReasoningReceipt;
  explanation?: {
    summary: string;
    keyFactors: string[];
    suggestedActions: string[];
    generatedAt: string;
  };
  status: 'PROCESSING' | 'PENDING_OVERSIGHT' | 'COMPLETED' | 'FAILED';
  createdAt: string;
  updatedAt: string;
}

export interface VerificationReport {
  receiptId: string;
  tenantId: string;
  verifiedAt: string;
  overallValid: boolean;
  hashValid: boolean;
  chainValid: boolean;
  signatureValid: boolean;
  computedHash: string;
  storedHash: string;
  prevHash: string;
  expectedPrevHash: string;
  keyId: string;
  breakPoint?: string;
  errors: string[];
}

export interface ContestationCase {
  caseId: string;
  decisionId: string;
  tenantId: string;
  subjectStatement?: string;
  newEvidence?: Array<{ field: string; value: any; notes?: string }>;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'UPHELD' | 'OVERTURNED';
  resolution?: {
    reviewerId: string;
    action: 'UPHELD' | 'OVERTURNED';
    reason: string;
    resolvedAt: string;
    correctiveReceiptId?: string;
  };
  createdAt: string;
  updatedAt: string;
}

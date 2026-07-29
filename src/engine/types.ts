/**
 * QelomaVerdict - Core Data Types & Schemas
 * Compliant with EU AI Act Articles 12 (Record-keeping), 13 (Transparency), 14 (Human Oversight)
 */

export type OutcomeType = 'APPROVED' | 'REJECTED' | 'NEEDS_REVIEW' | 'CONDITIONAL';

export type CapabilityId = 'EVIDENCE' | 'CRITERIA' | 'DECIDE' | 'ATTEST' | 'EXPLAIN' | 'CONTEST';

export type OversightMode = 'inline' | 'async' | 'none';

export type ExecutionSource = 'ai' | 'rules-fallback';

/**
 * Input Envelope wrapping incoming domain data
 */
export interface InputEnvelope {
  id: string;
  tenantId: string;
  sourceSystem: string;
  payload: Record<string, any>;
  sha256: string;
  receivedAt: string;
}

/**
 * Individual Criterion in a Decision Policy
 */
export interface PolicyCriterion {
  id: string;
  name: string;
  description: string;
  expr: string; // Evaluation rule or expression
  requires?: string[]; // Field dependencies
  weight: number; // Importance weight 0..1
  mandatory: boolean; // Must be met for approval
}

/**
 * Versioned Decision Policy (Data, not code)
 */
export interface DecisionPolicy {
  id: string;
  version: string;
  title: string;
  domain: string;
  sha256: string; // Hash of policy content
  criteria: PolicyCriterion[];
  outcomeType: OutcomeType;
  oversight: {
    mode: OversightMode;
    triggerConfidenceBelow?: number; // Trigger human review if confidence < threshold
    triggerOnOutcomes?: OutcomeType[];
  };
  explainConfig?: {
    locale: string;
    targetAudience: 'operator' | 'data-subject' | 'auditor';
  };
  receiptConfig: {
    retentionDays: number;
    requireSignatures: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

/**
 * Evidence item extracted during EVIDENCE capability
 */
export interface EvidenceItem {
  id: string;
  field: string;
  value: any;
  extractedFrom: string;
  confidence: number;
  source: ExecutionSource;
  relevanceScore: number;
  notes?: string;
}

/**
 * Evaluated Criterion Result during CRITERIA capability
 */
export interface CriterionResult {
  criterionId: string;
  name: string;
  passed: boolean;
  score: number; // 0 to 1
  weight: number;
  reasoning: string;
  evidenceRefIds: string[];
  source: ExecutionSource;
}

/**
 * Oversight state recorded in decision record & receipt (EU AI Act Art 14)
 */
export interface OversightState {
  required: boolean;
  mode: OversightMode;
  status: 'PENDING' | 'APPROVED' | 'OVERRIDDEN' | 'BYPASSED' | 'NONE';
  reviewerId?: string;
  reviewerRole?: string;
  decisionOverride?: OutcomeType;
  reason?: string;
  timestamp?: string;
}

/**
 * Cryptographic Integrity Block for Tamper-Evidence
 */
export interface ReceiptIntegrity {
  schemaVersion: string;
  prevHash: string; // Hash-chain link to previous tenant receipt
  hash: string; // SHA-256 of canonical receipt content
  signature: string; // Ed25519 digital signature
  keyId: string; // Key ID / Public key ref used for signing
}

/**
 * Complete Reasoning Receipt - Core artifact for EU AI Act compliance
 */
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
  source: ExecutionSource;
  parentReceiptId?: string; // Linked receipt ID if this is a corrective override
  isCorrection?: boolean;
  createdAt: string;
  integrity: ReceiptIntegrity;
}

/**
 * Full Decision Record returned by engine API
 */
export interface DecisionRecord {
  id: string;
  tenantId: string;
  inputEnvelope: InputEnvelope;
  policy: DecisionPolicy;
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

/**
 * Verification result returned by /v1/receipts/{id}/verify
 */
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

/**
 * Contestation Case for QelomaClear Contestability Surface
 */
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

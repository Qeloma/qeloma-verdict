/**
 * QelomaVerdict - Decision Orchestrator
 * Pipeline: Ingestion -> EVIDENCE -> CRITERIA -> DECIDE -> Oversight Gate -> ATTEST (Sealed Receipt)
 */

import { DecisionRecord, InputEnvelope, OutcomeType, OversightState, ReasoningReceipt, ContestationCase } from '../types';
import { CapabilityRegistry } from '../capabilities/capability.registry';
import { PolicyService } from '../policies/policy.service';
import { AIService } from '../ai/ai.service';
import { LedgerService } from '../ledger/ledger.service';
import { sha256 } from '../crypto/crypto.utils';

export interface CreateDecisionInput {
  tenantId?: string;
  sourceSystem?: string;
  policyId: string;
  payload: Record<string, any>;
}

export class DecisionOrchestrator {
  private decisionStore = new Map<string, DecisionRecord>();
  private oversightQueue: DecisionRecord[] = [];
  private contestationStore = new Map<string, ContestationCase>();

  constructor(
    private capabilityRegistry: CapabilityRegistry,
    private policyService: PolicyService,
    private aiService: AIService,
    private ledgerService: LedgerService
  ) {}

  /**
   * Execute full decision pipeline
   */
  public async createDecision(input: CreateDecisionInput): Promise<DecisionRecord> {
    const tenantId = input.tenantId || 'tenant_default';
    const sourceSystem = input.sourceSystem || 'api-gateway';

    // 1. Resolve policy
    const policy = this.policyService.getPolicy(input.policyId);
    if (!policy) {
      throw new Error(`Policy '${input.policyId}' not found.`);
    }

    // 2. Ingest Input Envelope
    const receivedAt = new Date().toISOString();
    const inputSha256 = sha256(input.payload);
    const inputEnvelope: InputEnvelope = {
      id: `inp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      tenantId,
      sourceSystem,
      payload: input.payload,
      sha256: inputSha256,
      receivedAt,
    };

    const decisionId = `dec_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const ctx = { inputEnvelope, policy };

    // 3. Capability: EVIDENCE
    const evidencePlugin = this.capabilityRegistry.get('EVIDENCE');
    const evidenceRes = await evidencePlugin.execute(ctx, this.aiService);
    const evidence = evidenceRes.output;

    // 4. Capability: CRITERIA
    const criteriaPlugin = this.capabilityRegistry.get('CRITERIA');
    const criteriaRes = await criteriaPlugin.execute({ ...ctx, evidence }, this.aiService);
    const criteriaResults = criteriaRes.output;

    // 5. Capability: DECIDE
    const decidePlugin = this.capabilityRegistry.get('DECIDE');
    const decideRes = await decidePlugin.execute(
      { ...ctx, evidence, criteriaResults },
      this.aiService
    );
    const verdictData = decideRes.output;

    // 6. Check Oversight Gate Requirements (EU AI Act Art 14)
    const oversightConfig = policy.oversight;
    let oversightRequired = false;

    if (oversightConfig.mode === 'inline' || oversightConfig.mode === 'async') {
      if (
        oversightConfig.triggerConfidenceBelow &&
        verdictData.confidence < oversightConfig.triggerConfidenceBelow
      ) {
        oversightRequired = true;
      }
      if (
        oversightConfig.triggerOnOutcomes &&
        oversightConfig.triggerOnOutcomes.includes(verdictData.outcome)
      ) {
        oversightRequired = true;
      }
    }

    let initialOversightStatus: OversightState['status'] = 'NONE';
    if (oversightRequired) {
      initialOversightStatus = 'PENDING';
    }

    const oversightState: OversightState = {
      required: oversightRequired,
      mode: oversightConfig.mode,
      status: initialOversightStatus,
    };

    // 7. Capability: ATTEST (Creates hash-chained Ed25519 sealed receipt)
    const attestPlugin = this.capabilityRegistry.get('ATTEST');
    const attestRes = await attestPlugin.execute(
      {
        inputEnvelope,
        policy,
        verdict: { ...verdictData, decisionId, source: decideRes.source, modelMetadata: decideRes.modelMetadata },
        evidence,
        criteriaResults,
        oversight: oversightState,
      },
      this.aiService
    );

    const sealedReceipt: ReasoningReceipt = attestRes.output;

    // 8. Assemble Decision Record
    const decisionRecord: DecisionRecord = {
      id: decisionId,
      tenantId,
      inputEnvelope,
      policy,
      verdict: {
        outcome: verdictData.outcome,
        confidence: verdictData.confidence,
        summary: verdictData.summary,
      },
      evidence,
      criteria: criteriaResults,
      oversight: oversightState,
      receipt: sealedReceipt,
      status: oversightRequired ? 'PENDING_OVERSIGHT' : 'COMPLETED',
      createdAt: receivedAt,
      updatedAt: receivedAt,
    };

    this.decisionStore.set(decisionId, decisionRecord);

    if (oversightRequired) {
      this.oversightQueue.push(decisionRecord);
    }

    return decisionRecord;
  }

  /**
   * Submit Human Oversight Approval or Override
   * If override, appends a linked corrective receipt (EU AI Act Art 14 Audit Trail)
   */
  public async submitOversight(
    decisionId: string,
    action: 'APPROVE' | 'OVERRIDE',
    reviewerId: string,
    reviewerRole: string,
    newOutcome?: OutcomeType,
    reason?: string
  ): Promise<DecisionRecord> {
    const record = this.decisionStore.get(decisionId);
    if (!record) {
      throw new Error(`Decision '${decisionId}' not found.`);
    }

    const now = new Date().toISOString();
    const isOverride = action === 'OVERRIDE';

    if (isOverride && (!newOutcome || !reason)) {
      throw new Error('Mandatory reason and new outcome are required for an oversight override.');
    }

    // Update oversight state
    const updatedOversight: OversightState = {
      required: record.oversight.required,
      mode: record.oversight.mode,
      status: isOverride ? 'OVERRIDDEN' : 'APPROVED',
      reviewerId,
      reviewerRole,
      decisionOverride: isOverride ? newOutcome : undefined,
      reason: reason || (isOverride ? 'Human reviewer overridden decision.' : 'Approved by human reviewer.'),
      timestamp: now,
    };

    record.oversight = updatedOversight;
    record.status = 'COMPLETED';
    record.updatedAt = now;

    if (isOverride && newOutcome) {
      record.verdict.outcome = newOutcome;
      record.verdict.summary += ` [OVERRIDDEN by ${reviewerId}: ${reason}]`;
    }

    // Generate corrective linked receipt if overridden or approved
    const attestPlugin = this.capabilityRegistry.get('ATTEST');
    const attestRes = await attestPlugin.execute(
      {
        inputEnvelope: record.inputEnvelope,
        policy: record.policy,
        verdict: {
          decisionId: record.id,
          outcome: record.verdict.outcome,
          confidence: 1.0, // Human confirmed
          summary: record.verdict.summary,
        },
        evidence: record.evidence,
        criteriaResults: record.criteria,
        oversight: updatedOversight,
      },
      this.aiService
    );

    const correctiveReceipt: ReasoningReceipt = {
      ...attestRes.output,
      parentReceiptId: record.receipt.id,
      isCorrection: isOverride,
    };

    record.receipt = correctiveReceipt;

    // Remove from pending queue
    this.oversightQueue = this.oversightQueue.filter((q) => q.id !== decisionId);

    return record;
  }

  /**
   * Run EXPLAIN capability on demand
   */
  public async explainDecision(decisionId: string): Promise<DecisionRecord['explanation']> {
    const record = this.decisionStore.get(decisionId);
    if (!record) {
      throw new Error(`Decision '${decisionId}' not found.`);
    }

    const explainPlugin = this.capabilityRegistry.get('EXPLAIN');
    const explainRes = await explainPlugin.execute(
      {
        inputEnvelope: record.inputEnvelope,
        policy: record.policy,
        verdict: record.verdict,
        evidence: record.evidence,
        criteriaResults: record.criteria,
      },
      this.aiService
    );

    record.explanation = explainRes.output;
    record.updatedAt = new Date().toISOString();

    return record.explanation;
  }

  public getDecision(decisionId: string): DecisionRecord | undefined {
    return this.decisionStore.get(decisionId);
  }

  public getOversightQueue(): DecisionRecord[] {
    return this.oversightQueue;
  }

  public listDecisions(): DecisionRecord[] {
    return Array.from(this.decisionStore.values());
  }

  /**
   * Open a contestation case for an affected data subject (QelomaClear)
   */
  public async openContestation(
    decisionId: string,
    subjectStatement?: string,
    newEvidence?: Array<{ field: string; value: any; notes?: string }>
  ): Promise<ContestationCase> {
    const record = this.decisionStore.get(decisionId);
    if (!record) {
      throw new Error(`Decision '${decisionId}' not found.`);
    }

    const contestPlugin = this.capabilityRegistry.get('CONTEST');
    const contestRes = await contestPlugin.execute(
      {
        inputEnvelope: record.inputEnvelope,
        policy: record.policy,
        verdict: record.verdict,
        oversight: { subjectStatement },
      },
      this.aiService
    );

    const caseId = contestRes.output.caseId || `cnt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const contestCase: ContestationCase = {
      caseId,
      decisionId,
      tenantId: record.tenantId,
      subjectStatement,
      newEvidence,
      status: 'UNDER_REVIEW',
      createdAt: now,
      updatedAt: now,
    };

    this.contestationStore.set(caseId, contestCase);

    // Flag decision record for Article 14 oversight if not already flagged
    if (record.oversight.status !== 'APPROVED' && record.oversight.status !== 'OVERRIDDEN') {
      record.oversight.required = true;
      record.oversight.status = 'PENDING';
      record.oversight.reason = `Contestation case ${caseId} filed by data subject. Statement: "${subjectStatement || 'No statement provided'}"`;
      record.status = 'PENDING_OVERSIGHT';
      
      if (!this.oversightQueue.some((q) => q.id === record.id)) {
        this.oversightQueue.push(record);
      }
    }

    return contestCase;
  }

  public getContestation(caseId: string): ContestationCase | undefined {
    return this.contestationStore.get(caseId);
  }

  public listContestations(): ContestationCase[] {
    return Array.from(this.contestationStore.values());
  }

  /**
   * Resolve a contestation case
   */
  public async resolveContestation(
    caseId: string,
    reviewerId: string,
    action: 'UPHELD' | 'OVERTURNED',
    reason: string
  ): Promise<ContestationCase> {
    const caseObj = this.contestationStore.get(caseId);
    if (!caseObj) {
      throw new Error(`Contestation case '${caseId}' not found.`);
    }

    const record = this.decisionStore.get(caseObj.decisionId);
    if (!record) {
      throw new Error(`Associated decision record '${caseObj.decisionId}' not found.`);
    }

    const now = new Date().toISOString();
    let correctiveReceiptId: string | undefined = undefined;

    if (action === 'OVERTURNED') {
      // Execute oversight override and generate corrective receipt
      const updatedRecord = await this.submitOversight(
        caseObj.decisionId,
        'OVERRIDE',
        reviewerId,
        'Appeals Compliance Lead',
        'APPROVED', // Replace rejection/review with approval
        `Contestation Overturned: ${reason}`
      );
      correctiveReceiptId = updatedRecord.receipt.id;
      caseObj.status = 'OVERTURNED';
    } else {
      caseObj.status = 'UPHELD';
      // Mark oversight approved as upheld
      if (record.oversight.status === 'PENDING') {
        await this.submitOversight(
          caseObj.decisionId,
          'APPROVE',
          reviewerId,
          'Appeals Compliance Lead',
          undefined,
          `Contestation Upheld: ${reason}`
        );
      }
    }

    caseObj.resolution = {
      reviewerId,
      action,
      reason,
      resolvedAt: now,
      correctiveReceiptId,
    };
    caseObj.updatedAt = now;

    return caseObj;
  }
}

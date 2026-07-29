/**
 * QelomaVerdict Capability: ATTEST
 * Creates the immutable Reasoning Receipt, canonicalizes data, links hash chain, and signs with Ed25519.
 * Strictly deterministic — zero AI dependency.
 */

import { ICapabilityPlugin, CapabilityContext, CapabilityResult } from './capability.interface';
import { CapabilityId, ReasoningReceipt } from '../types';
import { AIService } from '../ai/ai.service';
import {
  extractReceiptSignableContent,
  sha256,
  signEd25519,
} from '../crypto/crypto.utils';
import { LedgerService } from '../ledger/ledger.service';

export class AttestCapabilityPlugin implements ICapabilityPlugin {
  readonly id: CapabilityId = 'ATTEST';
  readonly name = 'Reasoning Receipt Attestation & Sealing';
  readonly description = 'Canonicalizes decision data, hash-chains to tenant ledger, and signs with Ed25519.';
  readonly inputSchema = { type: 'object', required: ['inputEnvelope', 'policy', 'verdict', 'evidence', 'criteriaResults'] };
  readonly outputSchema = { type: 'object', required: ['integrity'] };
  readonly confidenceGate = 1.0;

  constructor(private ledgerService: LedgerService) {}

  async execute(ctx: CapabilityContext, _aiService: AIService): Promise<CapabilityResult<ReasoningReceipt>> {
    const startTime = Date.now();
    const tenantId = ctx.inputEnvelope.tenantId;

    // Get tenant's current hash-chain state and signing key
    const prevHash = this.ledgerService.getLatestTenantHash(tenantId);
    const keyPair = this.ledgerService.getTenantKeyPair(tenantId);

    const receiptId = `rcpt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const createdAt = new Date().toISOString();

    const partialReceipt = {
      id: receiptId,
      decisionId: ctx.verdict.decisionId || `dec_${receiptId}`,
      tenantId,
      inputSha256: ctx.inputEnvelope.sha256,
      policy: {
        id: ctx.policy.id,
        version: ctx.policy.version,
        sha256: ctx.policy.sha256,
        title: ctx.policy.title,
      },
      verdict: {
        outcome: ctx.verdict.outcome,
        confidence: ctx.verdict.confidence,
        summary: ctx.verdict.summary,
      },
      evidence: ctx.evidence || [],
      criteria: ctx.criteriaResults || [],
      oversight: ctx.oversight || { required: false, mode: 'none', status: 'NONE' },
      modelMetadata: ctx.verdict.modelMetadata || {
        provider: 'QelomaVerdict Engine',
        modelName: 'attest-sealer-v1',
        temperature: 0,
        executionTimeMs: 0,
      },
      source: ctx.verdict.source || 'rules-fallback',
      createdAt,
    };

    // Extract signable content with prevHash included
    const signableContent = extractReceiptSignableContent({
      ...partialReceipt,
      integrity: { prevHash },
    });

    // Compute hash and Ed25519 signature
    const receiptHash = sha256(signableContent);
    const signature = signEd25519(signableContent, keyPair.privateKeyPem);

    const completeReceipt: ReasoningReceipt = {
      ...partialReceipt,
      integrity: {
        schemaVersion: 'v1.0',
        prevHash,
        hash: receiptHash,
        signature,
        keyId: keyPair.keyId,
      },
    };

    // Append to tenant's append-only ledger
    this.ledgerService.appendReceipt(tenantId, completeReceipt);

    const executionTimeMs = Date.now() - startTime;

    return {
      id: this.id,
      output: completeReceipt,
      confidence: 1.0,
      source: 'rules-fallback',
      modelMetadata: {
        provider: 'QelomaVerdict Attestation Engine',
        modelName: 'ed25519-sha256-sealer',
        executionTimeMs,
      },
    };
  }
}

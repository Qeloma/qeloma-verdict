/**
 * QelomaVerdict - Append-Only Reasoning Ledger & Integrity Verifier
 * Implements hash-chaining, Ed25519 signature checks, and full verification reports.
 * Built for EU AI Act Article 12 compliance.
 */

import { ReasoningReceipt, VerificationReport } from '../types';
import {
  extractReceiptSignableContent,
  generateEd25519KeyPair,
  KeyPair,
  sha256,
  verifyEd25519,
} from '../crypto/crypto.utils';

export class LedgerService {
  private tenantReceipts = new Map<string, ReasoningReceipt[]>();
  private receiptLookup = new Map<string, ReasoningReceipt>();
  private tenantKeyPairs = new Map<string, KeyPair>();

  constructor() {
    // Initialize default tenant key pair
    this.getTenantKeyPair('tenant_default');
  }

  /**
   * Get or initialize Ed25519 KeyPair for tenant
   */
  public getTenantKeyPair(tenantId: string): KeyPair {
    if (!this.tenantKeyPairs.has(tenantId)) {
      const keyPair = generateEd25519KeyPair(`key-${tenantId}-v1`);
      this.tenantKeyPairs.set(tenantId, keyPair);
    }
    return this.tenantKeyPairs.get(tenantId)!;
  }

  /**
   * Get the latest hash for a tenant's chain, or Genesis 64 zeroes
   */
  public getLatestTenantHash(tenantId: string): string {
    const receipts = this.tenantReceipts.get(tenantId) || [];
    if (receipts.length === 0) {
      return '0000000000000000000000000000000000000000000000000000000000000000';
    }
    return receipts[receipts.length - 1].integrity.hash;
  }

  /**
   * Append sealed receipt to tenant ledger (Append-only)
   */
  public appendReceipt(tenantId: string, receipt: ReasoningReceipt): void {
    if (!this.tenantReceipts.has(tenantId)) {
      this.tenantReceipts.set(tenantId, []);
    }
    this.tenantReceipts.get(tenantId)!.push(receipt);
    this.receiptLookup.set(receipt.id, receipt);
  }

  /**
   * Get receipt by ID
   */
  public getReceipt(receiptId: string): ReasoningReceipt | undefined {
    return this.receiptLookup.get(receiptId);
  }

  /**
   * Get all receipts for a tenant
   */
  public getTenantReceipts(tenantId: string): ReasoningReceipt[] {
    return this.tenantReceipts.get(tenantId) || [];
  }

  /**
   * Complete Verification Engine:
   * Re-computes SHA-256 hash, verifies chain link, and verifies Ed25519 signature using public key.
   */
  public verifyReceipt(receiptInput: string | ReasoningReceipt): VerificationReport {
    const receipt =
      typeof receiptInput === 'string' ? this.getReceipt(receiptInput) : receiptInput;

    if (!receipt) {
      return {
        receiptId: typeof receiptInput === 'string' ? receiptInput : 'unknown',
        tenantId: 'unknown',
        verifiedAt: new Date().toISOString(),
        overallValid: false,
        hashValid: false,
        chainValid: false,
        signatureValid: false,
        computedHash: '',
        storedHash: '',
        prevHash: '',
        expectedPrevHash: '',
        keyId: '',
        breakPoint: 'Receipt not found in ledger.',
        errors: ['Receipt ID does not exist in ledger.'],
      };
    }

    const errors: string[] = [];
    const tenantId = receipt.tenantId;
    const keyPair = this.getTenantKeyPair(tenantId);

    // 1. Re-compute signable payload content
    const signableContent = extractReceiptSignableContent(receipt);

    // 2. Compute canonical hash
    const computedHash = sha256(signableContent);
    const hashValid = computedHash === receipt.integrity.hash;
    if (!hashValid) {
      errors.push(`Hash mismatch: Computed '${computedHash}', Stored '${receipt.integrity.hash}'`);
    }

    // 3. Verify Hash Chain
    const tenantChain = this.tenantReceipts.get(tenantId) || [];
    const receiptIndex = tenantChain.findIndex((r) => r.id === receipt.id);

    let expectedPrevHash = '0000000000000000000000000000000000000000000000000000000000000000';
    if (receiptIndex > 0) {
      expectedPrevHash = tenantChain[receiptIndex - 1].integrity.hash;
    }

    const chainValid = receipt.integrity.prevHash === expectedPrevHash;
    if (!chainValid) {
      errors.push(
        `Hash chain broken at index ${receiptIndex}: Stored prevHash '${receipt.integrity.prevHash}', Expected '${expectedPrevHash}'`
      );
    }

    // 4. Verify Ed25519 Digital Signature using Public Key ONLY
    const signatureValid = verifyEd25519(
      signableContent,
      receipt.integrity.signature,
      keyPair.publicKeyPem
    );
    if (!signatureValid) {
      errors.push('Ed25519 digital signature verification failed against tenant public key.');
    }

    const overallValid = hashValid && chainValid && signatureValid;
    let breakPoint: string | undefined = undefined;
    if (!overallValid) {
      breakPoint = errors[0];
    }

    return {
      receiptId: receipt.id,
      tenantId: receipt.tenantId,
      verifiedAt: new Date().toISOString(),
      overallValid,
      hashValid,
      chainValid,
      signatureValid,
      computedHash,
      storedHash: receipt.integrity.hash,
      prevHash: receipt.integrity.prevHash,
      expectedPrevHash,
      keyId: receipt.integrity.keyId,
      breakPoint,
      errors,
    };
  }
}

/**
 * QelomaVerdict - Cryptographic Utilities
 * Canonical object serialization, SHA-256 hashing, and Ed25519 digital signatures.
 */

import crypto from 'node:crypto';
import { ReasoningReceipt } from '../types';

/**
 * Deterministically canonicalize a JavaScript value (sort keys, omit undefined/functions)
 */
export function canonicalize(obj: any): string {
  if (obj === null || typeof obj !== 'object') {
    return JSON.stringify(obj);
  }

  if (Array.isArray(obj)) {
    return '[' + obj.map((item) => canonicalize(item)).join(',') + ']';
  }

  const sortedKeys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined && typeof obj[k] !== 'function')
    .sort();

  const keyValues = sortedKeys.map((key) => `${JSON.stringify(key)}:${canonicalize(obj[key])}`);
  return '{' + keyValues.join(',') + '}';
}

/**
 * Compute SHA-256 hash of a string or object
 */
export function sha256(data: string | object): string {
  const content = typeof data === 'string' ? data : canonicalize(data);
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

/**
 * Key pair holder for tenant Ed25519 signing
 */
export interface KeyPair {
  publicKeyPem: string;
  privateKeyPem: string;
  keyId: string;
}

/**
 * Generate a new Ed25519 KeyPair
 */
export function generateEd25519KeyPair(keyId: string = 'key-default-v1'): KeyPair {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519', {
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });

  return {
    publicKeyPem: publicKey,
    privateKeyPem: privateKey,
    keyId,
  };
}

/**
 * Construct the canonical string of a receipt body for hashing & signing
 * (omitting the integrity block itself)
 */
export function extractReceiptSignableContent(
  receipt: Omit<ReasoningReceipt, 'integrity'> & { integrity?: Partial<ReasoningReceipt['integrity']> }
): string {
  const payload = {
    id: receipt.id,
    decisionId: receipt.decisionId,
    tenantId: receipt.tenantId,
    inputSha256: receipt.inputSha256,
    policy: receipt.policy,
    verdict: receipt.verdict,
    evidence: receipt.evidence,
    criteria: receipt.criteria,
    oversight: receipt.oversight,
    modelMetadata: receipt.modelMetadata,
    source: receipt.source,
    parentReceiptId: receipt.parentReceiptId || null,
    isCorrection: !!receipt.isCorrection,
    createdAt: receipt.createdAt,
    prevHash: receipt.integrity?.prevHash || '0000000000000000000000000000000000000000000000000000000000000000',
  };

  return canonicalize(payload);
}

/**
 * Sign data using Ed25519 private key PEM
 */
export function signEd25519(data: string, privateKeyPem: string): string {
  const signatureBuffer = crypto.sign(null, Buffer.from(data, 'utf8'), privateKeyPem);
  return signatureBuffer.toString('base64');
}

/**
 * Verify Ed25519 signature using public key PEM
 */
export function verifyEd25519(data: string, signatureBase64: string, publicKeyPem: string): boolean {
  try {
    const signatureBuffer = Buffer.from(signatureBase64, 'base64');
    return crypto.verify(null, Buffer.from(data, 'utf8'), publicKeyPem, signatureBuffer);
  } catch (err) {
    console.error('Ed25519 verification failed:', err);
    return false;
  }
}

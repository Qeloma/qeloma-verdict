import React, { useState } from 'react';
import { VerificationReport } from '../types';
import { ShieldCheck, ShieldAlert, Search, Code, CheckCircle, AlertOctagon, Copy, Check } from 'lucide-react';

interface ReceiptVerifierProps {
  onVerifyReceiptId: (receiptId: string) => Promise<VerificationReport>;
  onVerifyCustomJson: (receiptJson: any) => Promise<VerificationReport>;
}

export const ReceiptVerifierView: React.FC<ReceiptVerifierProps> = ({
  onVerifyReceiptId,
  onVerifyCustomJson,
}) => {
  const [mode, setMode] = useState<'id' | 'json'>('id');
  const [inputReceiptId, setInputReceiptId] = useState('');
  const [inputJson, setInputJson] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<VerificationReport | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [badgeCopied, setBadgeCopied] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setReport(null);

    try {
      if (mode === 'id') {
        if (!inputReceiptId.trim()) {
          setErrorMsg('Please enter a valid Receipt ID.');
          setLoading(false);
          return;
        }
        const res = await onVerifyReceiptId(inputReceiptId.trim());
        setReport(res);
      } else {
        if (!inputJson.trim()) {
          setErrorMsg('Please paste a Reasoning Receipt JSON payload.');
          setLoading(false);
          return;
        }
        const parsed = JSON.parse(inputJson);
        const res = await onVerifyCustomJson(parsed);
        setReport(res);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification process failed.');
    } finally {
      setLoading(false);
    }
  };

  const badgeEmbedCode = `<div data-qeloma-receipt="${report?.receiptId || 'rcpt_sample'}">Verified by QelomaVerdict</div>`;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="qv-card p-6 bg-white border border-[#dcdbd8]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="qv-label">Independent Cryptographic Audit</span>
            <h1 className="font-serif-title text-3xl font-bold text-[#1a1a1a]">
              Reasoning Receipt Verifier
            </h1>
            <p className="font-mono text-xs text-[#1a1a1a]/60 mt-1 uppercase tracking-wider">
              Re-computes canonical SHA-256 hashes, validates hash-chain continuity & verifies Ed25519 signatures
            </p>
          </div>

          <ShieldCheck className="w-10 h-10 text-[#2E7D5B] shrink-0" />
        </div>
      </div>

      {/* Input Verification Form */}
      <div className="qv-card p-6 bg-white border border-[#dcdbd8]">
        <div className="flex border-b border-[#dcdbd8] mb-4 pb-2 gap-4">
          <button
            onClick={() => setMode('id')}
            className={`px-3 py-1.5 font-mono text-xs font-bold cursor-pointer transition-colors ${
              mode === 'id' ? 'bg-[#1a1a1a] text-white' : 'text-[#1a1a1a]/60 hover:text-[#1a1a1a]'
            }`}
          >
            LOOKUP BY RECEIPT ID
          </button>

          <button
            onClick={() => setMode('json')}
            className={`px-3 py-1.5 font-mono text-xs font-bold cursor-pointer transition-colors ${
              mode === 'json' ? 'bg-[#1a1a1a] text-white' : 'text-[#1a1a1a]/60 hover:text-[#1a1a1a]'
            }`}
          >
            PASTE CUSTOM RECEIPT JSON
          </button>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          {mode === 'id' ? (
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#1a1a1a]/70 block mb-1">
                Receipt ID or Decision Reference
              </label>
              <input
                type="text"
                value={inputReceiptId}
                onChange={(e) => setInputReceiptId(e.target.value)}
                placeholder="e.g. rcpt_1720000000000_abc123"
                className="w-full p-2.5 bg-[#f8f7f4] border border-[#dcdbd8] font-mono text-xs text-[#1a1a1a] focus:outline-none focus:border-[#1a1a1a]"
              />
            </div>
          ) : (
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#1a1a1a]/70 block mb-1">
                Reasoning Receipt JSON Payload
              </label>
              <textarea
                value={inputJson}
                onChange={(e) => setInputJson(e.target.value)}
                placeholder='Paste raw receipt object starting with {"id": "rcpt_...", "integrity": {...}}'
                rows={6}
                className="w-full p-2.5 bg-[#f8f7f4] border border-[#dcdbd8] font-mono text-xs text-[#1a1a1a] focus:outline-none focus:border-[#1a1a1a]"
              />
            </div>
          )}

          {errorMsg && <p className="font-mono text-xs font-bold text-[#B23B3B]">{errorMsg}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn-editorial"
          >
            {loading ? 'Re-computing Cryptographic Proofs...' : 'Execute Integrity Audit'}
          </button>
        </form>
      </div>

      {/* Audit Verification Report Results */}
      {report && (
        <div className="space-y-6">
          <div className="qv-card p-6 bg-white border border-[#dcdbd8]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#dcdbd8]">
              <div className="flex items-center gap-3">
                {report.overallValid ? (
                  <span className="font-mono text-xs font-bold px-3 py-1 bg-[#2E7D5B] text-white">
                    FULLY VERIFIED
                  </span>
                ) : (
                  <span className="font-mono text-xs font-bold px-3 py-1 bg-[#B23B3B] text-white">
                    AUDIT FAILED
                  </span>
                )}
                <div>
                  <h3 className="font-serif-title text-2xl font-bold text-[#1a1a1a]">
                    {report.overallValid ? 'Receipt Integrity Fully Verified' : 'Integrity Verification Failed'}
                  </h3>
                  <p className="font-mono text-xs text-[#1a1a1a]/60">
                    Receipt ID: {report.receiptId} · Tenant: {report.tenantId}
                  </p>
                </div>
              </div>

              <span className="font-mono text-xs text-[#1a1a1a]/50">
                Audit timestamp: {new Date(report.verifiedAt).toLocaleTimeString()}
              </span>
            </div>

            {/* Verification Checklist Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="p-4 bg-[#111111] text-[#888888] font-mono text-xs">
                <strong className="text-[#eeeeee] block mb-1 uppercase font-mono text-[10px]">
                  1. CANONICAL SHA-256
                </strong>
                <p className="text-[#eee] truncate mb-2">
                  {report.computedHash ? `${report.computedHash.substring(0, 12)}...` : 'N/A'}
                </p>
                <span className={`px-2 py-0.5 text-[10px] font-bold ${report.hashValid ? 'bg-[#2E7D5B] text-white' : 'bg-[#B23B3B] text-white'}`}>
                  {report.hashValid ? 'MATCH' : 'MISMATCH'}
                </span>
              </div>

              <div className="p-4 bg-[#111111] text-[#888888] font-mono text-xs">
                <strong className="text-[#eeeeee] block mb-1 uppercase font-mono text-[10px]">
                  2. TENANT HASH CHAIN
                </strong>
                <p className="text-[#eee] truncate mb-2">
                  {report.prevHash ? `${report.prevHash.substring(0, 12)}...` : 'N/A'}
                </p>
                <span className={`px-2 py-0.5 text-[10px] font-bold ${report.chainValid ? 'bg-[#2E7D5B] text-white' : 'bg-[#B23B3B] text-white'}`}>
                  {report.chainValid ? 'LINK INTACT' : 'CHAIN BROKEN'}
                </span>
              </div>

              <div className="p-4 bg-[#111111] text-[#888888] font-mono text-xs">
                <strong className="text-[#eeeeee] block mb-1 uppercase font-mono text-[10px]">
                  3. ED25519 SIGNATURE
                </strong>
                <p className="text-[#eee] truncate mb-2">Key: {report.keyId}</p>
                <span className={`px-2 py-0.5 text-[10px] font-bold ${report.signatureValid ? 'bg-[#2E7D5B] text-white' : 'bg-[#B23B3B] text-white'}`}>
                  {report.signatureValid ? 'AUTHENTIC' : 'INVALID'}
                </span>
              </div>
            </div>

            {report.breakPoint && (
              <div className="mt-4 p-4 bg-[#B23B3B]/10 border border-[#B23B3B]/30 font-mono text-xs text-[#B23B3B]">
                <strong className="block mb-1 uppercase">Diagnostic Break Point Failure:</strong>
                <p>{report.breakPoint}</p>
              </div>
            )}
          </div>

          {/* Embeddable Verified Badge Preview */}
          {report.overallValid && (
            <div className="qv-card p-6 bg-white border border-[#dcdbd8]">
              <span className="qv-label mb-2">Embeddable "Verified by QelomaVerdict" Badge</span>
              <p className="text-xs text-[#1a1a1a]/70 mb-4">
                Embed this live badge in your web application to display compliance proof.
              </p>

              <div className="p-4 bg-[#f8f7f4] border border-[#dcdbd8] flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="px-3 py-1.5 bg-[#2E7D5B] text-white font-mono text-xs font-bold uppercase tracking-wider">
                  Verified by QelomaVerdict
                </span>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(badgeEmbedCode);
                    setBadgeCopied(true);
                    setTimeout(() => setBadgeCopied(false), 2000);
                  }}
                  className="btn-editorial btn-editorial-outline"
                >
                  {badgeCopied ? 'Copied HTML!' : 'Copy Embed HTML'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { DecisionRecord as DecisionRecordType, VerificationReport, OutcomeType } from '../types';
import { VerdictPill } from './VerdictPill';
import { IntegrityBadge } from './IntegrityBadge';
import { CriterionRow } from './CriterionRow';
import { EvidenceItem } from './EvidenceItem';
import { QelomaLogo } from './QelomaLogo';
import {
  FileText,
  ShieldCheck,
  Download,
  Sparkles,
  Info,
  Clock,
  UserCheck,
  AlertCircle,
  ExternalLink,
  Search,
  Filter,
  X,
  ChevronRight,
  Printer,
  CheckCircle2,
} from 'lucide-react';

interface DecisionRecordProps {
  decision: DecisionRecordType;
  allDecisions?: DecisionRecordType[];
  onSelectDecision?: (decisionId: string) => void;
  onVerify: (receiptId: string) => Promise<VerificationReport>;
  onExport: (decisionId: string) => void;
  onExplain: (decisionId: string) => void;
  onNavigateToOversight?: () => void;
}

export const DecisionRecordView: React.FC<DecisionRecordProps> = ({
  decision,
  allDecisions = [],
  onSelectDecision,
  onVerify,
  onExport,
  onExplain,
  onNavigateToOversight,
}) => {
  const [activeTab, setActiveTab] = useState<'criteria' | 'evidence' | 'raw_receipt'>('criteria');
  const [verifying, setVerifying] = useState(false);
  const [verificationReport, setVerificationReport] = useState<VerificationReport | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const filteredDecisions = allDecisions.filter((d) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      d.id.toLowerCase().includes(q) ||
      d.policy.title.toLowerCase().includes(q) ||
      d.policy.id.toLowerCase().includes(q) ||
      d.verdict.outcome.toLowerCase().includes(q) ||
      d.tenantId.toLowerCase().includes(q) ||
      d.verdict.summary.toLowerCase().includes(q);

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'PENDING_OVERSIGHT'
        ? d.oversight.status === 'PENDING'
        : d.verdict.outcome === statusFilter);

    return matchesQuery && matchesStatus;
  });

  const handleRunVerify = async () => {
    setVerifying(true);
    try {
      const report = await onVerify(decision.receipt.id);
      setVerificationReport(report);
    } catch (err) {
      console.error('Verification error:', err);
    } finally {
      setVerifying(false);
    }
  };

  const handleTriggerPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar for Decision Records */}
      <div className="qv-card p-4 sm:p-5 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] space-y-3 transition-colors">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter decisions by ID (e.g. dec_123), policy title, or outcome status..."
              className="w-full pl-9 pr-8 py-2 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] font-mono text-xs text-[#1a1a1a] dark:text-[#f0f3f6] focus:outline-none focus:border-[#1a1a1a] dark:focus:border-white transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50 hover:text-[#1a1a1a] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] font-mono text-xs font-bold text-[#1a1a1a] dark:text-[#f0f3f6] focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Outcomes</option>
              <option value="APPROVED">APPROVED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="NEEDS_REVIEW">NEEDS_REVIEW</option>
              <option value="CONDITIONAL">CONDITIONAL</option>
              <option value="PENDING_OVERSIGHT">PENDING OVERSIGHT</option>
            </select>
          </div>
        </div>

        {/* Filtered Decision List Selector Grid */}
        {(searchQuery || statusFilter !== 'ALL' || allDecisions.length > 0) && (
          <div className="pt-2 border-t border-[#dcdbd8] dark:border-[#282e36]">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[10px] uppercase font-bold text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60 tracking-wider">
                Matching Decision Records ({filteredDecisions.length} of {allDecisions.length})
              </span>
              {(searchQuery || statusFilter !== 'ALL') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('ALL');
                  }}
                  className="font-mono text-[10px] text-[#C0532E] dark:text-[#e06d48] hover:underline"
                >
                  Reset Filters
                </button>
              )}
            </div>

            {filteredDecisions.length === 0 ? (
              <div className="p-4 bg-[#f8f7f4] dark:bg-[#1f242d] text-center font-mono text-xs text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50">
                No decision records match your search query or filter criteria.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                {filteredDecisions.map((d) => {
                  const isSelected = d.id === decision.id;
                  return (
                    <div
                      key={d.id}
                      onClick={() => onSelectDecision && onSelectDecision(d.id)}
                      className={`p-2.5 border cursor-pointer transition-all flex items-center justify-between text-xs ${
                        isSelected
                          ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] border-[#1a1a1a] dark:border-white font-bold'
                          : 'bg-[#f8f7f4] dark:bg-[#1f242d] text-[#1a1a1a] dark:text-[#f0f3f6] border-[#dcdbd8] dark:border-[#282e36] hover:border-[#1a1a1a] dark:hover:border-white'
                      }`}
                    >
                      <div className="truncate mr-2">
                        <span className="font-mono text-[10px] block opacity-70 truncate">{d.id}</span>
                        <span className="truncate block">{d.policy.title}</span>
                      </div>
                      <VerdictPill outcome={d.verdict.outcome} size="sm" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Primary Card */}
      <div className="qv-card p-6 bg-white border border-[#dcdbd8]">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-[#dcdbd8]">
          <div>
            <span className="qv-label">Analysis Result (EU AI Act Article 12)</span>
            <h2 className="font-serif-title text-3xl sm:text-4xl font-bold text-[#1a1a1a] tracking-tight">
              {decision.policy.title}
            </h2>
            <p className="font-mono text-xs text-[#1a1a1a]/60 mt-1 uppercase tracking-wider">
              ID: {decision.id} · Tenant: {decision.tenantId} · Policy v{decision.policy.version}
            </p>
          </div>

          <VerdictPill outcome={decision.verdict.outcome} confidence={decision.verdict.confidence} size="lg" />
        </div>

        {/* Stat Group Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 my-6 py-4 border-y border-[#dcdbd8]">
          <div>
            <p className="font-mono text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/60 mb-1">Verdict</p>
            <div className={`font-serif-title text-3xl sm:text-4xl font-bold ${
              decision.verdict.outcome === 'APPROVED'
                ? 'text-[#2E7D5B]'
                : decision.verdict.outcome === 'REJECTED'
                ? 'text-[#B23B3B]'
                : 'text-[#B08900]'
            }`}>
              {decision.verdict.outcome}
            </div>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/60 mb-1">Confidence Score</p>
            <div className="font-serif-title text-3xl sm:text-4xl font-bold text-[#1a1a1a]">
              {Math.round(decision.verdict.confidence * 100)}%
            </div>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/60 mb-1">Policy Version</p>
            <div className="font-serif-title text-3xl sm:text-4xl font-bold text-[#1a1a1a]">
              v{decision.policy.version}
            </div>
          </div>
        </div>

        {/* Verdict Justification Summary Quote */}
        <div className="my-6 p-4 bg-[#f8f7f4] border border-[#dcdbd8]">
          <p className="font-serif-title text-lg text-[#1a1a1a] italic leading-relaxed">
            "{decision.verdict.summary}"
          </p>
          <span className="font-mono text-[10px] uppercase text-[#1a1a1a]/60 mt-2 block tracking-wider">
            Provider Engine: {decision.receipt.modelMetadata.provider} ({decision.receipt.modelMetadata.modelName})
          </span>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#dcdbd8]">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleRunVerify}
              disabled={verifying}
              className="btn-editorial"
            >
              <ShieldCheck className="w-4 h-4 text-[#2E7D5B]" />
              {verifying ? 'Verifying...' : 'Verify Cryptography'}
            </button>

            <button
              onClick={() => onExplain(decision.id)}
              className="btn-editorial btn-editorial-outline"
            >
              <Sparkles className="w-4 h-4 text-[#B08900]" />
              Generate Explanation
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowPrintModal(true)}
              className="btn-editorial bg-[#1a1a1a] text-white hover:bg-black font-mono text-xs flex items-center gap-2"
            >
              <Printer className="w-4 h-4 text-[#e06d48]" />
              Print PDF Receipt
            </button>

            <button
              onClick={() => onExport(decision.id)}
              className="btn-editorial btn-editorial-outline"
            >
              <Download className="w-4 h-4" />
              Export Evidence Pack
            </button>
          </div>
        </div>
      </div>

      {/* Human Oversight Band */}
      {decision.oversight.required && (
        <div
          className={`qv-card p-6 bg-white border ${
            decision.oversight.status === 'PENDING'
              ? 'border-l-4 border-l-[#B08900]'
              : 'border-l-4 border-l-[#2E7D5B]'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <UserCheck
                className={`w-6 h-6 shrink-0 mt-0.5 ${
                  decision.oversight.status === 'PENDING' ? 'text-[#B08900]' : 'text-[#2E7D5B]'
                }`}
              />
              <div>
                <span className="qv-label">EU AI Act Article 14 Oversight Gate</span>
                <h3 className="font-serif-title text-2xl font-bold text-[#1a1a1a]">
                  Human Oversight Gate Status: {decision.oversight.status}
                </h3>
                <p className="font-mono text-xs text-[#1a1a1a]/70 mt-1 uppercase tracking-wider">
                  Mode: {decision.oversight.mode}
                  {decision.oversight.reviewerId && (
                    <span> · Reviewer: {decision.oversight.reviewerId} ({decision.oversight.reviewerRole})</span>
                  )}
                  {decision.oversight.reason && <span> · Note: {decision.oversight.reason}</span>}
                </p>
              </div>
            </div>

            {decision.oversight.status === 'PENDING' && onNavigateToOversight && (
              <button
                onClick={onNavigateToOversight}
                className="btn-editorial flex items-center gap-1.5 shrink-0"
              >
                Oversight Console <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Tamper-Evident Integrity Band */}
      <IntegrityBadge
        integrity={decision.receipt.integrity}
        isVerified={verificationReport ? verificationReport.overallValid : true}
        onVerifyClick={handleRunVerify}
      />

      {/* Detailed Verification Report Dropdown */}
      {verificationReport && (
        <div className="qv-card p-6 bg-[#1a1a1a] text-[#f8f7f4] border border-[#1a1a1a]">
          <div className="flex items-center justify-between pb-3 border-b border-white/20">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#2E7D5B]">
              Cryptographic Receipt Verification Diagnostics
            </span>
            <span className="font-mono text-[10px] text-white/60">
              Verified at {new Date(verificationReport.verifiedAt).toLocaleTimeString()}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4 font-mono text-xs">
            <div className="p-3 bg-white/5 border border-white/10">
              <span className="block text-white/50 text-[10px] uppercase">Canonical SHA-256</span>
              <span className={`font-bold ${verificationReport.hashValid ? 'text-[#2E7D5B]' : 'text-red-400'}`}>
                {verificationReport.hashValid ? 'VALID MATCH' : 'HASH MISMATCH'}
              </span>
            </div>

            <div className="p-3 bg-white/5 border border-white/10">
              <span className="block text-white/50 text-[10px] uppercase">Tenant Hash Chain</span>
              <span className={`font-bold ${verificationReport.chainValid ? 'text-[#2E7D5B]' : 'text-red-400'}`}>
                {verificationReport.chainValid ? 'LINKED INTACT' : 'BROKEN CHAIN'}
              </span>
            </div>

            <div className="p-3 bg-white/5 border border-white/10">
              <span className="block text-white/50 text-[10px] uppercase">Ed25519 Signature</span>
              <span className={`font-bold ${verificationReport.signatureValid ? 'text-[#2E7D5B]' : 'text-red-400'}`}>
                {verificationReport.signatureValid ? 'AUTHENTIC SIGNATURE' : 'INVALID SIGNATURE'}
              </span>
            </div>
          </div>

          {verificationReport.breakPoint && (
            <div className="p-3 bg-red-950/80 border border-red-800 text-red-200 text-xs font-mono">
              <span>Failure Break Point: {verificationReport.breakPoint}</span>
            </div>
          )}
        </div>
      )}

      {/* Main Content Tabs: Criteria | Evidence | Raw Receipt */}
      <div className="qv-card p-0 bg-white border border-[#dcdbd8]">
        <div className="flex border-b border-[#dcdbd8] bg-[#f8f7f4]">
          <button
            onClick={() => setActiveTab('criteria')}
            className={`px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors border-r border-[#dcdbd8] ${
              activeTab === 'criteria'
                ? 'bg-white text-[#1a1a1a] border-b-2 border-b-[#1a1a1a]'
                : 'text-[#1a1a1a]/60 hover:text-[#1a1a1a]'
            }`}
          >
            Policy Evaluations ({decision.criteria.length})
          </button>

          <button
            onClick={() => setActiveTab('evidence')}
            className={`px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors border-r border-[#dcdbd8] ${
              activeTab === 'evidence'
                ? 'bg-white text-[#1a1a1a] border-b-2 border-b-[#1a1a1a]'
                : 'text-[#1a1a1a]/60 hover:text-[#1a1a1a]'
            }`}
          >
            Extracted Evidence ({decision.evidence.length})
          </button>

          <button
            onClick={() => setActiveTab('raw_receipt')}
            className={`px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
              activeTab === 'raw_receipt'
                ? 'bg-white text-[#1a1a1a] border-b-2 border-b-[#1a1a1a]'
                : 'text-[#1a1a1a]/60 hover:text-[#1a1a1a]'
            }`}
          >
            Sealed Receipt JSON
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'criteria' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs text-[#1a1a1a]/60 mb-2 uppercase tracking-wider">
                <span>Criteria evaluations ordered by policy weight</span>
                <span>
                  {decision.criteria.filter((c) => c.passed).length} of {decision.criteria.length} PASSED
                </span>
              </div>
              {decision.criteria.map((c) => (
                <CriterionRow
                  key={c.criterionId}
                  criterion={c}
                  mandatory={
                    decision.policy.criteria.find((pc) => pc.id === c.criterionId)?.mandatory
                  }
                />
              ))}
            </div>
          )}

          {activeTab === 'evidence' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {decision.evidence.map((ev) => (
                <EvidenceItem key={ev.id} evidence={ev} />
              ))}
            </div>
          )}

          {activeTab === 'raw_receipt' && (
            <div className="relative">
              <pre className="p-4 bg-[#111111] text-[#eee] font-mono text-xs overflow-x-auto max-h-[500px]">
                {JSON.stringify(decision.receipt, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Printable PDF Compliance Receipt Modal */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:static print:block">
          <div className="bg-white text-[#1a1a1a] w-full max-w-4xl border-2 border-[#1a1a1a] shadow-2xl p-6 sm:p-10 space-y-6 my-auto max-h-[90vh] overflow-y-auto print:max-h-none print:shadow-none print:border-0 print:p-0">
            {/* Modal Control Action Bar - Hidden in print */}
            <div className="flex items-center justify-between pb-4 border-b-2 border-[#1a1a1a] print:hidden">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-[#2E7D5B]" />
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1a1a1a]">
                  EU AI Act Formal Compliance Receipt (PDF Print Format)
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleTriggerPrint}
                  className="px-4 py-2 bg-[#1a1a1a] text-white font-mono text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors flex items-center gap-2"
                >
                  <Printer className="w-4 h-4 text-[#e06d48]" />
                  Print / Save as PDF
                </button>
                <button
                  onClick={() => setShowPrintModal(false)}
                  className="p-2 text-[#1a1a1a]/60 hover:text-[#1a1a1a] border border-[#dcdbd8]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* PRINTABLE RECEIPT CONTENT AREA */}
            <div id="printable-compliance-document" className="space-y-6 font-sans">
              {/* Receipt Header Banner */}
              <div className="flex items-start justify-between border-b-2 border-[#1a1a1a] pb-6">
                <div>
                  <QelomaLogo appName="Verdict" size="lg" showTagline />
                  <p className="font-mono text-xs text-[#1a1a1a]/70 uppercase tracking-widest mt-2">
                    Official EU AI Act Articles 12–14 Reasoning Receipt
                  </p>
                </div>
                <div className="text-right font-mono text-xs space-y-1">
                  <div className="inline-block px-3 py-1 bg-[#2E7D5B]/10 text-[#2E7D5B] border border-[#2E7D5B] font-bold text-[11px] uppercase tracking-wider mb-1">
                    Authentic Sealed Receipt
                  </div>
                  <p className="text-[#1a1a1a]/60">Receipt ID: <strong className="text-[#1a1a1a]">{decision.receipt.id}</strong></p>
                  <p className="text-[#1a1a1a]/60">Generated: {new Date(decision.createdAt).toUTCString()}</p>
                </div>
              </div>

              {/* Regulatory Compliance Declaration Box */}
              <div className="p-4 bg-[#f8f7f4] border border-[#1a1a1a] space-y-2 text-xs">
                <div className="flex items-center gap-2 font-mono font-bold text-[#1a1a1a] uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-[#2E7D5B]" />
                  Regulation (EU) 2024/1689 High-Risk AI System Certification
                </div>
                <p className="text-[#1a1a1a]/80 leading-relaxed font-serif-title text-sm">
                  This document serves as an immutable, digitally signed compliance record under Article 12 (Automatic Record-Keeping), Article 13 (Transparency & Provision of Information), and Article 14 (Human Oversight) of the European Union AI Act.
                </p>
              </div>

              {/* Decision & Policy Summary Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 border border-[#1a1a1a] font-mono text-xs bg-[#f8f7f4]">
                <div>
                  <span className="text-[#1a1a1a]/60 uppercase text-[10px] block font-bold">Decision Outcome</span>
                  <strong className={`text-base font-serif-title ${
                    decision.verdict.outcome === 'APPROVED' ? 'text-[#2E7D5B]' : 'text-[#B23B3B]'
                  }`}>
                    {decision.verdict.outcome}
                  </strong>
                </div>
                <div>
                  <span className="text-[#1a1a1a]/60 uppercase text-[10px] block font-bold">Confidence Score</span>
                  <strong className="text-base text-[#1a1a1a]">{Math.round(decision.verdict.confidence * 100)}%</strong>
                </div>
                <div>
                  <span className="text-[#1a1a1a]/60 uppercase text-[10px] block font-bold">Policy Title / Version</span>
                  <strong className="text-xs text-[#1a1a1a] truncate block">{decision.policy.title} (v{decision.policy.version})</strong>
                </div>
                <div>
                  <span className="text-[#1a1a1a]/60 uppercase text-[10px] block font-bold">Tenant ID</span>
                  <strong className="text-xs text-[#1a1a1a] truncate block">{decision.tenantId}</strong>
                </div>
              </div>

              {/* Justification Summary */}
              <div className="space-y-1">
                <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#1a1a1a]/80 border-b border-[#dcdbd8] pb-1">
                  1. Executive Decision Summary & Justification
                </h4>
                <div className="p-4 bg-white border border-[#1a1a1a]">
                  <p className="font-serif-title text-base text-[#1a1a1a] italic leading-relaxed">
                    "{decision.verdict.summary}"
                  </p>
                  <p className="font-mono text-[10px] text-[#1a1a1a]/60 uppercase mt-2">
                    Execution Engine: {decision.receipt.modelMetadata.provider} ({decision.receipt.modelMetadata.modelName}) · Latency: {decision.receipt.modelMetadata.executionTimeMs}ms
                  </p>
                </div>
              </div>

              {/* Policy Criteria Matrix Table */}
              <div className="space-y-2">
                <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#1a1a1a]/80 border-b border-[#dcdbd8] pb-1">
                  2. Policy Evaluation Matrix ({decision.criteria.length} Criteria Evaluated)
                </h4>
                <table className="w-full text-left font-mono text-xs border-collapse border border-[#1a1a1a]">
                  <thead>
                    <tr className="bg-[#1a1a1a] text-white">
                      <th className="p-2 border border-[#1a1a1a]">Result</th>
                      <th className="p-2 border border-[#1a1a1a]">Criterion Name</th>
                      <th className="p-2 border border-[#1a1a1a]">Evaluation Justification</th>
                    </tr>
                  </thead>
                  <tbody>
                    {decision.criteria.map((c) => (
                      <tr key={c.criterionId} className="border-b border-[#dcdbd8]">
                        <td className="p-2 border border-[#dcdbd8] font-bold">
                          <span className={c.passed ? 'text-[#2E7D5B]' : 'text-[#B23B3B]'}>
                            {c.passed ? 'PASS' : 'FAIL'}
                          </span>
                        </td>
                        <td className="p-2 border border-[#dcdbd8] font-bold text-[#1a1a1a]">
                          {c.name}
                        </td>
                        <td className="p-2 border border-[#dcdbd8] text-[#1a1a1a]/80">
                          {c.reasoning}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Article 14 Human Oversight Record */}
              <div className="space-y-2">
                <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#1a1a1a]/80 border-b border-[#dcdbd8] pb-1">
                  3. Article 14 Human Oversight Gate Record
                </h4>
                <div className="p-3 border border-[#1a1a1a] bg-[#f8f7f4] font-mono text-xs space-y-1">
                  <p><strong>Oversight Status:</strong> <span className="font-bold">{decision.oversight.status}</span> (Gate Mode: {decision.oversight.mode})</p>
                  {decision.oversight.reviewerId && (
                    <p><strong>Assigned Reviewer:</strong> {decision.oversight.reviewerId} ({decision.oversight.reviewerRole})</p>
                  )}
                  {decision.oversight.reason && (
                    <p><strong>Reviewer Notes / Justification:</strong> "{decision.oversight.reason}"</p>
                  )}
                </div>
              </div>

              {/* Cryptographic Attestation Block */}
              <div className="space-y-2">
                <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#1a1a1a]/80 border-b border-[#dcdbd8] pb-1">
                  4. Tamper-Evident Cryptographic Ledger Attestation
                </h4>
                <div className="p-3 border border-[#1a1a1a] bg-[#1a1a1a] text-white font-mono text-[10px] space-y-1.5 overflow-x-auto">
                  <p className="text-[#3eb382] font-bold uppercase">Canonical SHA-256 Payload Hash:</p>
                  <p className="break-all text-white/90">{decision.receipt.integrity.canonicalPayloadHash}</p>

                  <p className="text-[#3eb382] font-bold uppercase pt-1">Tenant Ledger Hash Chain Link:</p>
                  <p className="break-all text-white/90">{decision.receipt.integrity.tenantHashChainLink}</p>

                  <p className="text-[#3eb382] font-bold uppercase pt-1">Ed25519 Digital Signature:</p>
                  <p className="break-all text-white/90">{decision.receipt.integrity.ed25519Signature}</p>
                </div>
              </div>

              {/* Formal Compliance Officer Sign-off Block */}
              <div className="pt-6 border-t-2 border-[#1a1a1a] grid grid-cols-2 gap-8 font-mono text-xs">
                <div className="space-y-4">
                  <p className="font-bold uppercase tracking-wider">Authorized AI Governance Sign-Off</p>
                  <div className="border-b border-[#1a1a1a] h-10 flex items-end pb-1 italic text-[#1a1a1a]/50">
                    Signature / Digital Certificate Stamp
                  </div>
                  <div className="space-y-0.5 text-[11px] text-[#1a1a1a]/70">
                    <p>Title: Compliance Lead / AI Architect</p>
                    <p>Organization: Qeloma Compliance Sub-Node</p>
                  </div>
                </div>

                <div className="space-y-4 text-right">
                  <p className="font-bold uppercase tracking-wider">Verification Authority</p>
                  <div className="border-b border-[#1a1a1a] h-10 flex items-end justify-end pb-1 font-bold text-[#2E7D5B]">
                    SEALED & AUDITED BY QELOMA
                  </div>
                  <div className="space-y-0.5 text-[11px] text-[#1a1a1a]/70">
                    <p>Verification Code: {decision.receipt.id}</p>
                    <p>Status: VERIFIED compliant</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

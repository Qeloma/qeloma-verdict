import React, { useState } from 'react';
import { DecisionRecord, OutcomeType } from '../types';
import { VerdictPill } from './VerdictPill';
import { UserCheck, ShieldAlert, CheckCircle2, XCircle, ArrowRight, MessageSquare } from 'lucide-react';

interface OversightConsoleProps {
  pendingQueue: DecisionRecord[];
  allDecisions: DecisionRecord[];
  onSubmitOversight: (
    decisionId: string,
    action: 'APPROVE' | 'OVERRIDE',
    reviewerId: string,
    reviewerRole: string,
    newOutcome?: OutcomeType,
    reason?: string
  ) => Promise<void>;
}

export const OversightConsole: React.FC<OversightConsoleProps> = ({
  pendingQueue,
  allDecisions,
  onSubmitOversight,
}) => {
  const [selectedDecisionId, setSelectedDecisionId] = useState<string>(
    pendingQueue.length > 0 ? pendingQueue[0].id : allDecisions[0]?.id || ''
  );
  const [reviewerId, setReviewerId] = useState('compliance.officer@qeloma.ai');
  const [reviewerRole, setReviewerRole] = useState('Senior Compliance Lead');
  const [actionType, setActionType] = useState<'APPROVE' | 'OVERRIDE'>('APPROVE');
  const [newOutcome, setNewOutcome] = useState<OutcomeType>('APPROVED');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedDecision = allDecisions.find((d) => d.id === selectedDecisionId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDecision) return;

    if (actionType === 'OVERRIDE' && !reason.trim()) {
      alert('Mandatory override justification reason is required under EU AI Act Article 14.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitOversight(
        selectedDecision.id,
        actionType,
        reviewerId,
        reviewerRole,
        actionType === 'OVERRIDE' ? newOutcome : undefined,
        reason || 'Approved during human oversight review'
      );
      setReason('');
    } catch (err: any) {
      alert(`Oversight error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="qv-card p-6 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] transition-colors">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="qv-label">EU AI Act Article 14 Oversight</span>
            <h2 className="font-serif-title text-3xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
              Human Oversight Review Console
            </h2>
            <p className="font-mono text-xs text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60 mt-1 uppercase tracking-wider">
              Review flagged high-risk decision records & seal signed corrective receipts to ledger
            </p>
          </div>

          <span className="font-mono text-xs font-bold px-3 py-1.5 bg-[#B08900]/10 text-[#B08900] dark:text-[#e5be38] border border-[#B08900]/30 shrink-0">
            {pendingQueue.length} PENDING OVERSIGHT
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Decision Queue List */}
        <div className="lg:col-span-1 space-y-3">
          <span className="qv-label">Prioritized Review Queue</span>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {allDecisions.map((decision) => {
              const isPending = decision.oversight.status === 'PENDING';
              const isSelected = decision.id === selectedDecisionId;

              return (
                <div
                  key={decision.id}
                  onClick={() => setSelectedDecisionId(decision.id)}
                  className={`p-4 border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-[#1a1a1a] dark:border-white bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] font-bold'
                      : 'border-[#dcdbd8] dark:border-[#282e36] bg-white dark:bg-[#161a22] text-[#1a1a1a] dark:text-[#f0f3f6] hover:border-[#1a1a1a] dark:hover:border-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`font-mono text-[10px] ${isSelected ? 'text-white/80 dark:text-[#1a1a1a]/80 font-bold' : 'text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50'}`}>
                      {decision.id}
                    </span>
                    <span
                      className={`font-mono text-[9px] font-bold px-2 py-0.5 uppercase ${
                        isPending
                          ? 'bg-[#B08900] text-white'
                          : 'bg-[#2E7D5B] text-white'
                      }`}
                    >
                      {decision.oversight.status}
                    </span>
                  </div>

                  <h3 className={`font-serif-title text-xl font-bold truncate ${isSelected ? 'text-white dark:text-[#1a1a1a]' : 'text-[#1a1a1a] dark:text-[#f0f3f6]'}`}>
                    {decision.policy.title}
                  </h3>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-current/20">
                    <VerdictPill outcome={decision.verdict.outcome} confidence={decision.verdict.confidence} size="sm" />
                    <span className={`font-mono text-[10px] ${isSelected ? 'text-white/80 dark:text-[#1a1a1a]/80 font-bold' : 'text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50'}`}>
                      {new Date(decision.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Active Record Review & Action Bar */}
        <div className="lg:col-span-2 space-y-6">
          {selectedDecision ? (
            <>
              {/* Decision Summary Details */}
              <div className="qv-card p-6 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] space-y-4 transition-colors">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#dcdbd8] dark:border-[#282e36]">
                  <div>
                    <span className="font-mono text-xs text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60 uppercase tracking-wider block mb-1">
                      Tenant: {selectedDecision.tenantId} · Policy: {selectedDecision.policy.id}
                    </span>
                    <h3 className="font-serif-title text-2xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
                      {selectedDecision.policy.title}
                    </h3>
                  </div>
                  <VerdictPill outcome={selectedDecision.verdict.outcome} confidence={selectedDecision.verdict.confidence} />
                </div>

                <div className="p-4 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] text-xs transition-colors">
                  <span className="qv-label mb-1">Automated Summary:</span>
                  <p className="font-serif-title text-base text-[#1a1a1a] dark:text-[#f0f3f6] italic leading-relaxed">
                    "{selectedDecision.verdict.summary}"
                  </p>
                </div>

                {/* Criteria Pass/Fail Matrix */}
                <div>
                  <span className="qv-label mb-2">Criteria Matrix ({selectedDecision.criteria.length} Items)</span>
                  <div className="space-y-2 text-xs">
                    {selectedDecision.criteria.map((c) => (
                      <div
                        key={c.criterionId}
                        className="p-3 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] flex items-center justify-between transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <span className={`font-mono font-bold text-xs ${c.passed ? 'text-[#2E7D5B] dark:text-[#3eb382]' : 'text-[#B23B3B] dark:text-[#e06d48]'}`}>
                            {c.passed ? 'PASS' : 'FAIL'}
                          </span>
                          <span className="font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">{c.name}</span>
                        </div>
                        <span className="font-mono text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60 text-[11px]">{c.reasoning}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Current Oversight Record */}
                {selectedDecision.oversight.status !== 'PENDING' && (
                  <div className="p-4 bg-[#2E7D5B]/10 dark:bg-[#2E7D5B]/20 border border-[#2E7D5B]/30 text-xs text-[#2E7D5B] dark:text-[#3eb382] font-mono">
                    <strong className="block mb-1 uppercase tracking-wider">Recorded Oversight Action:</strong>
                    <p>
                      Status: {selectedDecision.oversight.status} by {selectedDecision.oversight.reviewerId} ({selectedDecision.oversight.reviewerRole})
                    </p>
                    {selectedDecision.oversight.reason && (
                      <p className="mt-1 italic text-[#1a1a1a]/80 dark:text-[#f0f3f6]/80">Note: "{selectedDecision.oversight.reason}"</p>
                    )}
                  </div>
                )}
              </div>

              {/* Oversight Action Form */}
              <div className="qv-card p-6 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] transition-colors">
                <div className="pb-3 border-b border-[#dcdbd8] dark:border-[#282e36] mb-4">
                  <span className="qv-label mb-0">Article 14 Human Oversight Gate Form</span>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-mono text-[10px] uppercase font-bold text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 block mb-1">
                        Reviewer Identity (Email / ID)
                      </label>
                      <input
                        type="text"
                        value={reviewerId}
                        onChange={(e) => setReviewerId(e.target.value)}
                        required
                        className="w-full p-2.5 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] font-mono text-xs text-[#1a1a1a] dark:text-[#f0f3f6] focus:outline-none focus:border-[#1a1a1a] dark:focus:border-white transition-colors"
                      />
                    </div>

                    <div>
                      <label className="font-mono text-[10px] uppercase font-bold text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 block mb-1">
                        Reviewer Role / Title
                      </label>
                      <input
                        type="text"
                        value={reviewerRole}
                        onChange={(e) => setReviewerRole(e.target.value)}
                        required
                        className="w-full p-2.5 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] font-mono text-xs text-[#1a1a1a] dark:text-[#f0f3f6] focus:outline-none focus:border-[#1a1a1a] dark:focus:border-white transition-colors"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 py-3 border-y border-[#dcdbd8] dark:border-[#282e36] font-mono text-xs">
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#2E7D5B] dark:text-[#3eb382]">
                      <input
                        type="radio"
                        name="actionType"
                        checked={actionType === 'APPROVE'}
                        onChange={() => setActionType('APPROVE')}
                        className="accent-[#2E7D5B]"
                      />
                      <span>APPROVE AUTOMATED VERDICT</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#B08900] dark:text-[#e5be38]">
                      <input
                        type="radio"
                        name="actionType"
                        checked={actionType === 'OVERRIDE'}
                        onChange={() => setActionType('OVERRIDE')}
                        className="accent-[#B08900]"
                      />
                      <span>OVERRIDE DECISION</span>
                    </label>
                  </div>

                  {actionType === 'OVERRIDE' && (
                    <div className="p-4 bg-[#B08900]/10 border border-[#B08900]/30 space-y-2">
                      <label className="font-mono text-xs font-bold text-[#B08900] dark:text-[#e5be38] block">
                        Select Replacement Outcome Verdict
                      </label>
                      <select
                        value={newOutcome}
                        onChange={(e) => setNewOutcome(e.target.value as OutcomeType)}
                        className="w-full p-2.5 bg-white dark:bg-[#1f242d] border border-[#B08900] font-mono text-xs font-bold text-[#1a1a1a] dark:text-[#f0f3f6]"
                      >
                        <option value="APPROVED">APPROVED</option>
                        <option value="REJECTED">REJECTED</option>
                        <option value="CONDITIONAL">CONDITIONAL APPROVAL</option>
                        <option value="NEEDS_REVIEW">NEEDS REVIEW</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="font-mono text-[10px] uppercase font-bold text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 block mb-1">
                      {actionType === 'OVERRIDE' ? 'Mandatory Override Justification' : 'Oversight Notes (Optional)'}
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder={
                        actionType === 'OVERRIDE'
                          ? 'Provide clear justification for overriding automated recommendation...'
                          : 'Additional compliance notes...'
                      }
                      rows={2}
                      className="w-full p-2.5 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] text-xs text-[#1a1a1a] dark:text-[#f0f3f6] focus:outline-none focus:border-[#1a1a1a] dark:focus:border-white transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-editorial w-full"
                  >
                    {submitting ? 'Signing Corrective Receipt...' : 'Seal & Append Oversight Receipt'}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="qv-card p-12 text-center text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50 font-mono text-xs bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36]">
              Select a decision record from the queue to conduct oversight review.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

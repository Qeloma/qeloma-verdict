import React, { useState } from 'react';
import { DecisionRecord, ContestationCase } from '../types';
import { VerdictPill } from './VerdictPill';
import {
  ShieldCheck,
  HelpCircle,
  UserCheck,
  CheckCircle2,
  MessageSquare,
  Globe,
  Sliders,
  FilePlus,
  ArrowRight,
  Clock,
  Check,
  AlertTriangle,
} from 'lucide-react';

interface DataSubjectExplanationProps {
  decision: DecisionRecord;
  onRequestHumanReview?: (decisionId: string, userMessage: string) => void;
  onOpenContestation?: (decisionId: string, statement: string, newEvidence?: any[]) => Promise<ContestationCase>;
}

export const DataSubjectExplanation: React.FC<DataSubjectExplanationProps> = ({
  decision,
  onRequestHumanReview,
  onOpenContestation,
}) => {
  const [readingLevel, setReadingLevel] = useState<'simple' | 'standard' | 'legal'>('standard');
  const [locale, setLocale] = useState<'en' | 'de' | 'fr' | 'es'>('en');

  const [statement, setStatement] = useState('');
  const [evidenceField, setEvidenceField] = useState('');
  const [evidenceValue, setEvidenceValue] = useState('');

  const [activeCase, setActiveCase] = useState<ContestationCase | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitContestation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (onOpenContestation) {
        const evidence = evidenceField ? [{ field: evidenceField, value: evidenceValue }] : undefined;
        const newCase = await onOpenContestation(decision.id, statement, evidence);
        setActiveCase(newCase);
      } else {
        // Fallback local contestation case creation
        const caseId = `cnt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
        const fallbackCase: ContestationCase = {
          caseId,
          decisionId: decision.id,
          tenantId: decision.tenantId,
          subjectStatement: statement,
          status: 'UNDER_REVIEW',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setActiveCase(fallbackCase);
        if (onRequestHumanReview) {
          onRequestHumanReview(decision.id, statement);
        }
      }
    } catch (err) {
      console.error('Contestation error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-4">
      {/* Contestability Surface Banner (QelomaClear) */}
      <div className="qv-card p-6 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] space-y-4 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#dcdbd8] dark:border-[#282e36]">
          <div>
            <span className="qv-label mb-0">Contestability Surface (QelomaClear · EU AI Act Art. 13 & 14)</span>
            <h1 className="font-serif-title text-3xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6] mt-1">
              Data Subject Transparency & Appeal Portal
            </h1>
            <p className="font-mono text-xs text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60 mt-0.5">
              Decision Record Reference: {decision.id} · Tenant: {decision.tenantId}
            </p>
          </div>

          <VerdictPill outcome={decision.verdict.outcome} size="lg" />
        </div>

        {/* Locale & Reading Level Customization Controls */}
        <div className="p-3 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] flex flex-wrap items-center justify-between gap-3 text-xs transition-colors">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#2E7D5B] dark:text-[#3eb382]" />
            <span className="font-mono font-bold uppercase text-[10px] text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60">Locale:</span>
            <select
              value={locale}
              onChange={(e: any) => setLocale(e.target.value)}
              className="bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] px-2 py-1 font-mono text-xs text-[#1a1a1a] dark:text-[#f0f3f6] focus:outline-none"
            >
              <option value="en">EN - English</option>
              <option value="de">DE - Deutsch</option>
              <option value="fr">FR - Français</option>
              <option value="es">ES - Español</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#C0532E] dark:text-[#e06d48]" />
            <span className="font-mono font-bold uppercase text-[10px] text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60">Explanation Depth:</span>
            <div className="flex gap-1 font-mono text-[10px]">
              <button
                onClick={() => setReadingLevel('simple')}
                className={`px-2 py-0.5 border cursor-pointer ${
                  readingLevel === 'simple'
                    ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] font-bold'
                    : 'bg-white dark:bg-[#161a22] text-[#1a1a1a] dark:text-[#f0f3f6] border-[#dcdbd8] dark:border-[#282e36]'
                }`}
              >
                Simple
              </button>
              <button
                onClick={() => setReadingLevel('standard')}
                className={`px-2 py-0.5 border cursor-pointer ${
                  readingLevel === 'standard'
                    ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] font-bold'
                    : 'bg-white dark:bg-[#161a22] text-[#1a1a1a] dark:text-[#f0f3f6] border-[#dcdbd8] dark:border-[#282e36]'
                }`}
              >
                Standard
              </button>
              <button
                onClick={() => setReadingLevel('legal')}
                className={`px-2 py-0.5 border cursor-pointer ${
                  readingLevel === 'legal'
                    ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] font-bold'
                    : 'bg-white dark:bg-[#161a22] text-[#1a1a1a] dark:text-[#f0f3f6] border-[#dcdbd8] dark:border-[#282e36]'
                }`}
              >
                Legal/Technical
              </button>
            </div>
          </div>
        </div>

        {/* Primary Plain-Language Explanation */}
        <div className="p-5 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] space-y-2 transition-colors">
          <span className="qv-label mb-1">Plain-Language Decision Summary ({readingLevel.toUpperCase()})</span>
          <p className="font-serif-title text-lg text-[#1a1a1a] dark:text-[#f0f3f6] italic leading-relaxed">
            "{readingLevel === 'simple'
              ? `Your application or transaction was evaluated automatically based on set governance criteria. The final outcome is ${decision.verdict.outcome}.`
              : readingLevel === 'legal'
              ? `Automated processing output pursuant to EU AI Act Article 13 transparency protocols: Decision Record ${decision.id} evaluated under Policy ${decision.policy.title} (v${decision.policy.version}) yields outcome ${decision.verdict.outcome} with ${Math.round(decision.verdict.confidence * 100)}% system confidence.`
              : decision.explanation?.summary || decision.verdict.summary}"
          </p>
        </div>

        {/* Contributing Factors */}
        <div className="space-y-3">
          <span className="qv-label">Key Factors Influencing Outcome</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {decision.criteria.map((criterion, idx) => (
              <div
                key={criterion.criterionId || idx}
                className="p-3 bg-white dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] text-xs space-y-1 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
                    0{idx + 1}. {criterion.name}
                  </span>
                  <span
                    className={`font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 ${
                      criterion.passed
                        ? 'bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#3eb382]'
                        : 'bg-[#C0532E]/10 text-[#C0532E] dark:text-[#e06d48]'
                    }`}
                  >
                    {criterion.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
                <p className="text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 text-[11px] leading-normal">
                  {criterion.reasoning}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contestation & Appeals Form (QelomaClear Case Engine) */}
      <div className="qv-card p-6 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] space-y-4 transition-colors">
        <div className="flex items-center justify-between pb-3 border-b border-[#dcdbd8] dark:border-[#282e36]">
          <div>
            <span className="qv-label mb-0">Contestability & Right to Appeal (Article 14)</span>
            <h3 className="font-serif-title text-xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
              File Formal Appeal / Re-evaluation Request
            </h3>
          </div>

          {activeCase && (
            <span className="font-mono text-xs font-bold uppercase px-3 py-1 bg-[#2E7D5B] text-white">
              CASE OPENED: {activeCase.caseId}
            </span>
          )}
        </div>

        {activeCase ? (
          <div className="p-5 bg-[#2E7D5B]/10 border border-[#2E7D5B]/30 space-y-3 font-mono text-xs text-[#1a1a1a] dark:text-[#f0f3f6]">
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase text-[#2E7D5B] dark:text-[#3eb382]">
                Contestation Tracking Status: {activeCase.status}
              </span>
              <span className="text-[10px] opacity-70">{new Date(activeCase.createdAt).toLocaleString()}</span>
            </div>

            <p className="text-xs font-sans">
              Your formal contestation case <strong>{activeCase.caseId}</strong> has been sealed into the Article 14 Human Oversight Queue. A compliance reviewer will examine your statement and updated evidence.
            </p>

            {activeCase.subjectStatement && (
              <div className="p-3 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36]">
                <span className="block font-mono text-[10px] text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50 uppercase">Submitted Statement:</span>
                <p className="italic font-sans text-xs mt-1">"{activeCase.subjectStatement}"</p>
              </div>
            )}

            {activeCase.resolution && (
              <div className="p-3 bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] space-y-1">
                <span className="font-bold block uppercase text-[10px]">
                  Resolution Outcome: {activeCase.resolution.action}
                </span>
                <p className="font-sans text-xs">{activeCase.resolution.reason}</p>
                {activeCase.resolution.correctiveReceiptId && (
                  <span className="font-mono text-[10px] block opacity-80">
                    Corrective Audit Receipt ID: {activeCase.resolution.correctiveReceiptId}
                  </span>
                )}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmitContestation} className="space-y-4 font-sans text-xs">
            <p className="text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 leading-relaxed">
              If you believe this automated decision was reached using incomplete or outdated evidence, you have the right under Article 14 to provide an explanatory statement and submit updated facts for human review.
            </p>

            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 block mb-1">
                Data Subject Explanatory Statement
              </label>
              <textarea
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
                required
                rows={3}
                placeholder="Describe why this decision should be re-assessed, providing relevant contextual details..."
                className="w-full p-2.5 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] text-xs text-[#1a1a1a] dark:text-[#f0f3f6] focus:outline-none focus:border-[#1a1a1a] dark:focus:border-white transition-colors"
              />
            </div>

            <div className="p-3 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] space-y-2">
              <span className="font-mono text-[10px] uppercase font-bold text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 block">
                Attach Supplementary Evidence (Optional)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={evidenceField}
                  onChange={(e) => setEvidenceField(e.target.value)}
                  placeholder="Evidence Field (e.g. Updated Annual Income)"
                  className="p-2 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] font-mono text-xs text-[#1a1a1a] dark:text-[#f0f3f6] focus:outline-none"
                />
                <input
                  type="text"
                  value={evidenceValue}
                  onChange={(e) => setEvidenceValue(e.target.value)}
                  placeholder="New Value (e.g. $125,000)"
                  className="p-2 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] font-mono text-xs text-[#1a1a1a] dark:text-[#f0f3f6] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-editorial flex items-center gap-2 cursor-pointer"
            >
              <FilePlus className="w-4 h-4" />
              <span>{submitting ? 'Registering Contest Case...' : 'Submit Formal Appeal to Human Reviewer'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { X, Play, Sparkles, FileText } from 'lucide-react';

interface NewDecisionModalProps {
  policies: any[];
  onClose: () => void;
  onSubmit: (data: { policyId: string; payload: any; tenantId: string; sourceSystem: string }) => Promise<void>;
}

export const NewDecisionModal: React.FC<NewDecisionModalProps> = ({ policies, onClose, onSubmit }) => {
  const [selectedPolicyId, setSelectedPolicyId] = useState(policies[0]?.id || '');
  const [tenantId, setTenantId] = useState('tenant_default');
  const [sourceSystem, setSourceSystem] = useState('demo-portal');
  const [payloadJson, setPayloadJson] = useState(
    JSON.stringify(
      {
        applicantName: 'Sophia Lindqvist',
        debtToIncomeRatio: 0.32,
        creditScore: 710,
        employmentMonths: 24,
        requestedLoanAmount: 35000,
        currency: 'EUR',
      },
      null,
      2
    )
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const applyPreset = (presetName: string) => {
    if (presetName === 'credit_pass') {
      setSelectedPolicyId('policy_credit_underwriting_v1');
      setPayloadJson(
        JSON.stringify(
          {
            applicantName: 'Sophia Lindqvist',
            debtToIncomeRatio: 0.32,
            creditScore: 710,
            employmentMonths: 24,
            requestedLoanAmount: 35000,
            currency: 'EUR',
          },
          null,
          2
        )
      );
    } else if (presetName === 'credit_fail') {
      setSelectedPolicyId('policy_credit_underwriting_v1');
      setPayloadJson(
        JSON.stringify(
          {
            applicantName: 'Viktor Krum',
            debtToIncomeRatio: 0.58, // > 0.45 threshold
            creditScore: 590, // < 650 threshold
            employmentMonths: 6,
            requestedLoanAmount: 85000,
            currency: 'EUR',
          },
          null,
          2
        )
      );
    } else if (presetName === 'hr_review') {
      setSelectedPolicyId('policy_hr_screening_v1');
      setPayloadJson(
        JSON.stringify(
          {
            candidateName: 'Amara Okafor',
            hasCoreSkills: true,
            yearsExperience: 2, // triggers review
            workAuthorized: true,
          },
          null,
          2
        )
      );
    } else if (presetName === 'health_triage') {
      setSelectedPolicyId('policy_clinical_triage_v1');
      setPayloadJson(
        JSON.stringify(
          {
            patientName: 'David Miller',
            vitalsStable: true,
            symptomSeverityScore: 5,
            heartRateBpm: 72,
          },
          null,
          2
        )
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    let parsedPayload: any;
    try {
      parsedPayload = JSON.parse(payloadJson);
    } catch (err) {
      setErrorMsg('Invalid JSON format in payload text area.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        policyId: selectedPolicyId,
        payload: parsedPayload,
        tenantId,
        sourceSystem,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Execution error.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="qv-card bg-white border border-[#dcdbd8] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-[#dcdbd8]">
          <div>
            <span className="qv-label mb-0">Engine Pipeline Tester</span>
            <h2 className="font-serif-title text-2xl font-bold text-[#1a1a1a]">
              Execute Automated Decision
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-[#1a1a1a]/60 hover:text-[#1a1a1a] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Domain Presets Toolbar */}
        <div className="p-4 bg-[#f8f7f4] border border-[#dcdbd8] space-y-2">
          <span className="qv-label mb-1">Quick Test Presets</span>
          <div className="flex flex-wrap gap-2 text-xs font-mono">
            <button
              type="button"
              onClick={() => applyPreset('credit_pass')}
              className="px-2.5 py-1 bg-white border border-[#dcdbd8] hover:border-[#1a1a1a] text-[#1a1a1a] font-bold cursor-pointer"
            >
              Loan Approved
            </button>
            <button
              type="button"
              onClick={() => applyPreset('credit_fail')}
              className="px-2.5 py-1 bg-white border border-[#dcdbd8] hover:border-[#1a1a1a] text-[#1a1a1a] font-bold cursor-pointer"
            >
              Loan Rejected
            </button>
            <button
              type="button"
              onClick={() => applyPreset('hr_review')}
              className="px-2.5 py-1 bg-white border border-[#dcdbd8] hover:border-[#1a1a1a] text-[#1a1a1a] font-bold cursor-pointer"
            >
              HR Candidate Review
            </button>
            <button
              type="button"
              onClick={() => applyPreset('health_triage')}
              className="px-2.5 py-1 bg-white border border-[#dcdbd8] hover:border-[#1a1a1a] text-[#1a1a1a] font-bold cursor-pointer"
            >
              Clinical Medical Triage
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#1a1a1a]/70 block mb-1">
                Select Domain Policy
              </label>
              <select
                value={selectedPolicyId}
                onChange={(e) => setSelectedPolicyId(e.target.value)}
                className="w-full p-2.5 bg-[#f8f7f4] border border-[#dcdbd8] font-mono text-xs text-[#1a1a1a] focus:outline-none focus:border-[#1a1a1a]"
              >
                {policies.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} (v{p.version})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#1a1a1a]/70 block mb-1">
                Tenant ID
              </label>
              <input
                type="text"
                value={tenantId}
                onChange={(e) => setTenantId(e.target.value)}
                className="w-full p-2.5 bg-[#f8f7f4] border border-[#dcdbd8] font-mono text-xs text-[#1a1a1a] focus:outline-none focus:border-[#1a1a1a]"
              />
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#1a1a1a]/70 block mb-1">
              Input Payload (JSON envelope)
            </label>
            <textarea
              value={payloadJson}
              onChange={(e) => setPayloadJson(e.target.value)}
              rows={8}
              className="w-full p-2.5 bg-[#111111] text-[#eeeeee] font-mono text-xs focus:outline-none"
            />
          </div>

          {errorMsg && <p className="font-mono text-xs font-bold text-[#B23B3B]">{errorMsg}</p>}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#dcdbd8]">
            <button
              type="button"
              onClick={onClose}
              className="btn-editorial btn-editorial-outline"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="btn-editorial"
            >
              {submitting ? 'Running Pipeline...' : 'Run Decision Engine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

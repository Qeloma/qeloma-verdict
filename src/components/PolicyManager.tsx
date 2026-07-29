import React, { useState } from 'react';
import { DecisionRecord } from '../types';
import { FileCode, Tag, Sliders, Shield, Layers } from 'lucide-react';

interface PolicyManagerProps {
  policies: any[];
  onCreatePolicy?: (policy: any) => void;
}

export const PolicyManagerView: React.FC<PolicyManagerProps> = ({ policies }) => {
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>(policies[0]?.id || '');
  const selectedPolicy = policies.find((p) => p.id === selectedPolicyId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="qv-card p-6 bg-white border border-[#dcdbd8]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="qv-label">Engine Configuration</span>
            <h1 className="font-serif-title text-3xl font-bold text-[#1a1a1a]">
              Versioned Decision Policies
            </h1>
            <p className="font-mono text-xs text-[#1a1a1a]/60 mt-1 uppercase tracking-wider">
              Policies define evaluation criteria, expressions, weights & EU AI Act Article 14 gates as structured data
            </p>
          </div>

          <FileCode className="w-8 h-8 text-[#1a1a1a] shrink-0" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Policy List */}
        <div className="lg:col-span-1 space-y-3">
          <span className="qv-label">Registered Domain Policies</span>

          <div className="space-y-2">
            {policies.map((policy) => {
              const isSelected = policy.id === selectedPolicyId;
              return (
                <div
                  key={policy.id}
                  onClick={() => setSelectedPolicyId(policy.id)}
                  className={`p-4 border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-[#1a1a1a] bg-[#1a1a1a] text-white'
                      : 'border-[#dcdbd8] bg-white text-[#1a1a1a] hover:border-[#1a1a1a]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`font-mono text-[10px] ${isSelected ? 'text-white/70' : 'text-[#1a1a1a]/50'}`}
                    >
                      v{policy.version}
                    </span>
                    <span className={`font-mono text-[9px] font-bold px-2 py-0.5 uppercase ${isSelected ? 'bg-white text-[#1a1a1a]' : 'bg-[#1a1a1a] text-white'}`}>
                      {policy.domain}
                    </span>
                  </div>

                  <h3 className={`font-serif-title text-xl font-bold truncate ${isSelected ? 'text-white' : 'text-[#1a1a1a]'}`}>
                    {policy.title}
                  </h3>

                  <p className={`font-mono text-[10px] mt-1 truncate ${isSelected ? 'text-white/60' : 'text-[#1a1a1a]/50'}`}>
                    ID: {policy.id}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Policy Content */}
        <div className="lg:col-span-2">
          {selectedPolicy ? (
            <div className="qv-card p-6 bg-white border border-[#dcdbd8] space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#dcdbd8]">
                <div>
                  <span className="font-mono text-xs text-[#1a1a1a]/60 uppercase tracking-wider block mb-1">
                    ID: {selectedPolicy.id} · Domain: {selectedPolicy.domain}
                  </span>
                  <h2 className="font-serif-title text-2xl font-bold text-[#1a1a1a]">{selectedPolicy.title}</h2>
                </div>

                <div className="text-right">
                  <span className="font-mono text-xs bg-[#1a1a1a] text-white px-2.5 py-1 font-bold">
                    v{selectedPolicy.version}
                  </span>
                  <span className="text-[10px] block text-[#1a1a1a]/50 mt-1 font-mono">
                    SHA-256: {selectedPolicy.sha256?.substring(0, 10)}...
                  </span>
                </div>
              </div>

              {/* Oversight Gate Configuration */}
              <div className="p-4 bg-[#f8f7f4] border border-[#dcdbd8] text-xs space-y-2">
                <span className="qv-label mb-1">Article 14 Oversight Gate Configuration</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
                  <div>
                    <span className="text-[#1a1a1a]/50 block text-[10px] uppercase">Gate Mode</span>
                    <strong className="text-[#1a1a1a] uppercase">{selectedPolicy.oversight.mode}</strong>
                  </div>
                  <div>
                    <span className="text-[#1a1a1a]/50 block text-[10px] uppercase">Min Confidence Gate</span>
                    <strong className="text-[#1a1a1a]">
                      {selectedPolicy.oversight.triggerConfidenceBelow
                        ? `${selectedPolicy.oversight.triggerConfidenceBelow * 100}%`
                        : 'None'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#1a1a1a]/50 block text-[10px] uppercase">Trigger Outcomes</span>
                    <strong className="text-[#1a1a1a]">
                      {selectedPolicy.oversight.triggerOnOutcomes?.join(', ') || 'None'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Policy Criteria Array */}
              <div>
                <span className="qv-label mb-3">Evaluation Criteria Rules ({selectedPolicy.criteria.length})</span>

                <div className="space-y-3">
                  {selectedPolicy.criteria.map((c: any) => (
                    <div key={c.id} className="p-4 bg-white border border-[#dcdbd8] space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#1a1a1a] text-sm">{c.name}</span>
                        <div className="flex items-center gap-2">
                          {c.mandatory && (
                            <span className="px-2 py-0.5 bg-[#B23B3B] text-white font-mono text-[9px] uppercase font-bold">
                              Mandatory
                            </span>
                          )}
                          <span className="font-mono bg-[#f8f7f4] border border-[#dcdbd8] px-2 py-0.5 text-[#1a1a1a]">
                            Weight: {c.weight}
                          </span>
                        </div>
                      </div>

                      <p className="text-[#1a1a1a]/80 leading-relaxed">{c.description}</p>

                      <div className="p-2.5 bg-[#111111] text-[#eeeeee] font-mono text-[11px]">
                        Expr: {c.expr}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="qv-card p-12 text-center text-[#1a1a1a]/50 font-mono text-xs bg-white border border-[#dcdbd8]">
              Select a policy to inspect its versioned data structure.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

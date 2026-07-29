import React from 'react';
import { EvidenceItem as EvidenceType } from '../types';
import { FileText, Cpu, HelpCircle } from 'lucide-react';

interface EvidenceItemProps {
  evidence: EvidenceType;
}

export const EvidenceItem: React.FC<EvidenceItemProps> = ({ evidence }) => {
  return (
    <div className="p-4 border border-[#dcdbd8] bg-[#f8f7f4]">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#1a1a1a]">
          <FileText className="w-3.5 h-3.5 text-[#2E7D5B]" />
          <span>{evidence.field}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 bg-white text-[#1a1a1a] border border-[#dcdbd8]">
            {evidence.source}
          </span>
          <span className="text-xs font-mono font-bold text-[#2E7D5B]">
            {Math.round(evidence.confidence * 100)}% CONF
          </span>
        </div>
      </div>

      <div className="text-sm font-bold text-[#1a1a1a] bg-white p-2.5 border border-[#dcdbd8] font-mono mb-2">
        {typeof evidence.value === 'object' ? JSON.stringify(evidence.value) : String(evidence.value)}
      </div>

      {evidence.notes && (
        <p className="text-xs text-[#1a1a1a]/60 italic flex items-center gap-1">
          <HelpCircle className="w-3 h-3 text-[#1a1a1a]/40 shrink-0" />
          <span>{evidence.notes}</span>
        </p>
      )}
    </div>
  );
};

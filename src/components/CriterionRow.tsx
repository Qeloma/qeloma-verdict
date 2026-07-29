import React from 'react';
import { CriterionResult } from '../types';
import { CheckCircle, XCircle, Tag } from 'lucide-react';

interface CriterionRowProps {
  criterion: CriterionResult;
  mandatory?: boolean;
}

export const CriterionRow: React.FC<CriterionRowProps> = ({ criterion, mandatory }) => {
  return (
    <div className="py-4 border-b border-[#eee] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
      <div className="max-w-[70%]">
        <div className="flex items-center gap-2 mb-1">
          <p className="font-bold text-sm text-[#1a1a1a]">{criterion.name}</p>
          {mandatory && (
            <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-[#B23B3B]/10 text-[#B23B3B] uppercase tracking-wider">
              Mandatory
            </span>
          )}
        </div>
        <p className="text-xs text-[#1a1a1a]/70 leading-relaxed mb-1">{criterion.reasoning}</p>
        <div className="flex items-center gap-2 font-mono text-[10px] text-[#1a1a1a]/50">
          <Tag className="w-3 h-3 text-[#1a1a1a]/40" />
          <span>Source: {criterion.source}</span>
          {criterion.evidenceRefIds?.length > 0 && (
            <span>· Evidence: {criterion.evidenceRefIds.join(', ')}</span>
          )}
        </div>
      </div>

      <div className="text-right shrink-0">
        <p className={`font-mono font-bold text-xs ${criterion.passed ? 'text-[#2E7D5B]' : 'text-[#B23B3B]'}`}>
          {criterion.passed ? 'PASSED' : 'FAILED'}
        </p>
        <p className="font-mono text-[10px] text-[#1a1a1a]/50 mt-0.5">
          Weight {criterion.weight} · Score {Math.round(criterion.score * 100)}%
        </p>
      </div>
    </div>
  );
};

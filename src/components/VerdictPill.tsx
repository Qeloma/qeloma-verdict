import React from 'react';
import { OutcomeType } from '../types';
import { CheckCircle2, XCircle, AlertTriangle, Clock } from 'lucide-react';

interface VerdictPillProps {
  outcome: OutcomeType;
  confidence?: number;
  size?: 'sm' | 'md' | 'lg';
}

export const VerdictPill: React.FC<VerdictPillProps> = ({ outcome, confidence, size = 'md' }) => {
  let bg = 'bg-[#f8f7f4] text-[#1a1a1a] border-[#dcdbd8]';
  let icon = <Clock className="w-4 h-4 text-[#1a1a1a]/60" />;
  let label = 'UNKNOWN';

  switch (outcome) {
    case 'APPROVED':
      bg = 'bg-[#2E7D5B]/10 text-[#2E7D5B] border-[#2E7D5B]/30';
      icon = <CheckCircle2 className="w-4 h-4 text-[#2E7D5B] shrink-0" />;
      label = 'APPROVED';
      break;
    case 'REJECTED':
      bg = 'bg-[#B23B3B]/10 text-[#B23B3B] border-[#B23B3B]/30';
      icon = <XCircle className="w-4 h-4 text-[#B23B3B] shrink-0" />;
      label = 'REJECTED';
      break;
    case 'NEEDS_REVIEW':
      bg = 'bg-[#B08900]/10 text-[#B08900] border-[#B08900]/30';
      icon = <AlertTriangle className="w-4 h-4 text-[#B08900] shrink-0" />;
      label = 'NEEDS HUMAN REVIEW';
      break;
    case 'CONDITIONAL':
      bg = 'bg-blue-500/10 text-blue-700 border-blue-500/30';
      icon = <Clock className="w-4 h-4 text-blue-700 shrink-0" />;
      label = 'CONDITIONAL APPROVAL';
      break;
  }

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[10px] gap-1',
    md: 'px-3 py-1 text-xs font-mono font-bold gap-2',
    lg: 'px-4 py-1.5 text-xs font-mono font-bold gap-2',
  }[size];

  return (
    <span className={`inline-flex items-center uppercase tracking-wider border ${bg} ${sizeClasses}`}>
      {icon}
      <span>{label}</span>
      {confidence !== undefined && (
        <span className="opacity-90 font-mono text-[10px] bg-black/5 px-1.5 py-0.5 ml-1">
          {Math.round(confidence * 100)}%
        </span>
      )}
    </span>
  );
};

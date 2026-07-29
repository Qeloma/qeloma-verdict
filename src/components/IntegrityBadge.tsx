import React, { useState } from 'react';
import { ReceiptIntegrity } from '../types';
import { ShieldCheck, ShieldAlert, Copy, Check, Lock } from 'lucide-react';

interface IntegrityBadgeProps {
  integrity: ReceiptIntegrity;
  isVerified?: boolean;
  onVerifyClick?: () => void;
}

export const IntegrityBadge: React.FC<IntegrityBadgeProps> = ({
  integrity,
  isVerified = true,
  onVerifyClick,
}) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const truncate = (str: string, length: number = 10) => {
    if (!str) return '';
    if (str.length <= length * 2) return str;
    return `${str.substring(0, length)}...${str.substring(str.length - length)}`;
  };

  return (
    <div className="qv-card p-6 bg-white border border-[#dcdbd8]">
      <div className="flex items-center justify-between pb-3 border-b border-[#dcdbd8] mb-4">
        <span className="qv-label mb-0">Evidence Receipt & Integrity Seals</span>
        {isVerified ? (
          <span className="font-mono text-[10px] uppercase font-bold text-[#2E7D5B] bg-[#2E7D5B]/10 px-2 py-0.5">
            VERIFIED RECEIPT
          </span>
        ) : (
          <span className="font-mono text-[10px] uppercase font-bold text-[#B23B3B] bg-[#B23B3B]/10 px-2 py-0.5">
            INTEGRITY WARNING
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs">
        <div className="bg-[#111111] text-[#888888] p-4">
          <strong className="text-[#eeeeee] block mb-1 uppercase font-mono text-[10px] tracking-wider">
            SHA-256 HASH
          </strong>
          <div className="flex items-center justify-between gap-1 text-[#eee]">
            <span className="truncate">{truncate(integrity.hash, 12)}</span>
            <button
              onClick={() => copyToClipboard(integrity.hash)}
              className="text-[#888] hover:text-white cursor-pointer"
              title="Copy Full Hash"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#2E7D5B]" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <div className="bg-[#111111] text-[#888888] p-4">
          <strong className="text-[#eeeeee] block mb-1 uppercase font-mono text-[10px] tracking-wider">
            ED25519 SIGNATURE ({integrity.keyId})
          </strong>
          <span className="text-[#eee] truncate block">{truncate(integrity.signature, 12)}</span>
        </div>

        <div className="bg-[#111111] text-[#888888] p-4">
          <strong className="text-[#eeeeee] block mb-1 uppercase font-mono text-[10px] tracking-wider">
            H-CHAIN PREV HASH
          </strong>
          <span className="text-[#eee] truncate block">{truncate(integrity.prevHash, 12)}</span>
        </div>
      </div>

      {onVerifyClick && (
        <button
          onClick={onVerifyClick}
          className="btn-editorial btn-editorial-outline w-full mt-4"
        >
          Run Deep Audit Diagnostics
        </button>
      )}
    </div>
  );
};

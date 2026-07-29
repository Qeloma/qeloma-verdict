import React, { useState } from 'react';
import { QelomaLogo } from './QelomaLogo';
import {
  ExternalLink,
  ShieldCheck,
  FileText,
  Sliders,
  Check,
  Copy,
  ArrowRight,
  Sparkles,
  Layers,
  Award,
  BookOpen,
  Cpu,
  Lock,
  UserCheck,
} from 'lucide-react';

interface QelomaHubProps {
  onNavigate: (surface: any) => void;
  onOpenAmbassador: () => void;
}

export const QelomaHub: React.FC<QelomaHubProps> = ({ onNavigate, onOpenAmbassador }) => {
  const [copiedTag, setCopiedTag] = useState<string | null>(null);

  const tags = [
    'EU_AI_ACT_COMPLIANT',
    'ED25519_SIGNED',
    'CANONICAL_HASH_CHAIN',
    'HUMAN_IN_THE_LOOP_ART14',
    'DATA_NOT_CODE',
    'REASONING_RECEIPTS',
    'ARTICLE_12_13_14',
    'QELOMA_SUITE_V1',
  ];

  const handleCopyTag = (tag: string) => {
    navigator.clipboard.writeText(`#${tag}`);
    setCopiedTag(tag);
    setTimeout(() => setCopiedTag(null), 2000);
  };

  return (
    <div className="space-y-10 py-2">
      {/* Hero Section */}
      <div className="qv-card bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] p-8 sm:p-12 relative overflow-hidden transition-colors">
        <div className="max-w-3xl space-y-6 relative z-10">
          <QelomaLogo appName="Master" size="lg" showTagline />

          <h1 className="font-serif-title text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6] leading-tight">
            Tools for how modern teams build with AI & Governance.
          </h1>

          <p className="font-sans text-base sm:text-lg text-[#1a1a1a]/80 dark:text-[#f0f3f6]/80 leading-relaxed max-w-2xl">
            Qeloma is an integrated suite of purpose-built tools for modern software engineering teams.
            From capability-driven document understanding in <strong className="text-[#C0532E] dark:text-[#e06d48] font-semibold">QelomaLens</strong> to immutable reasoning receipts in <strong className="text-[#2E7D5B] dark:text-[#3eb382] font-semibold">QelomaVerdict</strong> — ship high-stakes AI with total transparency.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('record')}
              className="btn-editorial flex items-center gap-2 cursor-pointer"
            >
              <span>Launch QelomaVerdict Engine</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="https://qelomalens.ai.studio/"
              target="_blank"
              rel="noreferrer"
              className="btn-editorial btn-editorial-outline flex items-center gap-2 cursor-pointer"
            >
              <span>Explore QelomaLens AI Studio</span>
              <ExternalLink className="w-4 h-4 text-[#C0532E] dark:text-[#e06d48]" />
            </a>

            <button
              onClick={onOpenAmbassador}
              className="px-4 py-2 bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#333] dark:hover:bg-white transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-400 dark:text-amber-500" />
              <span>Brand Ambassador Console</span>
            </button>
          </div>
        </div>

        {/* Decorative Watermark SVG */}
        <div className="absolute -right-12 -bottom-12 opacity-5 dark:opacity-10 pointer-events-none hidden md:block">
          <QelomaLogo appName="Master" size="xl" variant="icon-only" />
        </div>
      </div>

      {/* Ecosystem Product Suite Switcher Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#dcdbd8] dark:border-[#282e36]">
          <span className="qv-label mb-0">The Qeloma Product Suite Ecosystem</span>
          <span className="font-mono text-xs text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50 uppercase tracking-wider">
            4 Core Products · Interoperable Architecture
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Product 1: QelomaVerdict */}
          <div className="qv-card p-6 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] flex flex-col justify-between hover:border-[#1a1a1a] dark:hover:border-white transition-all">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <QelomaLogo appName="Verdict" size="sm" />
                <span className="font-mono text-[10px] uppercase font-bold px-2 py-0.5 bg-[#2E7D5B]/10 dark:bg-[#2E7D5B]/20 text-[#2E7D5B] dark:text-[#3eb382] border border-[#2E7D5B]/30">
                  ACTIVE APP
                </span>
              </div>
              <h3 className="font-serif-title text-2xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
                QelomaVerdict
              </h3>
              <p className="text-xs text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 leading-relaxed font-sans">
                Embeddable decision + reasoning-receipt engine providing the infrastructure EU AI Act Articles 12–14 require. SHA-256 hash chains, Ed25519 signatures, Article 14 oversight gates, exportable evidence packs.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-[#dcdbd8] dark:border-[#282e36] flex items-center justify-between">
              <span className="font-mono text-[10px] text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50 uppercase">
                Compliance & Decisioning
              </span>
              <button
                onClick={() => onNavigate('record')}
                className="font-mono text-xs font-bold text-[#2E7D5B] dark:text-[#3eb382] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Open Verdict Engine</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Product 2: QelomaLens */}
          <div className="qv-card p-6 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] flex flex-col justify-between hover:border-[#1a1a1a] dark:hover:border-white transition-all">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <QelomaLogo appName="Lens" size="sm" />
                <span className="font-mono text-[10px] uppercase font-bold px-2 py-0.5 bg-[#C0532E]/10 dark:bg-[#C0532E]/20 text-[#C0532E] dark:text-[#e06d48] border border-[#C0532E]/30">
                  qelomalens.ai.studio
                </span>
              </div>
              <h3 className="font-serif-title text-2xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
                QelomaLens
              </h3>
              <p className="text-xs text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 leading-relaxed font-sans">
                Universal, capability-driven AI document understanding service. Transforms complex PDFs, DOCX contracts, PNG/JPG images, and text clauses into structured insights, executive summaries, and risk verdicts.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-[#dcdbd8] dark:border-[#282e36] flex items-center justify-between">
              <span className="font-mono text-[10px] text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50 uppercase">
                Document & Contract Intelligence
              </span>
              <a
                href="https://qelomalens.ai.studio/"
                target="_blank"
                rel="noreferrer"
                className="font-mono text-xs font-bold text-[#C0532E] dark:text-[#e06d48] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Visit qelomalens.ai.studio</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Product 3: QelomaFlow */}
          <div className="qv-card p-6 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] flex flex-col justify-between hover:border-[#1a1a1a] dark:hover:border-white transition-all">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <QelomaLogo appName="Flow" size="sm" />
                <span className="font-mono text-[10px] uppercase font-bold px-2 py-0.5 bg-blue-500/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 border border-blue-500/30">
                  PIPELINE ORCHESTRATOR
                </span>
              </div>
              <h3 className="font-serif-title text-2xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
                QelomaFlow
              </h3>
              <p className="text-xs text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 leading-relaxed font-sans">
                Event-driven agentic workflow orchestrator connecting AI capability outputs directly into deterministic policy evaluation matrices and real-time human-in-the-loop triggers.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-[#dcdbd8] dark:border-[#282e36] flex items-center justify-between">
              <span className="font-mono text-[10px] text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50 uppercase">
                Workflow & Pipeline Automation
              </span>
              <button
                onClick={() => onNavigate('policies')}
                className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View Engine Policies</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Product 4: QelomaVault */}
          <div className="qv-card p-6 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] flex flex-col justify-between hover:border-[#1a1a1a] dark:hover:border-white transition-all">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <QelomaLogo appName="Vault" size="sm" />
                <span className="font-mono text-[10px] uppercase font-bold px-2 py-0.5 bg-[#B08900]/10 dark:bg-[#B08900]/20 text-[#B08900] dark:text-[#e5b324] border border-[#B08900]/30">
                  CRYPTOGRAPHIC VAULT
                </span>
              </div>
              <h3 className="font-serif-title text-2xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
                QelomaVault
              </h3>
              <p className="text-xs text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 leading-relaxed font-sans">
                Enterprise multi-tenant cryptographic audit ledger. Stores immutable reasoning receipts with SHA-256 hash chaining, Ed25519 verification, and exportable compliance evidence packs.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-[#dcdbd8] dark:border-[#282e36] flex items-center justify-between">
              <span className="font-mono text-[10px] text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50 uppercase">
                Audit Ledger & Storage
              </span>
              <button
                onClick={() => onNavigate('verifier')}
                className="font-mono text-xs font-bold text-[#B08900] dark:text-[#e5b324] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Open Audit Ledger</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Marketing Skill Cards Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#dcdbd8] dark:border-[#282e36]">
          <span className="qv-label mb-0">Core Engineering Skill Cards</span>
          <span className="font-mono text-xs text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50 uppercase tracking-wider">
            Key Architectural Capabilities
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] space-y-3 transition-colors">
            <div className="w-8 h-8 bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] flex items-center justify-center font-mono font-bold text-xs">
              01
            </div>
            <h4 className="font-serif-title text-xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
              Data, Not Code Policies
            </h4>
            <p className="text-xs text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 leading-relaxed">
              Versioned policy schemas contain all criteria rules, weightings, expressions, and oversight rules. Zero vertical business logic inside application code.
            </p>
          </div>

          <div className="p-6 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] space-y-3 transition-colors">
            <div className="w-8 h-8 bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] flex items-center justify-center font-mono font-bold text-xs">
              02
            </div>
            <h4 className="font-serif-title text-xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
              Reasoning Receipts & Hashing
            </h4>
            <p className="text-xs text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 leading-relaxed">
              Every decision produces a cryptographically sealed reasoning receipt. Features canonical SHA-256 payload hashing, hash-chain links, and Ed25519 tenant signatures.
            </p>
          </div>

          <div className="p-6 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] space-y-3 transition-colors">
            <div className="w-8 h-8 bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] flex items-center justify-center font-mono font-bold text-xs">
              03
            </div>
            <h4 className="font-serif-title text-xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
              Article 14 Human Oversight
            </h4>
            <p className="text-xs text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 leading-relaxed">
              Automatic triggers flag high-risk or low-confidence decisions for mandatory human oversight. Human reviewers sign corrective receipts directly into the audit chain.
            </p>
          </div>

          <div className="p-6 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] space-y-3 transition-colors">
            <div className="w-8 h-8 bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] flex items-center justify-center font-mono font-bold text-xs">
              04
            </div>
            <h4 className="font-serif-title text-xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
              Article 13 Transparency
            </h4>
            <p className="text-xs text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 leading-relaxed">
              Data subject portal provides human-readable explanations of decision factors, plain-language summaries, and a one-click formal appeal request mechanism.
            </p>
          </div>

          <div className="p-6 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] space-y-3 transition-colors">
            <div className="w-8 h-8 bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] flex items-center justify-center font-mono font-bold text-xs">
              05
            </div>
            <h4 className="font-serif-title text-xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
              Capability Plugin Architecture
            </h4>
            <p className="text-xs text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 leading-relaxed">
              Self-describing capability plugins execute specialized extraction, scoring, reasoning, and explanation passes with automatic rules fallback.
            </p>
          </div>

          <div className="p-6 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] space-y-3 transition-colors">
            <div className="w-8 h-8 bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] flex items-center justify-center font-mono font-bold text-xs">
              06
            </div>
            <h4 className="font-serif-title text-xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
              Client-Side Audit Verification
            </h4>
            <p className="text-xs text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 leading-relaxed">
              Auditors or regulators can re-compute canonical SHA-256 hashes and verify Ed25519 signatures independently using public keys without trusting server runtime state.
            </p>
          </div>
        </div>
      </div>

      {/* Marketing Tags & Badges Gallery */}
      <div className="qv-card p-6 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36]">
        <div className="pb-3 border-b border-[#dcdbd8] dark:border-[#282e36] mb-4 flex items-center justify-between">
          <span className="qv-label mb-0">Ecosystem Marketing Tags & Embeddable Badges</span>
          <span className="font-mono text-xs text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50 uppercase">Click tag to copy</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <button
              key={tag}
              onClick={() => handleCopyTag(tag)}
              className="px-3 py-1.5 bg-[#f8f7f4] dark:bg-[#1f242d] text-[#1a1a1a] dark:text-[#f0f3f6] hover:bg-[#1a1a1a] hover:text-white dark:hover:bg-white dark:hover:text-[#1a1a1a] border border-[#dcdbd8] dark:border-[#282e36] font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>#{tag}</span>
              {copiedTag === tag ? (
                <Check className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#3eb382]" />
              ) : (
                <Copy className="w-3 h-3 opacity-40" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { QelomaLogo } from './QelomaLogo';
import {
  Award,
  Copy,
  Check,
  Download,
  Share2,
  FileText,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  Code,
  Megaphone,
  UserCheck,
} from 'lucide-react';

export const BrandAmbassadorConsole: React.FC = () => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [selectedPitch, setSelectedPitch] = useState<'30sec' | 'counsel' | 'cto'>('30sec');

  const copyToClipboard = (text: string, sectionId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionId);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const rawSvgCode = `<svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="2" y="2" width="44" height="44" rx="6" fill="#1a1a1a" />
  <circle cx="24" cy="22" r="14" stroke="#ffffff" stroke-width="2.5" stroke-opacity="0.25" />
  <circle cx="24" cy="22" r="10" stroke="#ffffff" stroke-width="3.5" />
  <circle cx="24" cy="22" r="4" fill="#C0532E" />
  <path d="M30 28L39 37M34 32L41 39" stroke="#ffffff" stroke-width="3.5" stroke-linecap="square" />
  <rect x="6" y="6" width="4" height="4" fill="#C0532E" />
</svg>`;

  const pitchDecks = {
    '30sec': {
      title: '30-Second Universal Elevator Pitch',
      audience: 'General Tech & Product Leaders',
      text: `Qeloma turns black-box AI into transparent, audit-ready pipelines — the infrastructure high-risk deployments need for EU AI Act Articles 12–14. From document reasoning in QelomaLens to immutable reasoning receipts in QelomaVerdict, Qeloma turns AI models into transparent, audit-ready engineering pipelines.`,
    },
    counsel: {
      title: 'Legal Counsel & EU AI Act Compliance Pitch',
      audience: 'Chief Legal Officers, General Counsel, Regulatory Officers',
      text: `QelomaVerdict gives you the infrastructure Articles 12–14 require: every decision sealed into an immutable SHA-256 hash chain with Ed25519 signatures, a built-in human-review console (Art. 14) and a data-subject explanation portal (Art. 13). Counsel gets verifiable, audit-ready evidence packs on demand — a compliance burden turned into a one-click export.`,
    },
    cto: {
      title: 'CTO & Engineering Architecture Pitch',
      audience: 'CTOs, VP of Engineering, AI Tech Leads',
      text: `Verdict is model-agnostic by design: one OpenAI-compatible provider interface runs Gemini, OpenAI, Azure, or your self-hosted model as a config swap. Every receipt records exactly which model decided — so even switching providers is part of the audit trail, not a blind spot. Qeloma establishes a strict 'Data, Not Code' policy architecture with self-describing capability plugins.`,
    },
  };

  const embedBadgeHtml = `<a href="https://qelomalens.ai.studio/" target="_blank" rel="noopener noreferrer">
  <img src="https://qelomalens.ai.studio/badges/verified_qeloma_verdict.svg" alt="Verified by QelomaVerdict" width="180" height="36" />
</a>`;

  return (
    <div className="space-y-8 py-2">
      {/* Brand Ambassador Profile Banner */}
      <div className="qv-card bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] p-6 sm:p-8 transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#dcdbd8] dark:border-[#282e36]">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] flex items-center justify-center font-serif-title text-2xl font-bold border-2 border-[#C0532E] dark:border-[#e06d48]">
              ER
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="qv-label mb-0">Official Certified Role</span>
                <span className="font-mono text-[9px] font-bold uppercase px-2 py-0.5 bg-[#2E7D5B] dark:bg-[#3eb382] text-white dark:text-[#1a1a1a]">
                  ACTIVE AMBASSADOR
                </span>
              </div>
              <h2 className="font-serif-title text-3xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
                Elena Rostova
              </h2>
              <p className="font-mono text-xs text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60 uppercase tracking-wider">
                Chief Governance & Brand Ambassador · Qeloma Suite Ecosystem
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => copyToClipboard(JSON.stringify(pitchDecks, null, 2), 'all_pitches')}
              className="btn-editorial flex items-center gap-2 cursor-pointer"
            >
              <Megaphone className="w-4 h-4" />
              <span>{copiedSection === 'all_pitches' ? 'Copied Press Kit!' : 'Export Ambassador Press Kit'}</span>
            </button>
          </div>
        </div>

        <p className="font-sans text-sm text-[#1a1a1a]/80 dark:text-[#f0f3f6]/80 leading-relaxed mt-4">
          <strong>Ambassador Mission:</strong> As Qeloma Brand Ambassador, your role is to champion transparent, verifiable, and human-guided AI engineering practices across modern software organizations, regulatory bodies, and developer communities.
        </p>
      </div>

      {/* Brand Identity & Master Logo Assets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Logo Assets Card */}
        <div className="qv-card p-6 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] space-y-4 transition-colors">
          <div className="flex items-center justify-between pb-2 border-b border-[#dcdbd8] dark:border-[#282e36]">
            <span className="qv-label mb-0">Master Brand Logo & Aperture Mark</span>
            <span className="font-mono text-xs text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50">Vector SVG Pattern</span>
          </div>

          <div className="p-6 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] flex flex-col items-center justify-center gap-4 transition-colors">
            <QelomaLogo appName="Master" size="xl" showTagline />

            <div className="flex gap-2 mt-2">
              <QelomaLogo appName="Verdict" variant="badge" />
              <QelomaLogo appName="Lens" variant="badge" />
              <QelomaLogo appName="Flow" variant="badge" />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              onClick={() => copyToClipboard(rawSvgCode, 'svg_code')}
              className="btn-editorial btn-editorial-outline w-full flex items-center justify-center gap-2 cursor-pointer"
            >
              <Code className="w-4 h-4" />
              <span>{copiedSection === 'svg_code' ? 'Copied SVG Markup!' : 'Copy Raw SVG Code'}</span>
            </button>
          </div>
        </div>

        {/* Color Palette & Brand Style Guide */}
        <div className="qv-card p-6 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] space-y-4 transition-colors">
          <div className="flex items-center justify-between pb-2 border-b border-[#dcdbd8] dark:border-[#282e36]">
            <span className="qv-label mb-0">Brand Design Token Palette</span>
            <span className="font-mono text-xs text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50">Warm Editorial Aesthetic</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
            <div className="p-3 bg-[#1a1a1a] dark:bg-[#0d0f12] text-white border border-transparent dark:border-[#282e36]">
              <span className="block font-bold">Obsidian</span>
              <span className="text-[10px] opacity-70">#1a1a1a</span>
            </div>

            <div className="p-3 bg-[#f8f7f4] dark:bg-[#1f242d] text-[#1a1a1a] dark:text-[#f0f3f6] border border-[#dcdbd8] dark:border-[#282e36]">
              <span className="block font-bold">Paper Canvas</span>
              <span className="text-[10px] opacity-70">#f8f7f4</span>
            </div>

            <div className="p-3 bg-[#2E7D5B] text-white">
              <span className="block font-bold">Verdict Emerald</span>
              <span className="text-[10px] opacity-70">#2E7D5B</span>
            </div>

            <div className="p-3 bg-[#C0532E] text-white">
              <span className="block font-bold">Lens Terracotta</span>
              <span className="text-[10px] opacity-70">#C0532E</span>
            </div>

            <div className="p-3 bg-[#B08900] text-white">
              <span className="block font-bold">Ochre Gold</span>
              <span className="text-[10px] opacity-70">#B08900</span>
            </div>

            <div className="p-3 bg-[#2563EB] text-white">
              <span className="block font-bold">Pipeline Blue</span>
              <span className="text-[10px] opacity-70">#2563EB</span>
            </div>
          </div>

          <div className="p-3 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] font-sans text-xs transition-colors">
            <strong className="block font-mono text-[10px] uppercase mb-1 text-[#1a1a1a] dark:text-[#f0f3f6]">Typographic Pairing:</strong>
            <p className="text-[#1a1a1a]/80 dark:text-[#f0f3f6]/80">
              Headings: Playfair Display / Serif · Body: Plus Jakarta Sans / Inter · Code & Metadata: JetBrains Mono / Space Mono.
            </p>
          </div>
        </div>
      </div>

      {/* Ambassador Elevator Speech Toolkit */}
      <div className="qv-card p-6 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] space-y-4 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#dcdbd8] dark:border-[#282e36]">
          <div>
            <span className="qv-label mb-0">Ambassador Speech & Pitch Deck Generator</span>
            <h3 className="font-serif-title text-2xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
              Key Messaging for Modern Teams
            </h3>
          </div>

          <div className="flex gap-2 font-mono text-xs">
            <button
              onClick={() => setSelectedPitch('30sec')}
              className={`px-3 py-1.5 font-bold cursor-pointer transition-all ${
                selectedPitch === '30sec'
                  ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a]'
                  : 'bg-[#f8f7f4] dark:bg-[#1f242d] text-[#1a1a1a] dark:text-[#f0f3f6] border border-[#dcdbd8] dark:border-[#282e36]'
              }`}
            >
              30-Sec Pitch
            </button>
            <button
              onClick={() => setSelectedPitch('counsel')}
              className={`px-3 py-1.5 font-bold cursor-pointer transition-all ${
                selectedPitch === 'counsel'
                  ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a]'
                  : 'bg-[#f8f7f4] dark:bg-[#1f242d] text-[#1a1a1a] dark:text-[#f0f3f6] border border-[#dcdbd8] dark:border-[#282e36]'
              }`}
            >
              Counsel & Legal
            </button>
            <button
              onClick={() => setSelectedPitch('cto')}
              className={`px-3 py-1.5 font-bold cursor-pointer transition-all ${
                selectedPitch === 'cto'
                  ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a]'
                  : 'bg-[#f8f7f4] dark:bg-[#1f242d] text-[#1a1a1a] dark:text-[#f0f3f6] border border-[#dcdbd8] dark:border-[#282e36]'
              }`}
            >
              CTO & Tech
            </button>
          </div>
        </div>

        <div className="p-5 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] space-y-3 transition-colors">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-[#2E7D5B] dark:text-[#3eb382] uppercase">
              Target Audience: {pitchDecks[selectedPitch].audience}
            </span>

            <button
              onClick={() => copyToClipboard(pitchDecks[selectedPitch].text, `pitch_${selectedPitch}`)}
              className="text-xs font-mono font-bold text-[#1a1a1a] dark:text-[#f0f3f6] hover:underline flex items-center gap-1 cursor-pointer"
            >
              {copiedSection === `pitch_${selectedPitch}` ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#3eb382]" />
                  <span>Copied Script!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Pitch Script</span>
                </>
              )}
            </button>
          </div>

          <h4 className="font-serif-title text-xl font-bold text-[#1a1a1a] dark:text-[#f0f3f6]">
            {pitchDecks[selectedPitch].title}
          </h4>

          <p className="font-serif-title text-lg italic text-[#1a1a1a] dark:text-[#f0f3f6] leading-relaxed">
            "{pitchDecks[selectedPitch].text}"
          </p>
        </div>
      </div>

      {/* Embeddable Compliance Seal & Badge */}
      <div className="qv-card p-6 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] space-y-4 transition-colors">
        <div className="flex items-center justify-between pb-3 border-b border-[#dcdbd8] dark:border-[#282e36]">
          <span className="qv-label mb-0">Embeddable Qeloma Compliance Seal Code</span>
          <span className="font-mono text-xs text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50">For External Sites & Docs</span>
        </div>

        <div className="p-4 bg-[#f8f7f4] dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 bg-[#2E7D5B] dark:bg-[#3eb382] text-white dark:text-[#1a1a1a] font-mono text-xs font-bold uppercase tracking-wider">
              Verified by QelomaVerdict
            </span>
            <span className="font-mono text-xs text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60">EU AI Act Art. 12–14 Compliant</span>
          </div>

          <button
            onClick={() => copyToClipboard(embedBadgeHtml, 'embed_badge')}
            className="btn-editorial cursor-pointer"
          >
            {copiedSection === 'embed_badge' ? 'Copied HTML Code!' : 'Copy Embed Snippet'}
          </button>
        </div>
      </div>
    </div>
  );
};

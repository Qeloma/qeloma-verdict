/**
 * QelomaVerdict - Main Application Layout & Surface Selector
 * Switches between all four primary UI surfaces defined in UI Spec v1.0.
 */

import React, { useState, useEffect } from 'react';
import { DecisionRecord, SurfaceType, VerificationReport } from './types';
import { DecisionRecordView } from './components/DecisionRecord';
import { OversightConsole } from './components/OversightConsole';
import { DataSubjectExplanation } from './components/DataSubjectExplanation';
import { ReceiptVerifierView } from './components/ReceiptVerifier';
import { PolicyManagerView } from './components/PolicyManager';
import { NewDecisionModal } from './components/NewDecisionModal';
import { QelomaLogo } from './components/QelomaLogo';
import { QelomaHub } from './components/QelomaHub';
import { BrandAmbassadorConsole } from './components/BrandAmbassadorConsole';
import { ThemeToggle } from './components/ThemeToggle';
import { UserProfileBadge } from './components/UserProfileBadge';
import { AuthModal } from './components/AuthModal';
import {
  ShieldCheck,
  UserCheck,
  FileText,
  Search,
  Sliders,
  Plus,
  RefreshCw,
  ExternalLink,
  Lock,
  ChevronDown,
  Award,
  Sparkles,
  Layers,
} from 'lucide-react';

export default function App() {
  const [surface, setSurface] = useState<SurfaceType>('record');
  const [decisions, setDecisions] = useState<DecisionRecord[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const [selectedDecisionId, setSelectedDecisionId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);
  const [suiteMenuOpen, setSuiteMenuOpen] = useState(false);

  // Fetch initial decisions & policies from engine server
  const fetchData = async () => {
    setLoading(true);
    try {
      const [decRes, polRes] = await Promise.all([
        fetch('/v1/decisions'),
        fetch('/v1/policies'),
      ]);

      const decData = await decRes.json();
      const polData = await polRes.json();

      setDecisions(decData || []);
      setPolicies(polData || []);

      if (decData && decData.length > 0 && !selectedDecisionId) {
        setSelectedDecisionId(decData[0].id);
      }
    } catch (err) {
      console.error('Error fetching engine data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const currentDecision = decisions.find((d) => d.id === selectedDecisionId) || decisions[0];

  // API Callbacks
  const handleVerify = async (receiptId: string): Promise<VerificationReport> => {
    const res = await fetch(`/v1/receipts/${receiptId}/verify`);
    return await res.json();
  };

  const handleVerifyCustomJson = async (receiptJson: any): Promise<VerificationReport> => {
    const res = await fetch('/v1/receipts/verify-custom', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(receiptJson),
    });
    return await res.json();
  };

  const handleExport = async (decisionId: string) => {
    const res = await fetch('/v1/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decisionId }),
    });
    const pack = await res.json();

    // Trigger JSON file download
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EU_AI_Act_Compliance_Pack_${decisionId}.json`;
    a.click();
  };

  const handleExplain = async (decisionId: string) => {
    try {
      const res = await fetch(`/v1/decisions/${decisionId}/explain`, { method: 'POST' });
      const exp = await res.json();

      setDecisions((prev) =>
        prev.map((d) => (d.id === decisionId ? { ...d, explanation: exp } : d))
      );

      setSurface('explanation');
    } catch (err) {
      console.error('Error generating explanation:', err);
    }
  };

  const handleSubmitOversight = async (
    decisionId: string,
    action: 'APPROVE' | 'OVERRIDE',
    reviewerId: string,
    reviewerRole: string,
    newOutcome?: any,
    reason?: string
  ) => {
    const res = await fetch(`/v1/decisions/${decisionId}/oversight`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action,
        reviewerId,
        reviewerRole,
        newOutcome,
        reason,
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed oversight submission');
    }

    await fetchData();
  };

  const handleCreateDecision = async (data: {
    policyId: string;
    payload: any;
    tenantId: string;
    sourceSystem: string;
  }) => {
    const res = await fetch('/v1/decisions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed decision execution');
    }

    const newRecord = await res.json();
    await fetchData();
    setSelectedDecisionId(newRecord.id);
    setSurface('record');
  };

  const pendingCount = decisions.filter((d) => d.oversight?.status === 'PENDING').length;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)] font-sans transition-colors duration-200">
      {/* Top Header / Navigation Bar */}
      <header className="border-b border-[#dcdbd8] dark:border-[#282e36] bg-[#f8f7f4] dark:bg-[#0d0f12] px-4 py-6 sm:px-6 lg:px-8 sticky top-0 z-40 transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          {/* Title & Brand Block */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setSurface('hub')}
                className="text-left cursor-pointer group"
              >
                <QelomaLogo appName="Verdict" size="lg" showTagline />
              </button>

              {/* Qeloma Suite Dropdown */}
              <div className="relative inline-block text-left">
                <button
                  type="button"
                  onClick={() => setSuiteMenuOpen(!suiteMenuOpen)}
                  className="px-2.5 py-1 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] hover:border-[#1a1a1a] dark:hover:border-white font-mono text-[10px] font-bold uppercase tracking-wider text-[#1a1a1a] dark:text-[#f0f3f6] flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Layers className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#3eb382]" />
                  <span>Qeloma Suite</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60" />
                </button>

                {suiteMenuOpen && (
                  <div className="origin-top-left absolute left-0 mt-2 w-64 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] shadow-xl z-50 p-2 space-y-1 text-[#1a1a1a] dark:text-[#f0f3f6]">
                    <div className="px-2 py-1 font-mono text-[9px] uppercase font-bold text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50 border-b border-[#dcdbd8] dark:border-[#282e36] mb-1">
                      Registered Ecosystem Tools
                    </div>

                    <button
                      onClick={() => {
                        setSurface('record');
                        setSuiteMenuOpen(false);
                      }}
                      className="w-full text-left p-2 hover:bg-[#f8f7f4] dark:hover:bg-[#1f242d] flex items-center justify-between font-mono text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#2E7D5B] dark:bg-[#3eb382]"></span>
                        <strong className="font-bold">QelomaVerdict</strong>
                      </div>
                      <span className="text-[9px] text-[#2E7D5B] dark:text-[#3eb382] font-bold">ACTIVE</span>
                    </button>

                    <a
                      href="https://qelomalens.ai.studio/"
                      target="_blank"
                      rel="noreferrer"
                      className="w-full text-left p-2 hover:bg-[#f8f7f4] dark:hover:bg-[#1f242d] flex items-center justify-between font-mono text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#C0532E]"></span>
                        <strong>QelomaLens</strong>
                      </div>
                      <ExternalLink className="w-3 h-3 text-[#C0532E]" />
                    </a>

                    <button
                      onClick={() => {
                        setSurface('hub');
                        setSuiteMenuOpen(false);
                      }}
                      className="w-full text-left p-2 hover:bg-[#f8f7f4] dark:hover:bg-[#1f242d] flex items-center justify-between font-mono text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                        <strong>QelomaFlow</strong>
                      </div>
                      <span className="text-[9px] text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50">Ecosystem</span>
                    </button>

                    <button
                      onClick={() => {
                        setSurface('verifier');
                        setSuiteMenuOpen(false);
                      }}
                      className="w-full text-left p-2 hover:bg-[#f8f7f4] dark:hover:bg-[#1f242d] flex items-center justify-between font-mono text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#B08900]"></span>
                        <strong>QelomaVault</strong>
                      </div>
                      <span className="text-[9px] text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50">Ledger</span>
                    </button>

                    <div className="pt-2 border-t border-[#dcdbd8] dark:border-[#282e36]">
                      <button
                        onClick={() => {
                          setSurface('hub');
                          setSuiteMenuOpen(false);
                        }}
                        className="w-full text-center py-1.5 bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] font-mono text-[10px] uppercase font-bold tracking-wider hover:bg-[#333] dark:hover:bg-white"
                      >
                        Open Qeloma Hub & Ecosystem
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Actions, Theme Toggle & User Auth Profile Bar */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Light / Dark Mode Toggle */}
            <ThemeToggle />

            {/* User SSO Auth Profile */}
            <UserProfileBadge />

            <button
              onClick={() => setShowNewModal(true)}
              className="btn-editorial flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Run Engine</span>
            </button>

            <button
              onClick={fetchData}
              className="btn-editorial btn-editorial-outline p-2.5 flex items-center justify-center cursor-pointer"
              title="Refresh Engine Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Seven Surface Navigation Buttons */}
        <div className="max-w-7xl mx-auto mt-6 pt-4 border-t border-[#dcdbd8] dark:border-[#282e36]">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            <button
              onClick={() => setSurface('record')}
              className={`p-2.5 text-left font-mono text-[10px] uppercase font-bold transition-all border cursor-pointer ${
                surface === 'record'
                  ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] border-[#1a1a1a] dark:border-white'
                  : 'bg-white dark:bg-[#161a22] text-[#1a1a1a] dark:text-[#f0f3f6] border-[#dcdbd8] dark:border-[#282e36] hover:border-[#1a1a1a] dark:hover:border-white'
              }`}
            >
              01. Record
            </button>

            <button
              onClick={() => setSurface('oversight')}
              className={`p-2.5 text-left font-mono text-[10px] uppercase font-bold transition-all border cursor-pointer relative flex items-center justify-between ${
                surface === 'oversight'
                  ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] border-[#1a1a1a] dark:border-white'
                  : 'bg-white dark:bg-[#161a22] text-[#1a1a1a] dark:text-[#f0f3f6] border-[#dcdbd8] dark:border-[#282e36] hover:border-[#1a1a1a] dark:hover:border-white'
              }`}
            >
              <span>02. Oversight</span>
              {pendingCount > 0 && (
                <span className="px-1.5 py-0.5 bg-[#B08900] text-white text-[9px] font-mono">
                  {pendingCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setSurface('explanation')}
              className={`p-2.5 text-left font-mono text-[10px] uppercase font-bold transition-all border cursor-pointer ${
                surface === 'explanation'
                  ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] border-[#1a1a1a] dark:border-white'
                  : 'bg-white dark:bg-[#161a22] text-[#1a1a1a] dark:text-[#f0f3f6] border-[#dcdbd8] dark:border-[#282e36] hover:border-[#1a1a1a] dark:hover:border-white'
              }`}
            >
              03. Explain
            </button>

            <button
              onClick={() => setSurface('verifier')}
              className={`p-2.5 text-left font-mono text-[10px] uppercase font-bold transition-all border cursor-pointer ${
                surface === 'verifier'
                  ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] border-[#1a1a1a] dark:border-white'
                  : 'bg-white dark:bg-[#161a22] text-[#1a1a1a] dark:text-[#f0f3f6] border-[#dcdbd8] dark:border-[#282e36] hover:border-[#1a1a1a] dark:hover:border-white'
              }`}
            >
              04. Ledger
            </button>

            <button
              onClick={() => setSurface('policies')}
              className={`p-2.5 text-left font-mono text-[10px] uppercase font-bold transition-all border cursor-pointer ${
                surface === 'policies'
                  ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] border-[#1a1a1a] dark:border-white'
                  : 'bg-white dark:bg-[#161a22] text-[#1a1a1a] dark:text-[#f0f3f6] border-[#dcdbd8] dark:border-[#282e36] hover:border-[#1a1a1a] dark:hover:border-white'
              }`}
            >
              05. Policies
            </button>

            <button
              onClick={() => setSurface('hub')}
              className={`p-2.5 text-left font-mono text-[10px] uppercase font-bold transition-all border cursor-pointer flex items-center gap-1 ${
                surface === 'hub'
                  ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] border-[#1a1a1a] dark:border-white'
                  : 'bg-white dark:bg-[#161a22] text-[#1a1a1a] dark:text-[#f0f3f6] border-[#dcdbd8] dark:border-[#282e36] hover:border-[#1a1a1a] dark:hover:border-white'
              }`}
            >
              <Sparkles className="w-3 h-3 text-[#C0532E]" />
              <span>06. Hub</span>
            </button>

            <button
              onClick={() => setSurface('ambassador')}
              className={`p-2.5 text-left font-mono text-[10px] uppercase font-bold transition-all border cursor-pointer flex items-center gap-1 ${
                surface === 'ambassador'
                  ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] border-[#1a1a1a] dark:border-white'
                  : 'bg-white dark:bg-[#161a22] text-[#1a1a1a] dark:text-[#f0f3f6] border-[#dcdbd8] dark:border-[#282e36] hover:border-[#1a1a1a] dark:hover:border-white'
              }`}
            >
              <Award className="w-3 h-3 text-amber-500" />
              <span>07. Ambassador</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Record Quick Selector if on Operator or Explanation Surface */}
        {(surface === 'record' || surface === 'explanation') && decisions.length > 0 && (
          <div className="mb-6 p-4 bg-white border border-[#dcdbd8] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#2E7D5B]">
                Active Decision Record:
              </span>
              <select
                value={selectedDecisionId}
                onChange={(e) => setSelectedDecisionId(e.target.value)}
                className="px-3 py-1.5 bg-[#f8f7f4] border border-[#dcdbd8] font-mono text-xs font-bold text-[#1a1a1a] focus:outline-none focus:border-[#1a1a1a]"
              >
                {decisions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.id} - {d.policy.title} ({d.verdict.outcome})
                  </option>
                ))}
              </select>
            </div>

            <span className="text-[#1a1a1a]/60 font-mono text-[11px] uppercase tracking-wider">
              LEDGER_STATE: {decisions.length}_SEALED_RECORDS
            </span>
          </div>
        )}

        {/* Render Selected Surface */}
        {surface === 'record' && currentDecision && (
          <DecisionRecordView
            decision={currentDecision}
            allDecisions={decisions}
            onSelectDecision={(id) => setSelectedDecisionId(id)}
            onVerify={handleVerify}
            onExport={handleExport}
            onExplain={handleExplain}
            onNavigateToOversight={() => setSurface('oversight')}
          />
        )}

        {surface === 'oversight' && (
          <OversightConsole
            pendingQueue={decisions.filter((d) => d.oversight?.status === 'PENDING')}
            allDecisions={decisions}
            onSubmitOversight={handleSubmitOversight}
          />
        )}

        {surface === 'explanation' && currentDecision && (
          <DataSubjectExplanation
            decision={currentDecision}
            onRequestHumanReview={(id, msg) => {
              handleSubmitOversight(id, 'APPROVE', 'Data Subject Appeal', msg);
            }}
            onOpenContestation={async (id, statement, evidence) => {
              const res = await fetch(`/v1/decisions/${id}/contest`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ subjectStatement: statement, newEvidence: evidence }),
              });
              if (!res.ok) throw new Error('Failed to open contestation');
              const contestCase = await res.json();
              // Refresh decisions to reflect pending oversight status
              fetchData();
              return contestCase;
            }}
          />
        )}

        {surface === 'verifier' && (
          <ReceiptVerifierView
            onVerifyReceiptId={handleVerify}
            onVerifyCustomJson={handleVerifyCustomJson}
          />
        )}

        {surface === 'policies' && <PolicyManagerView policies={policies} />}

        {surface === 'hub' && (
          <QelomaHub
            onNavigate={(s) => setSurface(s)}
            onOpenAmbassador={() => setSurface('ambassador')}
          />
        )}

        {surface === 'ambassador' && <BrandAmbassadorConsole />}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#dcdbd8] dark:border-[#282e36] bg-[#f8f7f4] dark:bg-[#0d0f12] py-6 text-xs text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60 font-mono transition-colors">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 uppercase tracking-wider text-[10px]">
          <span>QELOMAVERDICT ENGINE v1.0.0 — COMPLIANT SYSTEM</span>
          <span>ARTICLES 12, 13 & 14 EVIDENCE PACK READY</span>
        </div>
      </footer>

      {/* New Decision Modal */}
      {showNewModal && (
        <NewDecisionModal
          policies={policies}
          onClose={() => setShowNewModal(false)}
          onSubmit={handleCreateDecision}
        />
      )}

      {/* Streamlined SSO Auth Modal */}
      <AuthModal />
    </div>
  );
}

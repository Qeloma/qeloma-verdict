/**
 * QelomaVerdict - Standalone Decision + Reasoning-Receipt Engine Server
 * Versioned REST API under /v1 with Vite frontend integration.
 */

import express, { Request, Response } from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';

import { LedgerService } from './src/engine/ledger/ledger.service';
import { PolicyService } from './src/engine/policies/policy.service';
import { CapabilityRegistry } from './src/engine/capabilities/capability.registry';
import { AIService } from './src/engine/ai/ai.service';
import { DecisionOrchestrator } from './src/engine/orchestrator/decision.orchestrator';
import { ExportService } from './src/engine/export/export.service';
import { sha256 } from './src/engine/crypto/crypto.utils';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize engine services
  const ledgerService = new LedgerService();
  const policyService = new PolicyService();
  const capabilityRegistry = new CapabilityRegistry(ledgerService);
  const aiService = new AIService();
  const orchestrator = new DecisionOrchestrator(
    capabilityRegistry,
    policyService,
    aiService,
    ledgerService
  );
  const exportService = new ExportService(ledgerService);

  // Seed 2 initial sample decisions so the UI starts populated with sealed receipts
  try {
    const d1 = await orchestrator.createDecision({
      tenantId: 'tenant_default',
      sourceSystem: 'core-banking',
      policyId: 'policy_credit_underwriting_v1',
      payload: {
        applicantName: 'Elena Rostova',
        debtToIncomeRatio: 0.38,
        creditScore: 720,
        employmentMonths: 36,
        requestedLoanAmount: 45000,
        currency: 'EUR',
      },
    });

    const d2 = await orchestrator.createDecision({
      tenantId: 'tenant_default',
      sourceSystem: 'hr-portal',
      policyId: 'policy_hr_screening_v1',
      payload: {
        candidateName: 'Marcus Vance',
        hasCoreSkills: true,
        yearsExperience: 2, // < 3 years, triggers review/rejection
        workAuthorized: true,
      },
    });

    // Auto-explain first sample decision
    await orchestrator.explainDecision(d1.id);
  } catch (err) {
    console.error('Error seeding sample decisions:', err);
  }

  // --- REST API /v1 ROUTES ---

  // Healthcheck
  app.get('/v1/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      engine: 'QelomaVerdict',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    });
  });

  // POST /v1/inputs - Ingest raw payload into Input Envelope
  app.post('/v1/inputs', (req: Request, res: Response) => {
    const { tenantId, sourceSystem, payload } = req.body;
    if (!payload) {
      return res.status(400).json({ error: 'Payload object is required.' });
    }

    const payloadSha256 = sha256(payload);
    const envelope = {
      id: `inp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      tenantId: tenantId || 'tenant_default',
      sourceSystem: sourceSystem || 'api-gateway',
      payload,
      sha256: payloadSha256,
      receivedAt: new Date().toISOString(),
    };

    res.status(201).json(envelope);
  });

  // POST /v1/decisions - Create and execute decision pipeline
  app.post('/v1/decisions', async (req: Request, res: Response) => {
    try {
      const { tenantId, sourceSystem, policyId, payload } = req.body;

      if (!policyId || !payload) {
        return res.status(400).json({ error: 'policyId and payload are required.' });
      }

      const decisionRecord = await orchestrator.createDecision({
        tenantId,
        sourceSystem,
        policyId,
        payload,
      });

      res.status(201).json(decisionRecord);
    } catch (err: any) {
      console.error('Error creating decision:', err);
      res.status(500).json({ error: err.message || 'Failed to create decision' });
    }
  });

  // GET /v1/decisions - List all decisions
  app.get('/v1/decisions', (req: Request, res: Response) => {
    const decisions = orchestrator.listDecisions();
    res.json(decisions);
  });

  // GET /v1/decisions/:id - Get specific decision record
  app.get('/v1/decisions/:id', (req: Request, res: Response) => {
    const decision = orchestrator.getDecision(req.params.id);
    if (!decision) {
      return res.status(404).json({ error: `Decision '${req.params.id}' not found.` });
    }
    res.json(decision);
  });

  // GET /v1/receipts/:id/verify - Verify Reasoning Receipt integrity & Ed25519 signature
  app.get('/v1/receipts/:id/verify', (req: Request, res: Response) => {
    const verificationReport = ledgerService.verifyReceipt(req.params.id);
    res.json(verificationReport);
  });

  // POST /v1/receipts/verify-custom - Verify posted JSON receipt directly
  app.post('/v1/receipts/verify-custom', (req: Request, res: Response) => {
    const receipt = req.body;
    if (!receipt || !receipt.integrity) {
      return res.status(400).json({ error: 'Invalid receipt payload or missing integrity block.' });
    }
    const verificationReport = ledgerService.verifyReceipt(receipt);
    res.json(verificationReport);
  });

  // POST /v1/decisions/:id/explain - Trigger EXPLAIN capability
  app.post('/v1/decisions/:id/explain', async (req: Request, res: Response) => {
    try {
      const explanation = await orchestrator.explainDecision(req.params.id);
      res.json(explanation);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // POST /v1/decisions/:id/oversight - Submit human oversight approval or override
  app.post('/v1/decisions/:id/oversight', async (req: Request, res: Response) => {
    try {
      const { action, reviewerId, reviewerRole, newOutcome, reason } = req.body;

      if (!action || !reviewerId) {
        return res.status(400).json({ error: 'action and reviewerId are required.' });
      }

      const updatedRecord = await orchestrator.submitOversight(
        req.params.id,
        action,
        reviewerId,
        reviewerRole || 'Compliance Officer',
        newOutcome,
        reason
      );

      res.json(updatedRecord);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // GET /v1/oversight/queue - List pending human oversight queue
  app.get('/v1/oversight/queue', (req: Request, res: Response) => {
    const queue = orchestrator.getOversightQueue();
    res.json(queue);
  });

  // --- CONTESTABILITY SURFACE ENDPOINTS (QelomaClear) ---
  // POST /v1/decisions/:id/contest - Open a contestation case
  app.post('/v1/decisions/:id/contest', async (req: Request, res: Response) => {
    try {
      const { subjectStatement, newEvidence } = req.body;
      const contestCase = await orchestrator.openContestation(
        req.params.id,
        subjectStatement,
        newEvidence
      );
      res.status(201).json(contestCase);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // GET /v1/contests - List all contestation cases
  app.get('/v1/contests', (req: Request, res: Response) => {
    const cases = orchestrator.listContestations();
    res.json(cases);
  });

  // GET /v1/contests/:caseId - Track specific contestation case
  app.get('/v1/contests/:caseId', (req: Request, res: Response) => {
    const contestCase = orchestrator.getContestation(req.params.caseId);
    if (!contestCase) {
      return res.status(404).json({ error: `Contestation case '${req.params.caseId}' not found.` });
    }
    res.json(contestCase);
  });

  // POST /v1/contests/:caseId/resolve - Reviewer resolves contestation case
  app.post('/v1/contests/:caseId/resolve', async (req: Request, res: Response) => {
    try {
      const { action, reason, reviewerId } = req.body;
      if (!action || !reason) {
        return res.status(400).json({ error: 'Action (UPHELD|OVERTURNED) and reason are required.' });
      }

      const resolvedCase = await orchestrator.resolveContestation(
        req.params.caseId,
        reviewerId || 'compliance.officer@qeloma.ai',
        action,
        reason
      );

      res.json(resolvedCase);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // GET /v1/policies - List versioned policies
  app.get('/v1/policies', (req: Request, res: Response) => {
    const policies = policyService.listPolicies();
    res.json(policies);
  });

  // POST /v1/policies - Create or update a versioned policy
  app.post('/v1/policies', (req: Request, res: Response) => {
    try {
      const policyData = req.body;
      if (!policyData.id || !policyData.version || !policyData.criteria) {
        return res.status(400).json({ error: 'Policy id, version, and criteria array are required.' });
      }
      const newPolicy = policyService.savePolicy(policyData);
      res.status(201).json(newPolicy);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // GET /v1/capabilities - List self-describing capability plugins
  app.get('/v1/capabilities', (req: Request, res: Response) => {
    const capabilities = capabilityRegistry.listCapabilities();
    res.json(capabilities);
  });

  // POST /v1/export - Export EU AI Act Articles 12-14 Evidence Pack
  app.post('/v1/export', (req: Request, res: Response) => {
    const { decisionId } = req.body;
    if (!decisionId) {
      return res.status(400).json({ error: 'decisionId is required.' });
    }

    const record = orchestrator.getDecision(decisionId);
    if (!record) {
      return res.status(404).json({ error: `Decision '${decisionId}' not found.` });
    }

    const pack = exportService.buildCompliancePack(record);
    res.json(pack);
  });

  // --- AUTHENTICATION & SINGLE SIGN-ON ROUTES ---
  app.post('/v1/auth/login', (req: Request, res: Response) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email address is required.' });
    }
    const nameFromEmail = email.split('@')[0].replace('.', ' ');
    const formattedName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);

    res.json({
      status: 'authenticated',
      token: `qeloma_jwt_${Date.now()}`,
      user: {
        id: `usr_${Date.now().toString(36)}`,
        name: formattedName || 'Elena Rostova',
        email,
        role: 'Chief Compliance Officer',
        tenantId: 'tenant_default',
        authProvider: 'email',
        ssoConnected: { google: true, github: true, linkedin: true },
        createdAt: new Date().toISOString(),
      },
    });
  });

  app.post('/v1/auth/signup', (req: Request, res: Response) => {
    const { name, email } = req.body;
    if (!email || !name) {
      return res.status(400).json({ error: 'Name and email address are required.' });
    }

    res.status(201).json({
      status: 'created',
      token: `qeloma_jwt_${Date.now()}`,
      user: {
        id: `usr_${Date.now().toString(36)}`,
        name,
        email,
        role: 'AI Systems Architect',
        tenantId: `tenant_${Date.now().toString(36).substring(4)}`,
        authProvider: 'email',
        ssoConnected: { google: false, github: false, linkedin: false },
        createdAt: new Date().toISOString(),
      },
    });
  });

  app.post('/v1/auth/sso', (req: Request, res: Response) => {
    const { provider } = req.body;
    const providerTitles: Record<string, string> = {
      google: 'Google Account User',
      github: 'GitHub Lead Developer',
      linkedin: 'LinkedIn Regulatory Leader',
    };

    res.json({
      status: 'authenticated',
      token: `qeloma_sso_${provider}_${Date.now()}`,
      user: {
        id: `usr_sso_${provider}_${Date.now().toString(36)}`,
        name: providerTitles[provider] || 'Qeloma Authorized Builder',
        email: `builder.${provider}@qeloma.ai`,
        role: 'Compliance & AI Architect',
        tenantId: `tenant_qeloma_${provider}`,
        authProvider: provider,
        ssoConnected: {
          google: provider === 'google',
          github: provider === 'github',
          linkedin: provider === 'linkedin',
        },
        createdAt: new Date().toISOString(),
      },
    });
  });

  app.post('/v1/auth/logout', (req: Request, res: Response) => {
    res.json({ status: 'logged_out' });
  });

  // --- VITE MIDDLEWARE / STATIC SERVING ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QelomaVerdict Engine running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

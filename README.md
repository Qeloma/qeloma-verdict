# QelomaVerdict — Decision + Reasoning-Receipt Engine (v1.1)

QelomaVerdict is a standalone, embeddable, domain-agnostic **decision and reasoning-receipt engine** providing the **record-keeping, transparency, and human-oversight infrastructure high-risk AI deployments need for EU AI Act Articles 12–14**.

When evaluated, QelomaVerdict renders an automated decision on any structured input payload and, in the same call, emits a tamper-evident **Reasoning Receipt** (evidence, criteria, confidence, model metadata, human-oversight state, and a hash-chained + Ed25519 digitally signed log entry).

---

## 🏛️ EU AI Act Regulatory Mapping

| Article | Requirement | QelomaVerdict Infrastructure Implementation |
| :--- | :--- | :--- |
| **Article 12** | Automatic Record-Keeping & Logging | Every decision emits an immutable Reasoning Receipt with canonical SHA-256 payload hash, policy version, model metadata, and timestamp sealed in an append-only ledger. |
| **Article 13** | Transparency & Provision of Information to Users | The `EXPLAIN` capability and **QelomaClear Contestability Layer** convert criteria evaluation into plain-language explanations with key factors for affected data subjects. |
| **Article 14** | Human Oversight Mechanism | Config-driven human oversight gates (`inline` / `async`). Overrides, approvals, or data-subject contestation resolutions seal linked corrective receipts into the append-only ledger without modifying past entries. |

---

## ⚙️ Core Architecture & Capability Pipeline

```
[Ingestion] -> [Input Envelope (SHA-256)] -> [Policy Resolver]
                                                     |
                                                     v
[ATTEST (Sealed Receipt)] <- [Oversight Gate] <- [DECIDE] <- [CRITERIA] <- [EVIDENCE]
           ^                                                                  |
           |--------------------- [CONTEST / EXPLAIN] ------------------------|
```

1. **Ingestion & Normalizer**: Envelopes payload with a SHA-256 canonical hash.
2. **Capability: EVIDENCE**: Extracts structured evidence items from raw payload.
3. **Capability: CRITERIA**: Evaluates versioned policy criteria expressions and weights.
4. **Capability: DECIDE**: Synthesizes criteria results into an automated outcome verdict.
5. **Human Oversight Gate**: Checks confidence thresholds or required triggers (EU AI Act Art. 14).
6. **Capability: ATTEST**: Hash-chains receipt to tenant ledger, computes canonical SHA-256 hash, and signs with tenant **Ed25519** key pair.
7. **Capability: EXPLAIN** *(On Demand)*: Produces plain-language explanation for data subjects.
8. **Capability: CONTEST (QelomaClear)** *(Additive)*: Registers data-subject contestation cases, re-assesses evidence, and routes appeals to human oversight with linked corrective audit receipts.

---

## 🤖 Model-Layer Differentiation

Verdict is **model-agnostic by design**:
- **OpenAI-Compatible Interface**: Config-driven model layer that runs Gemini 2.5 Flash, Gemini 2.0 Flash, Gemini 1.5 Flash, OpenAI, Azure OpenAI, or self-hosted models via simple configuration swap.
- **Model Metadata in Every Receipt**: Every reasoning receipt explicitly records the provider, model name, and execution time ms — making mid-flight model switches fully auditable.
- **Deterministic Rules Engine Fallback**: Automatic failover to a defensible rules-based decision engine if the AI provider experiences rate limits or outages, ensuring zero downtime.

---

## 🖥️ Primary UI Surfaces

1. **Decision Record View (Operators)**: Embedded view featuring real-time search & filter bar (by ID, policy, outcome status), verdict pill, side-by-side criteria + evidence, human oversight status, and cryptographic integrity verification.
2. **Oversight Console (Reviewers)**: Prioritized pending review queue with Approve / Override action bar. Mandatory justification records linked corrective receipts.
3. **Contestability Surface (QelomaClear / Affected Persons)**: Plain-language summary, reading-level controls (Simple, Standard, Legal), locale selector, key factors, and formal Article 14 contestation appeal submission.
4. **Receipt Verifier (Auditors)**: Live cryptographic verification of SHA-256 hash match, hash-chain continuity, and Ed25519 signature validity using public key only.
5. **Brand Ambassador Console**: Complete brand kit, vector logo assets, design token palettes, embeddable compliance seal code, and audience-targeted pitch decks.
6. **Qeloma Hub**: Central suite directory highlighting QelomaVerdict, QelomaLens, QelomaDoc, QelomaFlow, QelomaClear, and QelomaGuard.

---

## 🚀 Running Locally

```bash
# Install dependencies
npm install

# Start development server (Express API + Vite React UI)
npm run dev
```

Server runs on `http://0.0.0.0:3000`.

---

## 🧪 `curl` Smoke Test Suite

### 1. Healthcheck
```bash
curl -X GET http://localhost:3000/v1/health
```

### 2. Create Decision
```bash
curl -X POST http://localhost:3000/v1/decisions \
  -H "Content-Type: application/json" \
  -d '{
    "tenantId": "tenant_default",
    "sourceSystem": "banking-app",
    "policyId": "policy_credit_underwriting_v1",
    "payload": {
      "applicantName": "Lucia Rossi",
      "debtToIncomeRatio": 0.35,
      "creditScore": 740,
      "employmentMonths": 48,
      "requestedLoanAmount": 50000,
      "currency": "EUR"
    }
  }'
```

### 3. Verify Cryptographic Reasoning Receipt
```bash
curl -X GET http://localhost:3000/v1/receipts/<RECEIPT_ID>/verify
```

### 4. Trigger Transparent Explanation (Article 13)
```bash
curl -X POST http://localhost:3000/v1/decisions/<DECISION_ID>/explain
```

### 5. Open Data-Subject Contestation Case (QelomaClear / Article 14)
```bash
curl -X POST http://localhost:3000/v1/decisions/<DECISION_ID>/contest \
  -H "Content-Type: application/json" \
  -d '{
    "subjectStatement": "My annual income was updated last week to include bonus earnings.",
    "newEvidence": [{"field": "annualIncome", "value": 125000}]
  }'
```

### 6. Track Contestation Status
```bash
curl -X GET http://localhost:3000/v1/contests/<CASE_ID>
```

### 7. Resolve Contestation Appeal (Overturn with Corrective Receipt)
```bash
curl -X POST http://localhost:3000/v1/contests/<CASE_ID>/resolve \
  -H "Content-Type: application/json" \
  -d '{
    "action": "OVERTURNED",
    "reviewerId": "appeals.lead@qeloma.ai",
    "reason": "Verified supplementary income document offsets debt-to-income ratio."
  }'
```

### 8. Submit Human Oversight Action (Article 14)
```bash
curl -X POST http://localhost:3000/v1/decisions/<DECISION_ID>/oversight \
  -H "Content-Type: application/json" \
  -d '{
    "action": "OVERRIDE",
    "reviewerId": "compliance.lead@qeloma.ai",
    "reviewerRole": "Senior Compliance Lead",
    "newOutcome": "APPROVED",
    "reason": "Verified collateral coverage offset DTI variance."
  }'
```

### 9. Export EU AI Act Compliance Evidence Pack
```bash
curl -X POST http://localhost:3000/v1/export \
  -H "Content-Type: application/json" \
  -d '{
    "decisionId": "<DECISION_ID>"
  }'
```

---

## 📦 Deployment Note
Run `npm run build` to generate compiled static assets in `dist/` and bundled CommonJS server at `dist/server.cjs`. Deploy `dist/server.cjs` on any container host (Cloud Run, Railway, Render, Fly) with Node.js 18+.


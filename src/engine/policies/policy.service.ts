/**
 * QelomaVerdict - Policy Repository & Service
 * Manages versioned decision policies (data, not code). Zero domain logic in engine code.
 */

import { DecisionPolicy } from '../types';
import { sha256 } from '../crypto/crypto.utils';

export class PolicyService {
  private policies = new Map<string, DecisionPolicy>();

  constructor() {
    this.seedDefaultPolicies();
  }

  /**
   * Seed core domain policies
   */
  private seedDefaultPolicies() {
    // 1. EU AI Act High-Risk Credit Assessment Policy
    const creditPolicyContent = {
      id: 'policy_credit_underwriting_v1',
      version: '1.2.0',
      title: 'EU High-Risk Credit Underwriting Policy',
      domain: 'financial-services',
      criteria: [
        {
          id: 'crit-debt-ratio',
          name: 'Debt-to-Income (DTI) Limit',
          description: 'Applicant DTI ratio must be under 45%.',
          expr: 'debtToIncomeRatio < 0.45',
          weight: 0.35,
          mandatory: true,
        },
        {
          id: 'crit-credit-score',
          name: 'Minimum Credit Rating Score',
          description: 'Applicant credit score must equal or exceed 650.',
          expr: 'creditScore >= 650',
          weight: 0.35,
          mandatory: true,
        },
        {
          id: 'crit-employment-history',
          name: 'Employment Continuity',
          description: 'Minimum 12 continuous months of documented employment history.',
          expr: 'employmentMonths >= 12',
          weight: 0.3,
          mandatory: false,
        },
      ],
      outcomeType: 'APPROVED' as const,
      oversight: {
        mode: 'inline' as const,
        triggerConfidenceBelow: 0.85,
        triggerOnOutcomes: ['NEEDS_REVIEW' as const, 'REJECTED' as const],
      },
      explainConfig: {
        locale: 'en-US',
        targetAudience: 'data-subject' as const,
      },
      receiptConfig: {
        retentionDays: 1825, // 5 years under EU AI Act Art. 12
        requireSignatures: true,
      },
    };

    const creditPolicyHash = sha256(creditPolicyContent);
    const fullCreditPolicy: DecisionPolicy = {
      ...creditPolicyContent,
      sha256: creditPolicyHash,
      createdAt: new Date('2026-01-15T08:00:00Z').toISOString(),
      updatedAt: new Date('2026-01-15T08:00:00Z').toISOString(),
    };

    this.policies.set(fullCreditPolicy.id, fullCreditPolicy);

    // 2. HR Automated Candidate Screening Policy
    const hrPolicyContent = {
      id: 'policy_hr_screening_v1',
      version: '2.0.1',
      title: 'EU Annex III Automated Job Applicant Screening',
      domain: 'human-resources',
      criteria: [
        {
          id: 'crit-core-skills',
          name: 'Required Technical Competencies',
          description: 'Candidate possesses required core technical skills.',
          expr: 'hasCoreSkills === true',
          weight: 0.4,
          mandatory: true,
        },
        {
          id: 'crit-experience-years',
          name: 'Minimum Relevant Experience',
          description: 'At least 3 years of relevant role experience.',
          expr: 'yearsExperience >= 3',
          weight: 0.3,
          mandatory: false,
        },
        {
          id: 'crit-work-authorization',
          name: 'Legal Work Eligibility',
          description: 'Verified work authorization in target jurisdiction.',
          expr: 'workAuthorized === true',
          weight: 0.3,
          mandatory: true,
        },
      ],
      outcomeType: 'APPROVED' as const,
      oversight: {
        mode: 'async' as const,
        triggerConfidenceBelow: 0.8,
        triggerOnOutcomes: ['REJECTED' as const],
      },
      explainConfig: {
        locale: 'en-EU',
        targetAudience: 'data-subject' as const,
      },
      receiptConfig: {
        retentionDays: 1095,
        requireSignatures: true,
      },
    };

    const hrPolicyHash = sha256(hrPolicyContent);
    const fullHrPolicy: DecisionPolicy = {
      ...hrPolicyContent,
      sha256: hrPolicyHash,
      createdAt: new Date('2026-02-01T10:00:00Z').toISOString(),
      updatedAt: new Date('2026-02-01T10:00:00Z').toISOString(),
    };

    this.policies.set(fullHrPolicy.id, fullHrPolicy);

    // 3. Healthcare Clinical Triage Policy
    const healthPolicyContent = {
      id: 'policy_clinical_triage_v1',
      version: '1.0.0',
      title: 'Emergency Medical Triage Prioritization',
      domain: 'healthcare',
      criteria: [
        {
          id: 'crit-vital-stability',
          name: 'Vital Signs Stability',
          description: 'Vitals within baseline safety thresholds.',
          expr: 'vitalsStable === true',
          weight: 0.5,
          mandatory: true,
        },
        {
          id: 'crit-symptom-severity',
          name: 'Acute Pain & Symptom Severity',
          description: 'Severity index rating above critical threshold.',
          expr: 'symptomSeverityScore <= 7',
          weight: 0.5,
          mandatory: false,
        },
      ],
      outcomeType: 'APPROVED' as const,
      oversight: {
        mode: 'inline' as const,
        triggerConfidenceBelow: 0.9,
        triggerOnOutcomes: ['NEEDS_REVIEW' as const, 'REJECTED' as const],
      },
      explainConfig: {
        locale: 'en-US',
        targetAudience: 'operator' as const,
      },
      receiptConfig: {
        retentionDays: 3650,
        requireSignatures: true,
      },
    };

    const healthPolicyHash = sha256(healthPolicyContent);
    const fullHealthPolicy: DecisionPolicy = {
      ...healthPolicyContent,
      sha256: healthPolicyHash,
      createdAt: new Date('2026-03-10T12:00:00Z').toISOString(),
      updatedAt: new Date('2026-03-10T12:00:00Z').toISOString(),
    };

    this.policies.set(fullHealthPolicy.id, fullHealthPolicy);
  }

  public getPolicy(id: string): DecisionPolicy | undefined {
    return this.policies.get(id);
  }

  public listPolicies(): DecisionPolicy[] {
    return Array.from(this.policies.values());
  }

  public savePolicy(policyData: Omit<DecisionPolicy, 'sha256' | 'createdAt' | 'updatedAt'>): DecisionPolicy {
    const now = new Date().toISOString();
    const policyContent = {
      id: policyData.id,
      version: policyData.version,
      title: policyData.title,
      domain: policyData.domain,
      criteria: policyData.criteria,
      outcomeType: policyData.outcomeType,
      oversight: policyData.oversight,
      explainConfig: policyData.explainConfig,
      receiptConfig: policyData.receiptConfig,
    };

    const policyHash = sha256(policyContent);
    const fullPolicy: DecisionPolicy = {
      ...policyData,
      sha256: policyHash,
      createdAt: now,
      updatedAt: now,
    };

    this.policies.set(fullPolicy.id, fullPolicy);
    return fullPolicy;
  }
}

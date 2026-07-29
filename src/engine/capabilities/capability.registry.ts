/**
 * QelomaVerdict - Capability Plugin Registry
 * Manages registered capability plugins and provides self-describing introspection.
 */

import { CapabilityId } from '../types';
import { ICapabilityPlugin } from './capability.interface';
import { EvidenceCapabilityPlugin } from './evidence.plugin';
import { CriteriaCapabilityPlugin } from './criteria.plugin';
import { DecideCapabilityPlugin } from './decide.plugin';
import { AttestCapabilityPlugin } from './attest.plugin';
import { ExplainCapabilityPlugin } from './explain.plugin';
import { ContestCapabilityPlugin } from './contest.plugin';
import { LedgerService } from '../ledger/ledger.service';

export class CapabilityRegistry {
  private plugins = new Map<CapabilityId, ICapabilityPlugin>();

  constructor(ledgerService: LedgerService) {
    this.register(new EvidenceCapabilityPlugin());
    this.register(new CriteriaCapabilityPlugin());
    this.register(new DecideCapabilityPlugin());
    this.register(new AttestCapabilityPlugin(ledgerService));
    this.register(new ExplainCapabilityPlugin());
    this.register(new ContestCapabilityPlugin());
  }

  public register(plugin: ICapabilityPlugin): void {
    this.plugins.set(plugin.id, plugin);
  }

  public get(id: CapabilityId): ICapabilityPlugin {
    const plugin = this.plugins.get(id);
    if (!plugin) {
      throw new Error(`Capability plugin '${id}' is not registered.`);
    }
    return plugin;
  }

  public listCapabilities(): Array<{
    id: CapabilityId;
    name: string;
    description: string;
    confidenceGate: number;
    inputSchema: Record<string, any>;
    outputSchema: Record<string, any>;
  }> {
    return Array.from(this.plugins.values()).map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      confidenceGate: p.confidenceGate,
      inputSchema: p.inputSchema,
      outputSchema: p.outputSchema,
    }));
  }
}

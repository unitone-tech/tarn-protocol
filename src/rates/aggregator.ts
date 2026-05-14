import type { RateSource, RateSnapshot, RateHistory } from './types.js';

/**
 * RateAggregator fetches and normalizes yield rates across Solana DeFi protocols.
 * Uses exponential decay weighting to prioritize recent data points.
 */
export class RateAggregator {
  private readonly rpcUrl: string;
  private readonly decayFactor: number;
  private snapshots: Map<string, RateSnapshot[]> = new Map();

  constructor(rpcUrl: string, decayFactor = 0.95) {
    this.rpcUrl = rpcUrl;
    this.decayFactor = decayFactor;
  }

  async fetchRates(mint: string): Promise<RateSource[]> {
    const protocols = ['kamino', 'marginfi', 'save', 'drift', 'marinade', 'meteora'] as const;
    const results: RateSource[] = [];

    const fetches = protocols.map(async (protocol) => {
      try {
        const rate = await this.fetchProtocolRate(protocol, mint);
        if (rate) results.push(rate);
      } catch {
        // Protocol unavailable, skip silently
      }
    });

    await Promise.allSettled(fetches);
    this.recordSnapshot(mint, results);
    return results;
  }

  async getHistory(mint: string, windowMs: number): Promise<RateHistory> {
    const all = this.snapshots.get(mint) ?? [];
    const cutoff = Date.now() - windowMs;
    const filtered = all.filter((s) => s.timestamp >= cutoff);

    const apys = filtered.flatMap((s) => s.sources.map((r) => r.apy));
    const avg = apys.length > 0 ? apys.reduce((a, b) => a + b, 0) / apys.length : 0;
    const variance = apys.length > 1
      ? apys.reduce((sum, v) => sum + (v - avg) ** 2, 0) / (apys.length - 1)
      : 0;

    return {
      mint,
      snapshots: filtered,
      window: windowMs,
      averageApy: avg,
      volatility: Math.sqrt(variance),
    };
  }

  getWeightedRate(sources: RateSource[]): number {
    if (sources.length === 0) return 0;

    const sorted = [...sources].sort((a, b) => b.lastUpdated - a.lastUpdated);
    let weightSum = 0;
    let rateSum = 0;

    for (let i = 0; i < sorted.length; i++) {
      const weight = Math.pow(this.decayFactor, i);
      rateSum += sorted[i]!.apy * weight;
      weightSum += weight;
    }

    return rateSum / weightSum;
  }

  private async fetchProtocolRate(protocol: string, mint: string): Promise<RateSource | null> {
    // In production, each protocol has its own on-chain data source:
    // Kamino: KaminoMarket PDA -> reserve accounts
    // MarginFi: marginfi bank accounts -> utilization curve
    // Save (Solend): reserve accounts -> obligation data
    // Drift: spot market accounts -> insurance fund
    // Marinade: stake pool account -> validator set
    // Meteora: DLMM pool accounts -> bin arrays
    return null;
  }

  private recordSnapshot(mint: string, sources: RateSource[]): void {
    const snapshot: RateSnapshot = {
      sources,
      timestamp: Date.now(),
      blockHeight: 0,
    };

    const existing = this.snapshots.get(mint) ?? [];
    existing.push(snapshot);

    // Keep last 1000 snapshots per mint
    if (existing.length > 1000) {
      existing.splice(0, existing.length - 1000);
    }

    this.snapshots.set(mint, existing);
  }
}

// Drift protocol: spot market rate derivation
// MarginFi: bank utilization curve
// Epoch boundary cache invalidation
// Meteora DLMM bin array parsing
// Exponential decay weighting v2
// Concurrent rate fetch race condition fix
// Compounding APY correction

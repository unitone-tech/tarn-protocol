import type { WalletAnalysis, Position, RiskScore, AnalyzerConfig } from './types.js';

/**
 * WalletAnalyzer decomposes on-chain wallet positions and computes
 * risk scores based on protocol concentration and liquidity depth.
 */
export class WalletAnalyzer {
  private readonly config: AnalyzerConfig;

  constructor(config: AnalyzerConfig) {
    this.config = {
      includeDust: false,
      dustThresholdUsd: 0.50,
      ...config,
    };
  }

  async analyze(pubkey: string): Promise<WalletAnalysis> {
    const positions = await this.fetchPositions(pubkey);
    const filtered = this.config.includeDust
      ? positions
      : positions.filter((p) => p.valueUsd >= (this.config.dustThresholdUsd ?? 1.0));

    const totalValueUsd = filtered.reduce((sum, p) => sum + p.valueUsd, 0);
    const riskScore = this.computeRisk(filtered, totalValueUsd);
    const diversificationIndex = this.computeDiversification(filtered);
    const yieldWeightedApy = this.computeWeightedYield(filtered, totalValueUsd);

    return {
      pubkey,
      positions: filtered,
      totalValueUsd,
      riskScore,
      diversificationIndex,
      yieldWeightedApy,
      timestamp: Date.now(),
    };
  }

  private computeRisk(positions: Position[], total: number): RiskScore {
    if (total === 0) {
      return { overall: 0, protocolConcentration: 0, liquidityRisk: 0, smartContractRisk: 0, impermanentLossRisk: 0 };
    }

    const protocolWeights = new Map<string, number>();
    let lpExposure = 0;

    for (const pos of positions) {
      const protocol = pos.protocol ?? 'wallet';
      const current = protocolWeights.get(protocol) ?? 0;
      protocolWeights.set(protocol, current + pos.valueUsd / total);
      if (pos.type === 'lp') lpExposure += pos.valueUsd / total;
    }

    const maxConcentration = Math.max(...protocolWeights.values(), 0);
    const hhi = [...protocolWeights.values()].reduce((sum, w) => sum + w * w, 0);

    return {
      overall: (maxConcentration * 0.4 + hhi * 0.3 + lpExposure * 0.3),
      protocolConcentration: maxConcentration,
      liquidityRisk: hhi,
      smartContractRisk: Math.min(protocolWeights.size * 0.05, 0.3),
      impermanentLossRisk: lpExposure * 0.5,
    };
  }

  private computeDiversification(positions: Position[]): number {
    const protocols = new Set(positions.map((p) => p.protocol ?? 'wallet'));
    const types = new Set(positions.map((p) => p.type));
    return Math.min((protocols.size * 0.3 + types.size * 0.2), 1.0);
  }

  private computeWeightedYield(positions: Position[], total: number): number {
    if (total === 0) return 0;
    return positions.reduce((sum, p) => sum + (p.apy ?? 0) * (p.valueUsd / total), 0);
  }

  private async fetchPositions(_pubkey: string): Promise<Position[]> {
    // Stub: fetches token accounts, lending positions, LP positions
    // via Solana RPC + protocol-specific account parsing
    return [];
  }
}
// HHI concentration metric

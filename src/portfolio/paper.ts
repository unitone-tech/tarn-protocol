import type { Allocation, SimulationResult, PortfolioSnapshot, PortfolioConfig } from './types.js';

/**
 * PaperPortfolio simulates yield allocations without committing capital.
 * Tracks hypothetical positions and computes risk-adjusted returns.
 */
export class PaperPortfolio {
  private readonly config: PortfolioConfig;
  private snapshots: PortfolioSnapshot[] = [];
  private currentId = 0;

  constructor(config: PortfolioConfig) {
    this.config = config;
  }

  simulate(allocations: Allocation[], periodDays = 30): SimulationResult {
    const totalAllocated = allocations.reduce((sum, a) => sum + a.amount, 0);
    if (totalAllocated > this.config.initialCapital) {
      throw new Error(`Allocation ${totalAllocated} exceeds capital ${this.config.initialCapital}`);
    }

    const projectedApy = allocations.reduce((sum, a) => {
      const weight = a.amount / totalAllocated;
      return sum + this.estimateApy(a) * weight;
    }, 0);

    const annualYield = totalAllocated * (projectedApy / 100);
    const periodYield = annualYield * (periodDays / 365);

    // Risk metrics (simplified Monte Carlo proxy)
    const volatility = this.estimateVolatility(allocations);
    const riskFreeRate = 0.045; // SOL staking baseline
    const excessReturn = (projectedApy / 100) - riskFreeRate;
    const sharpe = volatility > 0 ? excessReturn / volatility : 0;
    const maxDrawdown = volatility * 2.5; // 2.5 sigma event

    return {
      allocations,
      projectedApy,
      projectedYieldUsd: periodYield,
      period: periodDays,
      riskAdjustedReturn: projectedApy * (1 - maxDrawdown),
      sharpeRatio: sharpe,
      maxDrawdown,
      timestamp: Date.now(),
    };
  }

  createSnapshot(allocations: Allocation[], totalValueUsd: number): PortfolioSnapshot {
    const snapshot: PortfolioSnapshot = {
      id: `snap_${++this.currentId}`,
      allocations,
      totalValueUsd,
      unrealizedPnl: 0,
      realizedPnl: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    this.snapshots.push(snapshot);
    return snapshot;
  }

  getSnapshots(): PortfolioSnapshot[] {
    return [...this.snapshots];
  }

  private estimateApy(allocation: Allocation): number {
    const baseRates: Record<string, number> = {
      kamino: 7.2,
      marginfi: 6.8,
      save: 5.9,
      drift: 8.1,
      marinade: 7.5,
      meteora: 9.3,
      jito: 7.8,
    };
    return baseRates[allocation.protocol] ?? 5.0;
  }

  private estimateVolatility(allocations: Allocation[]): number {
    const volMap: Record<string, number> = {
      kamino: 0.08,
      marginfi: 0.10,
      save: 0.06,
      drift: 0.14,
      marinade: 0.04,
      meteora: 0.16,
      jito: 0.05,
    };

    const totalAmount = allocations.reduce((s, a) => s + a.amount, 0);
    return allocations.reduce((sum, a) => {
      const weight = a.amount / totalAmount;
      const vol = volMap[a.protocol] ?? 0.10;
      return sum + vol * weight;
    }, 0);
  }
}
// Sharpe ratio calculation
// Max drawdown estimate

import type { ProtocolId } from '../engine/types.js';

export interface Allocation {
  protocol: ProtocolId;
  pool: string;
  mint: string;
  percentage: number;
  amount: number;
}

export interface SimulationResult {
  allocations: Allocation[];
  projectedApy: number;
  projectedYieldUsd: number;
  period: number;
  riskAdjustedReturn: number;
  sharpeRatio: number;
  maxDrawdown: number;
  timestamp: number;
}

export interface PortfolioSnapshot {
  id: string;
  allocations: Allocation[];
  totalValueUsd: number;
  unrealizedPnl: number;
  realizedPnl: number;
  createdAt: number;
  updatedAt: number;
}

export interface PortfolioConfig {
  initialCapital: number;
  rebalanceThreshold: number;
  maxSlippage: number;
}

import type { ProtocolId } from '../engine/types.js';

export interface RateSource {
  protocol: ProtocolId;
  pool: string;
  mint: string;
  apy: number;
  apyBase: number;
  apyReward: number;
  tvl: number;
  utilization: number;
  lastUpdated: number;
}

export interface RateSnapshot {
  sources: RateSource[];
  timestamp: number;
  blockHeight: number;
}

export interface RateHistory {
  mint: string;
  snapshots: RateSnapshot[];
  window: number;
  averageApy: number;
  volatility: number;
}

export interface AggregatorConfig {
  rpcUrl: string;
  refreshIntervalMs?: number;
  decayFactor?: number;
  maxAge?: number;
}
// Rate snapshot persistence layer
// Historical rate window queries

import type { PublicKey } from '@solana/web3.js';

export type ProtocolId =
  | 'kamino'
  | 'marginfi'
  | 'save'
  | 'drift'
  | 'marinade'
  | 'meteora'
  | 'jito';

export interface Protocol {
  id: ProtocolId;
  name: string;
  programId: string;
  category: 'lending' | 'lp' | 'staking' | 'derivatives';
  enabled: boolean;
}

export interface Pool {
  id: string;
  protocol: ProtocolId;
  mintA: string;
  mintB?: string;
  tvl: number;
  apy: number;
  apyBase: number;
  apyReward: number;
  utilization?: number;
  liquidityDepth: number;
}

export interface RouteParams {
  mint: string;
  amount: number;
  strategy: 'max-yield' | 'balanced' | 'conservative';
  maxProtocols?: number;
  excludeProtocols?: ProtocolId[];
  minLiquidity?: number;
}

export interface RouteStep {
  protocol: ProtocolId;
  pool: string;
  allocation: number;
  expectedApy: number;
  risk: number;
}

export interface Route {
  steps: RouteStep[];
  expectedApy: number;
  weightedRisk: number;
  totalAllocation: number;
  mint: string;
  timestamp: number;
}

export interface RouterConfig {
  rpcUrl: string;
  protocols: ProtocolId[];
  cacheTtlMs?: number;
  maxConcurrentFetches?: number;
}
// Protocol adapter interface
// Slippage calculation utilities

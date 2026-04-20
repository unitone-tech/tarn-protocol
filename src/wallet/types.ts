export interface Position {
  mint: string;
  symbol: string;
  balance: number;
  valueUsd: number;
  protocol?: string;
  pool?: string;
  apy?: number;
  type: 'token' | 'lending' | 'lp' | 'staking' | 'derivative';
}

export interface RiskScore {
  overall: number;
  protocolConcentration: number;
  liquidityRisk: number;
  smartContractRisk: number;
  impermanentLossRisk: number;
}

export interface WalletAnalysis {
  pubkey: string;
  positions: Position[];
  totalValueUsd: number;
  riskScore: RiskScore;
  diversificationIndex: number;
  yieldWeightedApy: number;
  timestamp: number;
}

export interface AnalyzerConfig {
  rpcUrl: string;
  includeDust?: boolean;
  dustThresholdUsd?: number;
}
// Risk scoring v2

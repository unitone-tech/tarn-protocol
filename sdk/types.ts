import type { Route, RouteParams, ProtocolId } from '../src/engine/types.js';
import type { RateSnapshot, RateHistory } from '../src/rates/types.js';
import type { WalletAnalysis } from '../src/wallet/types.js';
import type { Allocation, SimulationResult } from '../src/portfolio/types.js';

export interface TarnClientConfig {
  rpcUrl: string;
  protocols?: ProtocolId[];
  apiKey?: string;
  timeout?: number;
}

export interface TarnClientInterface {
  findRoute(params: RouteParams): Promise<Route>;
  findRoutes(params: RouteParams, limit?: number): Promise<Route[]>;
  getRates(protocol?: ProtocolId): Promise<RateSnapshot>;
  getHistoricalRates(mint: string, windowMs: number): Promise<RateHistory>;
  analyzeWallet(pubkey: string): Promise<WalletAnalysis>;
  simulate(allocations: Allocation[], periodDays?: number): Promise<SimulationResult>;
}

export type { Route, RouteParams, ProtocolId, RateSnapshot, RateHistory, WalletAnalysis, Allocation, SimulationResult };


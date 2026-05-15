import type { TarnClientConfig, TarnClientInterface } from './types.js';
import type { Route, RouteParams, ProtocolId, RateSnapshot, RateHistory, WalletAnalysis, Allocation, SimulationResult } from './types.js';
import { YieldRouter } from '../src/engine/router.js';
import { RateAggregator } from '../src/rates/aggregator.js';
import { WalletAnalyzer } from '../src/wallet/analyzer.js';
import { PaperPortfolio } from '../src/portfolio/paper.js';

/**
 * TarnClient is the primary SDK interface for Tarn Protocol.
 * Provides unified access to yield routing, rate aggregation,
 * wallet analysis, and portfolio simulation.
 */
export class TarnClient implements TarnClientInterface {
  private readonly router: YieldRouter;
  private readonly aggregator: RateAggregator;
  private readonly analyzer: WalletAnalyzer;
  private readonly portfolio: PaperPortfolio;

  constructor(config: TarnClientConfig) {
    const protocols = config.protocols ?? ['kamino', 'marginfi', 'save', 'drift', 'marinade'];

    this.router = new YieldRouter({
      rpcUrl: config.rpcUrl,
      protocols,
    });

    this.aggregator = new RateAggregator(config.rpcUrl);

    this.analyzer = new WalletAnalyzer({
      rpcUrl: config.rpcUrl,
    });

    this.portfolio = new PaperPortfolio({
      initialCapital: 0,
      rebalanceThreshold: 0.05,
      maxSlippage: 0.01,
    });
  }

  async findRoute(params: RouteParams): Promise<Route> {
    return this.router.findRoute(params);
  }

  async findRoutes(params: RouteParams, limit?: number): Promise<Route[]> {
    return this.router.findRoutes(params, limit);
  }

  async getRates(protocol?: ProtocolId): Promise<RateSnapshot> {
    const mint = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'; // USDC default
    const sources = await this.aggregator.fetchRates(mint);
    const filtered = protocol
      ? sources.filter((s) => s.protocol === protocol)
      : sources;

    return {
      sources: filtered,
      timestamp: Date.now(),
      blockHeight: 0,
    };
  }

  async getHistoricalRates(mint: string, windowMs: number): Promise<RateHistory> {
    return this.aggregator.getHistory(mint, windowMs);
  }

  async analyzeWallet(pubkey: string): Promise<WalletAnalysis> {
    return this.analyzer.analyze(pubkey);
  }

  async simulate(allocations: Allocation[], periodDays = 30): Promise<SimulationResult> {
    return this.portfolio.simulate(allocations, periodDays);
  }
}

export type { TarnClientConfig, TarnClientInterface } from './types.js';
// Multi-protocol route comparison


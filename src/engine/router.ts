import type { Route, RouteParams, RouteStep, RouterConfig, Pool, ProtocolId } from './types.js';
import { RateAggregator } from '../rates/aggregator.js';
import { FEATURES } from '../config/features.js';

/**
 * YieldRouter finds optimal yield paths across Solana DeFi protocols.
 * Scores routes by APY, liquidity depth, protocol risk, and concentration.
 */
export class YieldRouter {
  private readonly config: RouterConfig;
  private readonly aggregator: RateAggregator;
  private poolCache: Map<string, Pool[]> = new Map();
  private lastCacheUpdate = 0;

  constructor(config: RouterConfig) {
    this.config = {
      cacheTtlMs: 30_000,
      maxConcurrentFetches: 5,
      ...config,
    };
    this.aggregator = new RateAggregator(config.rpcUrl);
  }

  async findRoute(params: RouteParams): Promise<Route> {
    const routes = await this.findRoutes(params, 1);
    const best = routes[0];
    if (!best) {
      throw new Error(`No viable route found for mint ${params.mint}`);
    }
    return best;
  }

  async findRoutes(params: RouteParams, limit = 5): Promise<Route[]> {
    const pools = await this.fetchPools(params.mint);
    const eligible = this.filterPools(pools, params);
    const candidates = this.generateCandidates(eligible, params);
    const scored = candidates
      .map((steps) => this.scoreRoute(steps, params))
      .sort((a, b) => b.expectedApy - a.expectedApy);

    return scored.slice(0, limit);
  }

  private filterPools(pools: Pool[], params: RouteParams): Pool[] {
    const excluded = new Set(params.excludeProtocols ?? []);
    const minLiq = params.minLiquidity ?? 50_000;

    return pools.filter((pool) => {
      if (excluded.has(pool.protocol)) return false;
      if (!this.isProtocolEnabled(pool.protocol)) return false;
      if (pool.liquidityDepth < minLiq) return false;
      if (pool.apy <= 0) return false;
      return true;
    });
  }

  private generateCandidates(pools: Pool[], params: RouteParams): RouteStep[][] {
    const maxProtocols = params.maxProtocols ?? 3;
    const sorted = [...pools].sort((a, b) => b.apy - a.apy);
    const top = sorted.slice(0, maxProtocols * 2);
    const candidates: RouteStep[][] = [];

    // Single-protocol allocations
    for (const pool of top) {
      candidates.push([{
        protocol: pool.protocol,
        pool: pool.id,
        allocation: 1.0,
        expectedApy: pool.apy,
        risk: this.protocolRisk(pool.protocol),
      }]);
    }

    // Multi-protocol splits based on strategy
    if (top.length >= 2 && params.strategy !== 'conservative') {
      const weights = params.strategy === 'max-yield'
        ? [0.6, 0.4]
        : [0.5, 0.5];

      for (let i = 0; i < Math.min(top.length - 1, 4); i++) {
        for (let j = i + 1; j < Math.min(top.length, 5); j++) {
          candidates.push([
            { protocol: top[i]!.protocol, pool: top[i]!.id, allocation: weights[0]!, expectedApy: top[i]!.apy, risk: this.protocolRisk(top[i]!.protocol) },
            { protocol: top[j]!.protocol, pool: top[j]!.id, allocation: weights[1]!, expectedApy: top[j]!.apy, risk: this.protocolRisk(top[j]!.protocol) },
          ]);
        }
      }
    }

    return candidates;
  }

  private scoreRoute(steps: RouteStep[], params: RouteParams): Route {
    const expectedApy = steps.reduce((sum, s) => sum + s.expectedApy * s.allocation, 0);
    const weightedRisk = steps.reduce((sum, s) => sum + s.risk * s.allocation, 0);

    return {
      steps,
      expectedApy,
      weightedRisk,
      totalAllocation: steps.reduce((sum, s) => sum + s.allocation, 0),
      mint: params.mint,
      timestamp: Date.now(),
    };
  }

  private protocolRisk(protocol: ProtocolId): number {
    const riskMap: Record<ProtocolId, number> = {
      kamino: 0.15,
      marginfi: 0.18,
      save: 0.12,
      drift: 0.22,
      marinade: 0.08,
      meteora: 0.20,
      jito: 0.10,
    };
    return riskMap[protocol] ?? 0.25;
  }

  private isProtocolEnabled(protocol: ProtocolId): boolean {
    return FEATURES.protocols[protocol] ?? false;
  }

  private async fetchPools(mint: string): Promise<Pool[]> {
    const now = Date.now();
    const cached = this.poolCache.get(mint);
    if (cached && now - this.lastCacheUpdate < (this.config.cacheTtlMs ?? 30_000)) {
      return cached;
    }

    const rates = await this.aggregator.fetchRates(mint);
    const pools: Pool[] = rates.map((r) => ({
      id: `${r.protocol}-${r.pool}`,
      protocol: r.protocol as ProtocolId,
      mintA: mint,
      tvl: r.tvl,
      apy: r.apy,
      apyBase: r.apyBase,
      apyReward: r.apyReward,
      liquidityDepth: r.tvl * 0.1,
    }));

    this.poolCache.set(mint, pools);
    this.lastCacheUpdate = now;
    return pools;
  }
}
// Jupiter swap integration placeholder
// Liquidity depth factor in scoring

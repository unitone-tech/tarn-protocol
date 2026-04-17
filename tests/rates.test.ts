import { describe, it, expect, beforeEach } from 'vitest';
import { RateAggregator } from '../src/rates/aggregator.js';
import type { RateSource } from '../src/rates/types.js';

describe('RateAggregator', () => {
  let aggregator: RateAggregator;

  beforeEach(() => {
    aggregator = new RateAggregator('https://api.mainnet-beta.solana.com');
  });

  it('should instantiate with default decay factor', () => {
    expect(aggregator).toBeDefined();
  });

  it('should compute weighted rate with decay', () => {
    const sources: RateSource[] = [
      { protocol: 'kamino', pool: 'usdc-main', mint: 'USDC', apy: 8.0, apyBase: 6.0, apyReward: 2.0, tvl: 50_000_000, utilization: 0.75, lastUpdated: Date.now() },
      { protocol: 'marginfi', pool: 'usdc-lend', mint: 'USDC', apy: 7.5, apyBase: 7.5, apyReward: 0, tvl: 30_000_000, utilization: 0.82, lastUpdated: Date.now() - 10_000 },
      { protocol: 'save', pool: 'usdc-pool', mint: 'USDC', apy: 6.2, apyBase: 6.2, apyReward: 0, tvl: 20_000_000, utilization: 0.65, lastUpdated: Date.now() - 20_000 },
    ];

    const weighted = aggregator.getWeightedRate(sources);
    expect(weighted).toBeGreaterThan(7.0);
    expect(weighted).toBeLessThan(8.0);
  });

  it('should return 0 for empty sources', () => {
    const weighted = aggregator.getWeightedRate([]);
    expect(weighted).toBe(0);
  });

  it('should track rate history over time', async () => {
    const mint = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

    await aggregator.fetchRates(mint);
    await aggregator.fetchRates(mint);

    const history = await aggregator.getHistory(mint, 60_000);
    expect(history.mint).toBe(mint);
    expect(history.snapshots.length).toBeGreaterThanOrEqual(2);
    expect(history.window).toBe(60_000);
  });
});


import { describe, it, expect, beforeEach } from 'vitest';
import { YieldRouter } from '../src/engine/router.js';
import type { RouteParams } from '../src/engine/types.js';

describe('YieldRouter', () => {
  let router: YieldRouter;

  beforeEach(() => {
    router = new YieldRouter({
      rpcUrl: 'https://api.mainnet-beta.solana.com',
      protocols: ['kamino', 'marginfi', 'save', 'drift', 'marinade'],
    });
  });

  it('should instantiate with default config', () => {
    expect(router).toBeDefined();
  });

  it('should throw when no route is found for unknown mint', async () => {
    const params: RouteParams = {
      mint: '11111111111111111111111111111111',
      amount: 100,
      strategy: 'max-yield',
    };

    await expect(router.findRoute(params)).rejects.toThrow('No viable route found');
  });

  it('should respect maxProtocols constraint', async () => {
    const params: RouteParams = {
      mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      amount: 10_000,
      strategy: 'balanced',
      maxProtocols: 2,
    };

    const routes = await router.findRoutes(params, 10);
    for (const route of routes) {
      expect(route.steps.length).toBeLessThanOrEqual(2);
    }
  });

  it('should exclude specified protocols', async () => {
    const params: RouteParams = {
      mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      amount: 5_000,
      strategy: 'max-yield',
      excludeProtocols: ['drift', 'meteora'],
    };

    const routes = await router.findRoutes(params);
    for (const route of routes) {
      for (const step of route.steps) {
        expect(step.protocol).not.toBe('drift');
        expect(step.protocol).not.toBe('meteora');
      }
    }
  });

  it('should return routes sorted by expected APY descending', async () => {
    const params: RouteParams = {
      mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      amount: 50_000,
      strategy: 'max-yield',
    };

    const routes = await router.findRoutes(params, 5);
    for (let i = 1; i < routes.length; i++) {
      expect(routes[i - 1]!.expectedApy).toBeGreaterThanOrEqual(routes[i]!.expectedApy);
    }
  });
});


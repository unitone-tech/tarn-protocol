/**
 * Feature flags for protocol support and experimental features.
 * Toggle protocols without code changes during rollout.
 */
export interface FeatureFlags {
  protocols: {
    kamino: boolean;
    marginfi: boolean;
    save: boolean;
    drift: boolean;
    marinade: boolean;
    meteora: boolean;
    jito: boolean;
  };
  routing: {
    multiHop: boolean;
    slippageAware: boolean;
    mevProtection: boolean;
  };
  experimental: {
    paperPortfolio: boolean;
    historicalRates: boolean;
    jupiterRebalance: boolean;
  };
}

export const FEATURES: FeatureFlags = {
  protocols: {
    kamino: true,
    marginfi: true,
    save: true,
    drift: true,
    marinade: true,
    meteora: true,
    jito: false,
  },
  routing: {
    multiHop: false,
    slippageAware: true,
    mevProtection: false,
  },
  experimental: {
    paperPortfolio: true,
    historicalRates: true,
    jupiterRebalance: true,
  },
};
// Jito MEV protection stub

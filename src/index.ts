export { YieldRouter } from './engine/router.js';
export { RateAggregator } from './rates/aggregator.js';
export { WalletAnalyzer } from './wallet/analyzer.js';
export { PaperPortfolio } from './portfolio/paper.js';
export { FEATURES } from './config/features.js';

export type { Route, Pool, Protocol, RouteParams } from './engine/types.js';
export type { RateSnapshot, RateHistory, RateSource } from './rates/types.js';
export type { WalletAnalysis, Position, RiskScore } from './wallet/types.js';
export type { Allocation, SimulationResult, PortfolioSnapshot } from './portfolio/types.js';


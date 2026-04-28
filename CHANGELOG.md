# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.5.0] - 2026-05-20

### Added
- Paper portfolio simulation engine
- Meteora DLMM pool support (alpha)
- Historical rate queries with configurable time windows
- SDK `simulate()` method

### Changed
- Rate aggregator now uses exponential decay weighting
- Improved route scoring with liquidity depth factor

### Fixed
- Race condition in concurrent rate fetches
- Incorrect APY calculation for compounding protocols

## [0.4.0] - 2026-04-28

### Added
- Jupiter swap integration for rebalancing routes
- Wallet position decomposition
- Risk scoring based on protocol concentration
- Multi-protocol route comparison

### Changed
- Router now considers slippage in path optimization
- Upgraded @solana/web3.js to 1.98.x

### Fixed
- Stale rate cache not invalidating on epoch boundary

## [0.3.0] - 2026-04-10

### Added
- Drift protocol adapter
- MarginFi lending rate support
- Feature flag system for protocol toggles
- Rate snapshot persistence

### Changed
- Refactored protocol adapters to use common interface
- Improved error handling in RPC calls

## [0.2.0] - 2026-03-22

### Added
- Rate aggregation across Kamino, Save, Marinade
- Basic wallet analysis (token balances + positions)
- SDK client with typed responses
- CI pipeline with automated tests

### Changed
- Moved to monorepo-style src/ layout

## [0.1.0] - 2026-03-01

### Added
- Initial project scaffold
- Core routing engine with single-protocol support
- TypeScript strict configuration
- Basic test infrastructure


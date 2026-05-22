<div align="center">

# Tarn Protocol

**AI Router for Solana Yield**

[![Stars](https://img.shields.io/badge/stars-61-black?style=flat-square)](https://github.com/unitone-tech/tarn-protocol)
[![License](https://img.shields.io/badge/license-MIT-black?style=flat-square)](./LICENSE)
[![CI](https://img.shields.io/badge/CI-passing-black?style=flat-square)](https://github.com/unitone-tech/tarn-protocol/actions)
[![Version](https://img.shields.io/badge/v0.5.0-black?style=flat-square)](./CHANGELOG.md)

[Documentation](https://tarnprotocol.xyz/docs) | [API Reference](./docs/api.md) | [Architecture](./docs/architecture.md)

</div>

---

## Overview

Tarn is an intelligent yield routing engine for Solana DeFi. It aggregates rates across lending protocols, liquidity pools, and staking derivatives to find optimal yield paths for any portfolio size.

## Features

| Feature | Description | Status |
|---------|-------------|--------|
| **Multi-Protocol Routing** | Route across Kamino, MarginFi, Save, Drift, Marinade | Stable |
| **Rate Aggregation** | Real-time APY/APR aggregation with decay weighting | Stable |
| **Wallet Analysis** | Position decomposition and risk scoring | Stable |
| **Paper Portfolio** | Simulate allocations before committing capital | Beta |
| **Jupiter Integration** | Swap routing via Jupiter aggregator for rebalancing | Beta |
| **Meteora DLMM** | Dynamic liquidity market maker pool support | Alpha |

## Quick Start

```bash
npm install @tarn/protocol
```

```typescript
import { TarnClient } from '@tarn/protocol/sdk';

const tarn = new TarnClient({
  rpcUrl: process.env.SOLANA_RPC_URL,
  protocols: ['kamino', 'marginfi', 'save', 'drift'],
});

// Find optimal yield route for USDC
const route = await tarn.findRoute({
  mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // USDC
  amount: 10_000,
  strategy: 'max-yield',
});

console.log(route.expectedApy); // 8.42%
console.log(route.path);        // [{ protocol: 'kamino', pool: 'USDC-SOL', allocation: 0.6 }, ...]
```

## Architecture

```
src/
  engine/      — Core routing engine and path optimization
  rates/       — Protocol rate aggregation layer
  wallet/      — On-chain wallet analysis
  portfolio/   — Paper portfolio simulation
  config/      — Feature flags and protocol registry
sdk/           — Client SDK for external consumers
tests/         — Unit and integration tests
docs/          — Architecture and API documentation
```

See [docs/architecture.md](./docs/architecture.md) for the full system design.

## API

The routing engine exposes a minimal surface:

```typescript
// Core routing
tarn.findRoute(params: RouteParams): Promise<Route>
tarn.findRoutes(params: RouteParams, limit?: number): Promise<Route[]>

// Rate queries
tarn.getRates(protocol?: string): Promise<RateSnapshot[]>
tarn.getHistoricalRates(mint: string, window: number): Promise<RateHistory>

// Wallet
tarn.analyzeWallet(pubkey: string): Promise<WalletAnalysis>

// Portfolio simulation
tarn.simulate(allocation: Allocation[]): Promise<SimulationResult>
```

Full reference: [docs/api.md](./docs/api.md)

## Roadmap

- [x] Multi-protocol rate aggregation
- [x] Basic yield routing (single-hop)
- [x] Wallet position analysis
- [x] Paper portfolio tracking
- [ ] Multi-hop routing with swap optimization
- [ ] Jito MEV-aware execution
- [ ] Governance-weighted protocol scoring
- [ ] Telegram bot interface
- [ ] On-chain program (Anchor)

## Development

```bash
git clone https://github.com/unitone-tech/tarn-protocol.git
cd tarn-protocol
npm install
npm run build
npm test
```

## License

[MIT](./LICENSE) - 2026 Tarn Protocol

---

<div align="center">

[tarnprotocol.xyz](https://tarnprotocol.xyz) | [@tarnprotocol](https://x.com/tarnprotocol)

</div>



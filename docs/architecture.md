# Architecture

## System Overview

Tarn Protocol is structured as a modular yield routing engine with clear separation between data ingestion, computation, and client interfaces.

```
+---------------------------------------------------+
|                   SDK / Client                     |
+---------------------------------------------------+
|                 Routing Engine                     |
|  +----------+  +----------+  +--------------+    |
|  |   Route  |  |  Score   |  |  Candidate   |    |
|  |  Builder |  |  Engine  |  |  Generator   |    |
|  +----------+  +----------+  +--------------+    |
+---------------------------------------------------+
|               Rate Aggregation                    |
|  +----------+  +----------+  +--------------+    |
|  | Protocol |  |  Decay   |  |   History    |    |
|  | Adapters |  | Weighter |  |   Storage    |    |
|  +----------+  +----------+  +--------------+    |
+---------------------------------------------------+
|              Solana RPC Layer                      |
|  +----------+  +----------+  +--------------+    |
|  |  Account |  |   TX     |  |    Event     |    |
|  |  Fetcher |  | Builder  |  |   Listener   |    |
|  +----------+  +----------+  +--------------+    |
+---------------------------------------------------+
```

## Core Components

### Routing Engine (`src/engine/`)

The router generates candidate allocations and scores them based on:
- Expected APY (base + reward)
- Protocol risk weight
- Liquidity depth
- Concentration penalty (Herfindahl-Hirschman Index)

Strategy profiles adjust scoring weights:
- `max-yield`: APY-dominant, higher risk tolerance
- `balanced`: Equal weight APY and risk
- `conservative`: Risk-dominant, prefers battle-tested protocols

### Rate Aggregation (`src/rates/`)

Fetches real-time rates from protocol accounts on-chain. Uses exponential decay weighting so recent observations matter more than stale data.

Supported protocols and their data sources:
- **Kamino**: KaminoMarket PDA, reserve accounts
- **MarginFi**: Bank accounts, utilization curves
- **Save (Solend)**: Reserve accounts, obligation data
- **Drift**: Spot market accounts, insurance fund
- **Marinade**: Stake pool account, validator set
- **Meteora**: DLMM pool accounts, bin arrays

### Wallet Analysis (`src/wallet/`)

Decomposes a wallet into typed positions:
1. Token balances (SPL token accounts)
2. Lending deposits (protocol obligation accounts)
3. LP positions (pool share tokens)
4. Staking derivatives (mSOL, jitoSOL, bSOL)

Risk scoring uses protocol concentration (HHI) and type diversification.

### Paper Portfolio (`src/portfolio/`)

Simulation engine for testing allocations before committing capital. Computes:
- Projected APY over configurable period
- Sharpe ratio against SOL staking baseline
- Maximum drawdown estimate (2.5-sigma)
- Risk-adjusted return

## Data Flow

1. Client calls `findRoute(params)`
2. Router fetches current rates via Aggregator
3. Aggregator queries each protocol adapter in parallel
4. Router filters pools by params (min liquidity, excluded protocols)
5. Candidate generator produces single and multi-protocol allocations
6. Score engine ranks candidates
7. Top N routes returned to client

## Configuration

Feature flags (`src/config/features.ts`) control protocol enablement at runtime without code changes. Protocols can be toggled independently during gradual rollout or incident response.

# API Reference

## TarnClient

The primary interface for interacting with Tarn Protocol.

### Constructor

```typescript
new TarnClient(config: TarnClientConfig)
```

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `rpcUrl` | `string` | Yes | Solana RPC endpoint URL |
| `protocols` | `ProtocolId[]` | No | Protocols to include (default: all enabled) |
| `apiKey` | `string` | No | API key for hosted service |
| `timeout` | `number` | No | Request timeout in ms (default: 30000) |

---

### findRoute

Find the optimal yield route for a given mint and amount.

```typescript
findRoute(params: RouteParams): Promise<Route>
```

#### RouteParams

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `mint` | `string` | Yes | SPL token mint address |
| `amount` | `number` | Yes | Amount in token units |
| `strategy` | `string` | Yes | One of: max-yield, balanced, conservative |
| `maxProtocols` | `number` | No | Max protocols in route (default: 3) |
| `excludeProtocols` | `ProtocolId[]` | No | Protocols to exclude |
| `minLiquidity` | `number` | No | Minimum pool liquidity USD (default: 50000) |

#### Returns: Route

| Field | Type | Description |
|-------|------|-------------|
| `steps` | `RouteStep[]` | Ordered allocation steps |
| `expectedApy` | `number` | Weighted expected APY (%) |
| `weightedRisk` | `number` | Risk score 0-1 |
| `totalAllocation` | `number` | Sum of allocations (should be 1.0) |
| `mint` | `string` | Input mint |
| `timestamp` | `number` | Unix timestamp ms |

---

### findRoutes

Find multiple yield routes, ranked by expected APY.

```typescript
findRoutes(params: RouteParams, limit?: number): Promise<Route[]>
```

---

### getRates

Get current rate snapshot across protocols.

```typescript
getRates(protocol?: ProtocolId): Promise<RateSnapshot>
```

---

### getHistoricalRates

Get rate history for a mint over a time window.

```typescript
getHistoricalRates(mint: string, windowMs: number): Promise<RateHistory>
```

#### Returns: RateHistory

| Field | Type | Description |
|-------|------|-------------|
| `mint` | `string` | Token mint |
| `snapshots` | `RateSnapshot[]` | Historical snapshots |
| `window` | `number` | Window duration ms |
| `averageApy` | `number` | Mean APY over window |
| `volatility` | `number` | APY standard deviation |

---

### analyzeWallet

Analyze wallet positions and compute risk scores.

```typescript
analyzeWallet(pubkey: string): Promise<WalletAnalysis>
```

#### Returns: WalletAnalysis

| Field | Type | Description |
|-------|------|-------------|
| `pubkey` | `string` | Wallet public key |
| `positions` | `Position[]` | Decomposed positions |
| `totalValueUsd` | `number` | Total portfolio value |
| `riskScore` | `RiskScore` | Composite risk metrics |
| `diversificationIndex` | `number` | Diversification 0-1 |
| `yieldWeightedApy` | `number` | Portfolio-weighted yield |

---

### simulate

Run paper portfolio simulation.

```typescript
simulate(allocations: Allocation[], periodDays?: number): Promise<SimulationResult>
```

#### Returns: SimulationResult

| Field | Type | Description |
|-------|------|-------------|
| `projectedApy` | `number` | Expected annualized yield % |
| `projectedYieldUsd` | `number` | Yield over period in USD |
| `sharpeRatio` | `number` | Risk-adjusted return ratio |
| `maxDrawdown` | `number` | Estimated max loss |

---

## Types

### ProtocolId

```typescript
type ProtocolId = 'kamino' | 'marginfi' | 'save' | 'drift' | 'marinade' | 'meteora' | 'jito';
```

### RouteStep

```typescript
interface RouteStep {
  protocol: ProtocolId;
  pool: string;
  allocation: number;  // 0-1
  expectedApy: number; // percentage
  risk: number;        // 0-1
}
```

### Position

```typescript
interface Position {
  mint: string;
  symbol: string;
  balance: number;
  valueUsd: number;
  protocol?: string;
  pool?: string;
  apy?: number;
  type: 'token' | 'lending' | 'lp' | 'staking' | 'derivative';
}
```

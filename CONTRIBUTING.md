# Contributing to Tarn Protocol

## Getting Started

1. Fork the repository
2. Create a feature branch from `main`
3. Make your changes
4. Run tests: `npm test`
5. Run lint: `npm run lint`
6. Submit a pull request

## Development Setup

```bash
git clone https://github.com/unitone-tech/tarn-protocol.git
cd tarn-protocol
npm install
cp .env.example .env  # Add your RPC URL
npm run dev
```

## Code Style

- TypeScript strict mode
- No `any` types without justification
- Prefer immutable data structures
- Document public APIs with JSDoc

## Commit Messages

We use conventional commits:

```
feat: add meteora DLMM pool support
fix: correct rate decay calculation
docs: update API reference
test: add router multi-hop tests
chore: bump @solana/web3.js to 1.98
```

## Pull Request Process

1. Ensure all tests pass
2. Update documentation if adding public API
3. Add changelog entry under `[Unreleased]`
4. Request review from maintainers
5. Squash merge after approval

## Architecture Decisions

For significant changes, open a discussion first. We value:

- Minimal dependencies
- Predictable behavior over clever optimization
- Clear error messages
- Backward compatibility within minor versions

## Testing

- Unit tests for all routing logic
- Integration tests for protocol adapters (require RPC)
- Snapshot tests for rate calculations

```bash
npm test              # Unit tests
npm run test:int      # Integration (requires .env)
npm run test:coverage # Coverage report
```

## License

By contributing, you agree that your contributions will be licensed under the MIT License.


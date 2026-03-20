# Security Policy

## Supported Versions

| Version | Supported          |
|---------|--------------------|
| 0.5.x   | Yes                |
| 0.4.x   | Security fixes only|
| < 0.4   | No                 |

## Reporting a Vulnerability

If you discover a security vulnerability in Tarn Protocol, please report it responsibly.

**Do NOT open a public GitHub issue for security vulnerabilities.**

### Contact

Email: security@tarnprotocol.xyz

### Process

1. Email us with a description of the vulnerability
2. Include steps to reproduce if possible
3. We will acknowledge receipt within 48 hours
4. We will provide a fix timeline within 7 days
5. Once fixed, we will publicly disclose the vulnerability

### Scope

- Routing engine logic errors that could lead to fund loss
- Rate manipulation vectors
- SDK authentication bypass
- Dependency vulnerabilities with exploitable paths

### Out of Scope

- Issues in third-party protocols (report to them directly)
- Theoretical attacks without proof of concept
- Social engineering

## Security Practices

- All dependencies are monitored via Dependabot
- CI runs `npm audit` on every pull request
- No private keys or secrets are stored in the codebase
- RPC endpoints are validated before use

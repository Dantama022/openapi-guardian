<div align="center">

<h1>🛡️ OpenAPI Guardian</h1>

<p><strong>A production-grade, open-source CLI security scanner for API endpoints.</strong><br/>
Detect exposed, unauthenticated, and misconfigured API routes before attackers do.</p>

[![CI](https://github.com/your-org/openapi-guardian/actions/workflows/ci.yml/badge.svg)](https://github.com/your-org/openapi-guardian/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/openapi-guardian.svg)](https://www.npmjs.com/package/openapi-guardian)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

</div>

---

## What is OpenAPI Guardian?

OpenAPI Guardian is a command-line security tool built for DevSecOps engineers and API developers. It crawls a target URL, discovers API endpoints (including those hidden in JavaScript bundles), and tests whether they are accessible without authentication.

It is designed to catch the most common API security mistakes:

- **Exposed admin and internal routes** accessible without login
- **Unauthenticated GraphQL endpoints** with introspection enabled
- **API documentation** (Swagger/OpenAPI) publicly accessible
- **Missing security headers** on sensitive endpoints
- **CORS misconfigurations** that allow cross-origin attacks

---

## Why It Exists

Modern applications ship with dozens of API routes. Security reviews happen infrequently. API endpoints get exposed accidentally — through misconfigured proxies, forgotten feature flags, or overzealous internal tooling.

OpenAPI Guardian automates the first line of defense: continuous, scriptable, CI-integrated API surface scanning.

---

## Installation

```bash
# Install globally
npm install -g openapi-guardian

# Or use with npx (no install required)
npx openapi-guardian scan https://your-api.example.com
```

**Requirements:** Node.js ≥ 18

---

## Usage

### Basic scan

```bash
openapi-guardian scan https://api.example.com
```

### Save JSON report

```bash
openapi-guardian scan https://api.example.com --output ./reports/scan.json
```

### Output JSON to stdout (CI-friendly)

```bash
openapi-guardian scan https://api.example.com --json
```

### Verbose mode (debug logging)

```bash
openapi-guardian scan https://api.example.com --verbose
```

### Control concurrency

```bash
openapi-guardian scan https://api.example.com --concurrency 10
```

### Scan without probing common paths

```bash
openapi-guardian scan https://api.example.com --no-probes
```

---

## Example Output

```
╔═══════════════════════════════════════════════════╗
║       🛡️  OpenAPI Guardian — Scan Report       ║
╚═══════════════════════════════════════════════════╝
  Target  : https://api.example.com
  Scanned : 2026-05-17T12:00:00.000Z
  Version : 1.0.0
  Duration: 4231ms

─── Summary ────────────────────────────────────────
  Total Tested  : 32
  Accessible    : 4
  Requires Auth : 18
  Not Found     : 8
  Unreachable   : 2

─── Risk Distribution ──────────────────────────────
  🔴 Critical : 1
  🟠 High     : 3
  🟡 Medium   : 2
  🔵 Low      : 4
  ⚪ Info     : 22

┌──────────────┬────────┬────────────┬──────────────────────────────┬──────────────────────────────────────────────┐
│ Risk         │ Status │ Category   │ URL                          │ Reason                                       │
├──────────────┼────────┼────────────┼──────────────────────────────┼──────────────────────────────────────────────┤
│ 🔴 CRITICAL  │ 200    │ admin      │ https://api.example.com/admin│ Admin interface exposed without auth...       │
│ 🟠 HIGH      │ 200    │ graphql    │ https://api.example.com/gql  │ GraphQL endpoint accessible — introspection...│
│ 🟠 HIGH      │ 200    │ api        │ https://api.example.com/api  │ Endpoint returned HTTP 200 without auth...    │
│ 🟠 HIGH      │ 200    │ docs       │ ...example.com/swagger-ui    │ API documentation exposed publicly...         │
└──────────────┴────────┴────────────┴──────────────────────────────┴──────────────────────────────────────────────┘

  ⚠  CRITICAL vulnerabilities found. Immediate action required!
```

---

## Exit Codes

| Code | Meaning |
|------|---------|
| `0` | Scan complete, no critical or high findings |
| `1` | Critical or high severity findings detected |
| `2` | Fatal error (unreachable target, invalid URL) |

Use exit code `1` to **fail CI pipelines** automatically when vulnerabilities are detected.

---

## CI Integration

Add OpenAPI Guardian to your GitHub Actions pipeline:

```yaml
# .github/workflows/api-security.yml
name: API Security Scan

on: [push, pull_request]

jobs:
  guardian:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npx openapi-guardian scan ${{ vars.API_BASE_URL }} --output guardian-report.json
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: guardian-report
          path: guardian-report.json
```

---

## Architecture

```
src/
├── cli/             # Commander-based CLI entry point
├── scanner/
│   ├── crawler.ts         # Crawls HTML + JS bundles
│   ├── endpoint-detector.ts  # Pattern + probe-based detection
│   ├── auth-checker.ts    # Tests endpoints without auth
│   └── risk-classifier.ts # Scores and classifies findings
├── reporters/
│   ├── report-builder.ts  # Aggregates ScanReport
│   ├── cli-reporter.ts    # Rich terminal output
│   └── json-reporter.ts   # JSON file/stdout output
└── utils/
    ├── http.ts            # Axios wrapper + URL utilities
    └── logger.ts          # Leveled logger
```

See [docs/architecture.md](docs/architecture.md) for the full data flow diagram.

---

## Roadmap

| Milestone | Description |
|-----------|-------------|
| **v1.0** | ✅ Core scanner, endpoint detection, auth checking, CLI + JSON reports |
| **v1.1** | 🚧 Recursive crawler, custom headers, rate limiting, config file |
| **v1.2** | ⬜ HTML report, SARIF output for GitHub Security tab |
| **v1.3** | ⬜ OpenAPI spec parsing, GraphQL introspection check, CORS detection |
| **v2.0** | ⬜ Authenticated scanning, session replay, plugin system |

---

## Contributing

We welcome contributions of all kinds — bug fixes, new features, documentation improvements, and test coverage. OpenAPI Guardian is open to new contributors.

### Quick start

```bash
git clone https://github.com/your-org/openapi-guardian.git
cd openapi-guardian
npm install
npm run dev -- scan https://httpbin.org
npm test
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for branch naming rules, PR requirements, and code standards.

Browse [open issues](https://github.com/your-org/openapi-guardian/issues) — look for **`good first issue`** labels to get started quickly.

---

## Funding & Sustainability

OpenAPI Guardian is funded through [Drips Network](https://www.drips.network/). If your project depends on OpenAPI Guardian, consider adding it to your Drips dependency list to support ongoing development.

---

## License

MIT © [OpenAPI Guardian Contributors](LICENSE)

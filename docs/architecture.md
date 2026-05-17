# Architecture Overview

## System Design

OpenAPI Guardian is built as a modular TypeScript monorepo-style project. Each module has a single responsibility and communicates via typed interfaces.

```
src/
├── cli/              # CLI entry point (Commander)
├── scanner/          # Core scanning logic
│   ├── crawler.ts          # HTML + JS link extraction
│   ├── endpoint-detector.ts # Pattern-based endpoint classification
│   ├── auth-checker.ts     # HTTP probe without auth headers
│   └── risk-classifier.ts  # Risk scoring and level assignment
├── reporters/        # Output formatters
│   ├── report-builder.ts   # Aggregate into ScanReport
│   ├── cli-reporter.ts     # Colored terminal output
│   └── json-reporter.ts    # JSON file/stdout output
└── utils/            # Shared utilities
    ├── http.ts             # Axios wrapper, URL helpers
    └── logger.ts           # Leveled logger
```

## Data Flow

```
Target URL
    │
    ▼
[Crawler]
crawlUrl(url)
  → discovers HTML links
  → extracts <script src> files
  → regex-scans JS bundles for paths
    │
    ▼
[Endpoint Detector]
detectEndpointsFromUrls()  +  buildProbeEndpoints()
  → pattern-matches against known sensitive paths
  → combines discovered + probe-based endpoints
  → deduplicates by URL
    │
    ▼
[Auth Checker]
checkEndpointsAuth()
  → fires HTTP GET without auth headers per endpoint
  → classifies: accessible / requires_auth / not_found / unreachable
  → records headers, response time, body snippet
    │
    ▼
[Risk Classifier]
classifyAll()
  → scores each endpoint 0–100
  → factors: category, auth status, missing security headers
  → assigns: critical / high / medium / low / info
    │
    ▼
[Reporters]
buildReport() → printCliReport() / generateJsonReport()
  → summary statistics
  → full findings list
  → file or stdout output
```

## Key Design Decisions

### No External Database
All state is held in memory for the duration of a scan. Results are written to a report file. This keeps the tool simple, portable, and stateless.

### Strict TypeScript
Every module uses strict TypeScript with no `any` types unless absolutely necessary. This ensures callers get full type safety when using the programmatic API.

### Concurrency via Promise.allSettled
Auth checks run in parallel batches using `Promise.allSettled`. This means one failing endpoint does not abort the entire scan.

### Exit Codes
- `0` — Scan complete, no critical or high findings
- `1` — Critical or high severity findings detected (useful for CI gating)
- `2` — Fatal error (network unreachable, invalid URL, etc.)

## Extension Points

| What to extend | Where |
|---|---|
| New endpoint patterns | `endpoint-detector.ts` → `SENSITIVE_PATH_PATTERNS` |
| New probe paths | `endpoint-detector.ts` → `PROBE_PATHS` |
| New risk factors | `risk-classifier.ts` → `classifyRisk()` |
| New output format | Add `src/reporters/<format>-reporter.ts` |
| New authentication checks | Add `src/scanner/<check>-checker.ts` |

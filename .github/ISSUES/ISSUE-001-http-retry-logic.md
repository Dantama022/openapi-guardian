# ISSUE-001: Implement HTTP Timeout and Retry Logic in Scanner

**EPIC:** 1 — Core Scanner
**Labels:** `enhancement`, `good first issue`, `epic-core-scanner`
**Difficulty:** easy

## Description

The HTTP client (`src/utils/http.ts`) currently uses a single fixed timeout. When scanning large APIs or slow targets, a single timeout is insufficient. We need configurable retry logic with exponential backoff.

## Tasks

- [ ] Add `maxRetries` option to `httpGet()` utility function
- [ ] Implement exponential backoff between retries (base: 500ms, max: 5s)
- [ ] Add `retryOn` configuration (e.g., only retry on status 0 / network errors)
- [ ] Expose `--retry <n>` CLI flag in `scan` command
- [ ] Add unit tests for retry behavior using `nock`

## Acceptance Criteria

- `httpGet` retries up to N times on network failure before giving up
- Each retry waits longer than the previous one (exponential backoff)
- Retry count and delays are configurable via CLI flags
- Tests pass for both success-after-retry and exhaust-retries scenarios

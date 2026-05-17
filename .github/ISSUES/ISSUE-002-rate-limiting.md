# ISSUE-002: Add Rate Limiting to Prevent Detection and DoS

**EPIC:** 1 — Core Scanner
**Labels:** `enhancement`, `help wanted`, `epic-core-scanner`
**Difficulty:** medium

## Description

Currently, the scanner fires all HTTP requests as fast as possible. This can trigger rate limiting, WAF blocking, or cause accidental DoS on target systems. We need a configurable rate limiter.

## Tasks

- [ ] Implement a `RateLimiter` class in `src/utils/rate-limiter.ts`
- [ ] Support requests-per-second (RPS) configuration
- [ ] Support minimum delay between requests to the same host
- [ ] Expose `--rate-limit <rps>` and `--delay <ms>` CLI flags
- [ ] Integrate rate limiter into `auth-checker.ts` batch processing
- [ ] Add unit tests for rate limiter behavior

## Acceptance Criteria

- Scanner respects a configurable RPS limit per host
- Minimum delay between requests to the same target is enforced
- Tests verify timing behavior without real network calls

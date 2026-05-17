# ISSUE-008: Detect CORS Misconfiguration

**EPIC:** 3 — Authentication Detection
**Labels:** `enhancement`, `epic-auth-detection`
**Difficulty:** medium

## Description

CORS misconfigurations allow unauthorized cross-origin requests to authenticated APIs. The scanner should probe each endpoint with a crafted `Origin` header to detect overly permissive CORS policies.

## Tasks

- [ ] Create `src/scanner/cors-checker.ts`
- [ ] Send requests with `Origin: https://evil.example.com` header
- [ ] Detect `Access-Control-Allow-Origin: *` or reflection of requested origin
- [ ] Detect `Access-Control-Allow-Credentials: true` combined with wildcard origin
- [ ] Integrate CORS result into risk scoring
- [ ] Add `--no-cors` flag to disable CORS checks
- [ ] Add unit tests

## Acceptance Criteria

- Scanner detects wildcard CORS on authenticated endpoints as `high` risk
- Wildcard + credentials combination is flagged as `critical`
- Check is performed in a single extra request per endpoint

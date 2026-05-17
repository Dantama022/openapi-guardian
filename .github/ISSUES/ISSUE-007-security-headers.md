# ISSUE-007: Detect Missing Security Headers

**EPIC:** 3 — Authentication Detection
**Labels:** `enhancement`, `good first issue`, `epic-auth-detection`
**Difficulty:** easy

## Description

Missing HTTP security headers are a common OWASP Top-10 finding. The scanner should check all accessible endpoints for missing security headers and include this in the risk classification.

## Tasks

- [ ] Create `src/scanner/header-checker.ts`
- [ ] Check for: `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`
- [ ] Score missing headers as risk modifiers in `risk-classifier.ts`
- [ ] Include header audit in `AuthCheckResult`
- [ ] Display missing headers in CLI report table
- [ ] Add unit tests

## Acceptance Criteria

- Each checked header has a risk modifier value
- Missing critical headers (`HSTS`, `CSP`) increase risk score by ≥10 points
- Report includes a per-endpoint header audit section

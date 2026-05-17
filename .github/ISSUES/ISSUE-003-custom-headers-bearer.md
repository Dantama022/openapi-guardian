# ISSUE-003: Support Custom Headers and Bearer Token in Scan Requests

**EPIC:** 1 — Core Scanner
**Labels:** `enhancement`, `good first issue`, `epic-core-scanner`
**Difficulty:** easy

## Description

Authenticated scans are critical for real-world security testing. The scanner should support providing a bearer token or custom headers so users can test endpoints that require authentication and compare results.

## Tasks

- [ ] Add `--header "Name: Value"` CLI flag (repeatable)
- [ ] Add `--bearer <token>` shortcut flag
- [ ] Pass custom headers through to `httpGet()` calls in the scanner
- [ ] Update JSON report `meta` to record which headers were used (strip sensitive values)
- [ ] Add unit tests for header injection

## Acceptance Criteria

- `--bearer <token>` sends `Authorization: Bearer <token>` header
- `--header` can be repeated multiple times for multiple headers
- Report metadata notes that custom headers were provided

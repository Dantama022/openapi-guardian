# ISSUE-010: SARIF Report Output for GitHub Security Tab

**EPIC:** 4 — Reporting System
**Labels:** `enhancement`, `help wanted`, `epic-reporting`
**Difficulty:** medium

## Description

GitHub Code Scanning accepts SARIF format to display findings directly in the Security tab. Adding SARIF output makes OpenAPI Guardian natively integrable with GitHub Actions security scanning.

## Tasks

- [ ] Create `src/reporters/sarif-reporter.ts`
- [ ] Map `ScanFinding` to SARIF `result` objects with `ruleId`, `message`, `locations`
- [ ] Map risk levels to SARIF `level` (`error`, `warning`, `note`)
- [ ] Add `--format sarif` CLI flag
- [ ] Add GitHub Actions step documentation in `docs/`
- [ ] Validate output against SARIF 2.1.0 schema

## Acceptance Criteria

- SARIF output is valid against the 2.1.0 schema
- GitHub Actions workflow example is provided in `docs/github-actions.md`
- `critical` findings map to SARIF `error`, `high` → `warning`, others → `note`

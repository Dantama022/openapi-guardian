# ISSUE-015: GitHub Actions Security Scanning Integration

**EPIC:** 6 — Testing + CI
**Labels:** `enhancement`, `epic-testing`, `epic-dx`
**Difficulty:** medium

## Description

Create a reusable GitHub Actions workflow snippet so any open-source project can add OpenAPI Guardian scanning to their CI pipeline in minutes. This dramatically increases adoption and Drips network dependency count.

## Tasks

- [ ] Create `.github/workflows/guardian-example.yml` as a reference workflow
- [ ] Create `docs/github-actions.md` with step-by-step guide
- [ ] Support matrix scans across multiple target URLs
- [ ] Upload SARIF results to GitHub Security tab (depends on #010)
- [ ] Add `--fail-on <level>` flag so teams can control exit code threshold
- [ ] Create a publishable GitHub Action `action.yml`

## Acceptance Criteria

- Example workflow scans a demo API and uploads SARIF results
- `action.yml` works as a standalone GitHub Action (can be referenced as `uses:`)
- Documentation explains all inputs and outputs
- Reference to action is added to README

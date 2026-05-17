# ISSUE-014: Add Property-Based Tests for Risk Classifier

**EPIC:** 6 — Testing + CI
**Labels:** `testing`, `help wanted`, `epic-testing`
**Difficulty:** medium

## Description

The risk classifier's scoring logic has many input dimensions. Property-based testing with `fast-check` would let us verify invariants across thousands of generated inputs instead of hand-written cases.

## Tasks

- [ ] Install `fast-check` as dev dependency
- [ ] Create `tests/risk-classifier.property.test.ts`
- [ ] Verify invariant: score never exceeds 100 or drops below 0
- [ ] Verify invariant: `requires_auth` always produces lower score than `unauthenticated_accessible` for same endpoint
- [ ] Verify invariant: `unreachable` always produces score of 0
- [ ] Run property tests in CI

## Acceptance Criteria

- Property tests run with at least 1000 generated inputs each
- All invariants pass without seed-based flakiness
- Tests are integrated into `npm test`

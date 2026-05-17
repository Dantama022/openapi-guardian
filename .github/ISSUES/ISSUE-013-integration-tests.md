# ISSUE-013: Add Integration Tests with Real HTTP Mocking

**EPIC:** 6 — Testing + CI
**Labels:** `testing`, `good first issue`, `epic-testing`
**Difficulty:** easy

## Description

The current tests use unit tests only. Integration tests that mock the entire HTTP layer using `nock` would dramatically improve confidence in the end-to-end scan pipeline.

## Tasks

- [ ] Add `tests/integration/` folder
- [ ] Create a `nock`-based mock server fixture that simulates a target API
- [ ] Write integration test for full scan pipeline: crawl → detect → auth-check → classify → report
- [ ] Test that `--output` flag writes a valid JSON file
- [ ] Test that CLI exits with code 1 when critical findings exist
- [ ] Run integration tests in CI as a separate job

## Acceptance Criteria

- Integration tests run entirely without network access
- Full pipeline from `crawlUrl()` to `buildReport()` is covered end-to-end
- CI job runs integration tests after unit tests pass

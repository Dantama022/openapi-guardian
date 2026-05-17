# ISSUE-004: Implement Recursive Crawler with Depth Limit

**EPIC:** 2 — Endpoint Discovery
**Labels:** `enhancement`, `help wanted`, `epic-endpoint-discovery`
**Difficulty:** medium

## Description

The current crawler fetches only the target URL. A recursive crawler that follows links up to a configurable depth would discover far more endpoints. This is especially important for SPAs and multi-page apps.

## Tasks

- [ ] Extend `crawlUrl()` to accept `depth` and `maxPages` parameters
- [ ] Track visited URLs to avoid infinite loops
- [ ] Only follow same-origin links by default (add `--follow-external` flag to opt in)
- [ ] Expose `--depth <n>` and `--max-pages <n>` CLI flags
- [ ] Add unit tests for depth limiting and loop protection

## Acceptance Criteria

- Crawler follows links up to `depth` levels (default: 2)
- Circular references are detected and skipped
- CLI flags override defaults
- Cross-origin links are ignored unless `--follow-external` is set

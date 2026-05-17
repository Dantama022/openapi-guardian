# ISSUE-009: Generate HTML Report

**EPIC:** 4 — Reporting System
**Labels:** `enhancement`, `good first issue`, `epic-reporting`
**Difficulty:** easy

## Description

The CLI report is great for developers, but security teams often need shareable HTML reports. Add an HTML reporter that produces a self-contained, styled report file.

## Tasks

- [ ] Create `src/reporters/html-reporter.ts`
- [ ] Generate a self-contained HTML file (all CSS inline, no external dependencies)
- [ ] Include: summary card, risk distribution chart, findings table, per-endpoint accordion
- [ ] Add `--format html` or `--output report.html` flag to trigger HTML output
- [ ] Ensure HTML is valid and safe (escape all URL/body content)
- [ ] Add unit tests for escaping and structure

## Acceptance Criteria

- Output is a single `.html` file with no external dependencies
- All user-provided data is HTML-escaped
- Report opens correctly in Chrome, Firefox, Safari

# ISSUE-012: Publish as npm Package with Programmatic API

**EPIC:** 5 — Developer Experience
**Labels:** `enhancement`, `help wanted`, `epic-dx`
**Difficulty:** medium

## Description

OpenAPI Guardian should be usable as a Node.js library (not just CLI) so developers can integrate it into their own tooling, test frameworks, or CI scripts programmatically.

## Tasks

- [ ] Create `src/index.ts` as public API entry point
- [ ] Export: `scan()`, `crawlUrl()`, `detectEndpoints()`, `classifyRisk()`, types
- [ ] Write `README` section on programmatic usage with code examples
- [ ] Ensure `package.json` `exports` field is configured correctly
- [ ] Add a `postbuild` type declaration check
- [ ] Write integration test using the public API

## Acceptance Criteria

- `import { scan } from 'openapi-guardian'` works in TypeScript
- Public API is documented with JSDoc comments
- All exported types are re-exported from `src/index.ts`

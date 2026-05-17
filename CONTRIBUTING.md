# Contributing to OpenAPI Guardian

Thank you for your interest in contributing! OpenAPI Guardian is open-source and community-driven. Every contribution — bug reports, feature ideas, documentation, tests, and code — is valued.

---

## Table of Contents

- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Picking Issues](#picking-issues)
- [Branch Naming Rules](#branch-naming-rules)
- [Making a Pull Request](#making-a-pull-request)
- [Code Standards](#code-standards)
- [Testing Requirements](#testing-requirements)
- [Commit Guidelines](#commit-guidelines)

---

## Getting Started

1. **Fork** the repository on GitHub
2. **Clone** your fork locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/openapi-guardian.git
   cd openapi-guardian
   ```
3. Add the upstream remote:
   ```bash
   git remote add upstream https://github.com/your-org/openapi-guardian.git
   ```

---

## Development Setup

### Prerequisites

- Node.js ≥ 18 (use `.nvmrc`: `nvm use`)
- npm ≥ 9

### Install and run

```bash
npm install
npm run dev -- scan https://httpbin.org
```

### Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Run CLI in development mode (ts-node) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run test` | Run tests with coverage |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Auto-fix lint issues |
| `npm run typecheck` | Type-check without emitting files |
| `npm run format` | Prettier format all source files |

---

## Picking Issues

- Browse [open issues](https://github.com/your-org/openapi-guardian/issues)
- Look for issues labeled **`good first issue`** if you're new
- Look for **`help wanted`** labels for issues needing assistance
- Comment on an issue before starting work to avoid duplicate effort
- Issues are organized into EPICs — pick one that matches your skills

---

## Branch Naming Rules

| Type | Pattern | Example |
|---|---|---|
| Feature | `feat/<short-name>` | `feat/graphql-introspection-check` |
| Bug fix | `fix/<short-name>` | `fix/crawler-timeout-hang` |
| Documentation | `docs/<short-name>` | `docs/update-contributing` |
| Test | `test/<short-name>` | `test/auth-checker-coverage` |
| Refactor | `refactor/<short-name>` | `refactor/risk-scoring-logic` |

---

## Making a Pull Request

### Rules

1. **Small PRs only** — one concern per PR. Large PRs will be asked to be split.
2. **Must include tests** — every new behavior must be tested.
3. **CI must pass** — lint, typecheck, and tests must all be green.
4. **No `any` types** — unless thoroughly justified with a comment.
5. **Fill out the PR template** completely.

### Steps

```bash
git checkout -b feat/your-feature
# make your changes
npm test
npm run lint
git commit -m "feat: add your feature description"
git push origin feat/your-feature
# open PR on GitHub against main
```

---

## Code Standards

- **TypeScript strict mode** is enforced — no implicit `any`
- Use `async/await` everywhere — no callbacks
- Export only what is needed — keep modules focused
- Prefer descriptive names over comments
- Handle all errors explicitly — no silent failures
- Use the shared `logger` utility, never `console.log` directly in production code

---

## Testing Requirements

- All new code must have unit tests in `tests/`
- Coverage thresholds: 70% minimum for branches, functions, lines, statements
- Use `nock` to mock HTTP calls — never make real network requests in tests
- Test file names must match `*.test.ts`

```bash
npm test            # run once
npm run test:watch  # watch mode during development
```

---

## Commit Guidelines

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add HTML form action endpoint extraction
fix: handle timeout errors in auth-checker
docs: update CLI usage in README
test: add coverage for risk-classifier edge cases
refactor: extract URL normalization to utils/http
```

---

## Questions?

Open a [GitHub Discussion](https://github.com/your-org/openapi-guardian/discussions) or join the conversation on the relevant issue thread.

# ISSUE-006: GraphQL Introspection Detection

**EPIC:** 2 — Endpoint Discovery
**Labels:** `enhancement`, `help wanted`, `epic-endpoint-discovery`
**Difficulty:** medium

## Description

GraphQL endpoints that allow introspection expose the entire API schema to attackers. The scanner should detect GraphQL endpoints and automatically test whether introspection is enabled.

## Tasks

- [ ] Add `GraphQLIntrospectionChecker` in `src/scanner/graphql-checker.ts`
- [ ] Send introspection query: `{ __schema { types { name } } }`
- [ ] Detect if response reveals schema data
- [ ] Add introspection status to `AuthCheckResult` (or new dedicated result type)
- [ ] Surface in CLI report as a specific finding
- [ ] Add unit tests with mocked GraphQL responses

## Acceptance Criteria

- Scanner identifies GraphQL endpoints that return introspection results
- Finding is labeled with a specific reason: "GraphQL introspection enabled"
- Result is categorized as `high` risk minimum

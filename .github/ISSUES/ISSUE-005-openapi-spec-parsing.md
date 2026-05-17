# ISSUE-005: Extract Endpoints from OpenAPI / Swagger Spec

**EPIC:** 2 — Endpoint Discovery
**Labels:** `enhancement`, `epic-endpoint-discovery`
**Difficulty:** hard

## Description

Many APIs publish their OpenAPI/Swagger specification at `/openapi.json`, `/swagger.json`, or `/api-docs`. Parsing these specs gives a definitive list of all endpoints and their methods, enabling much more accurate scanning.

## Tasks

- [ ] Detect presence of OpenAPI spec (JSON / YAML) on the target
- [ ] Parse OpenAPI 3.x and Swagger 2.x specs using a lightweight parser
- [ ] Extract all `paths` from the spec and resolve them against `servers[0].url`
- [ ] Flag endpoints discovered via spec with `source: 'openapi-spec'`
- [ ] Expose `--spec <url>` flag to manually provide spec URL
- [ ] Add unit tests using fixture spec files

## Acceptance Criteria

- Scanner auto-detects and parses OpenAPI spec if present
- All paths from spec are added to the endpoint list with correct HTTP method
- `--spec` flag works with both local file paths and remote URLs

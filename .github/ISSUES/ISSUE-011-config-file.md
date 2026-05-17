# ISSUE-011: Add `--config` Flag for Configuration File Support

**EPIC:** 5 — Developer Experience
**Labels:** `enhancement`, `good first issue`, `epic-dx`
**Difficulty:** easy

## Description

Power users need to persist scan settings without passing many CLI flags. A configuration file (`.guardianrc` or `guardian.config.json`) would allow teams to standardize scan parameters in their repositories.

## Tasks

- [ ] Create `src/utils/config-loader.ts` to read and validate config files
- [ ] Support JSON and YAML config formats
- [ ] Config options should mirror all CLI flags
- [ ] Add `--config <path>` CLI flag
- [ ] Merge config file with CLI flags (CLI flags take precedence)
- [ ] Add unit tests for config loading and merging

## Acceptance Criteria

- `guardian.config.json` in the current directory is loaded automatically
- CLI flags override config file values
- Invalid config files produce a clear error message, not a crash

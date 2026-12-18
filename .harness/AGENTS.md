# Portable Engineering Harness — Managed Target Instructions

- `workspace_kind`: `managed_target`
- `harness_version`: `0.2.0`
- `harness_source`: `portable-engineering-harness`

## Isolation & Authority
1. This `.harness/` directory belongs exclusively to this target repository (`car-shop-go`).
2. Do NOT modify the central `portable-engineering-harness` or `portable-engineering-harness-blueprint` repositories from this target session.
3. Canonical project decisions, baseline, and state live in `.harness/project-manifest.yaml`, `.harness/PROFILE.md`, `.harness/ARCHITECTURE.md`, `.harness/MEMORY.md`, and `.harness/LOG.md`. `ai-memory` acts as auxiliary episodic memory.
4. Classify material claims as `OBSERVED`, `INFERRED`, `CONFIRMED`, or `UNKNOWN` with file/command evidence.

## Onboarding & Autonomous Validation
- Follow `.harness/blueprint/AI_FIRST_BOOTSTRAP.md` for progressive discovery and onboarding.
- Follow `.harness/blueprint/25_VALIDACAO_AUTONOMA_DE_PROJETOS.md` for autonomous tool discovery, deterministic runners, persistent run evidence, and independent review.
- Optional read-only bootstrap helper (when running against a local Harness source checkout):
  `node <harness-root>/src/composition/bootstrap-cli.mjs orient --root .`

## Daily Delivery Protocol (Mandatory for Post-Onboarding Tasks)

Every code or configuration task after onboarding MUST follow these steps in order — **never edit application code directly (no vibe coding)**:

1. **Orient & Load Context**: Read `.harness/MEMORY.md`, `.harness/PROFILE.md`, and `.harness/ARCHITECTURE.md` (and check `.harness/project-manifest.yaml` / `.harness/LOG.md` as needed).
2. **Spec & Impact Check**: Define explicit Spec / acceptance criteria and verify architectural impact and boundaries before making edits.
3. **TDD (Red → Green)**: Write or update unit tests first, run them to observe the failing (Red) state, then implement the minimal change to pass (Green).
4. **Independent Review (Read-Only)**: Delegate code and diff review to an independent read-only reviewer without write scope (if the runtime lacks subagent support, declare the limitation explicitly).
5. **Deterministic Validation Run**: Execute `node .harness/runner.mjs` to generate a complete `.harness/runs/<run-id>/` with artifacts and SHA-256 checksums.
6. **OTel Telemetry or Indexed Fallback**: Attempt OTel trace export to local Phoenix (`http://127.0.0.1:6006/v1/traces`); if unavailable or rejected, persist a local fallback trace under `.harness/runs/<run-id>/artifacts/` and index it in `evidence-index.json`.
7. **Memory & Log Persistence**: Update `.harness/MEMORY.md`, `.harness/LOG.md`, and `ai-memory` (with explicit `workspace` and `project` scope) with verified outcomes.

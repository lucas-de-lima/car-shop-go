# Portable Engineering Harness — Managed Target Instructions

- `workspace_kind`: `managed_target`
- `harness_version`: `0.2.0`
- `harness_source`: `M:\Projetos\portable-engineering-harness`

## Isolation & Authority
1. This `.harness/` directory belongs exclusively to this target repository (`car-shop-go`).
2. Do NOT modify `M:\Projetos\portable-engineering-harness` or `M:\Projetos\portable-engineering-harness-blueprint-v1.0.0` from this target session.
3. Canonical project decisions, baseline, and state live in `.harness/project-manifest.yaml`, `.harness/MEMORY.md`, and `.harness/LOG.md`. `ai-memory` acts as auxiliary episodic memory.
4. Classify material claims as `OBSERVED`, `INFERRED`, `CONFIRMED`, or `UNKNOWN` with file/command evidence.

## Onboarding & Autonomous Validation
- Follow `.harness/blueprint/AI_FIRST_BOOTSTRAP.md` for progressive discovery and onboarding.
- Follow `.harness/blueprint/25_VALIDACAO_AUTONOMA_DE_PROJETOS.md` for autonomous tool discovery, deterministic runners, persistent run evidence, and independent review.
- Read-only bootstrap helper available at:
  `node M:\Projetos\portable-engineering-harness\src\composition\bootstrap-cli.mjs orient --root .`

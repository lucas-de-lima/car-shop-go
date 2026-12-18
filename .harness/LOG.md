# Project Log — car-shop-go

## 2026-12-17 — Harness 0.2.0 installed (pending onboarding)

- Created `.harness/` baseline (`AGENTS.md`, `project-manifest.yaml`, `MEMORY.md`, `LOG.md`, `blueprint/`).
- No target tools or architecture discovery were executed during installation; onboarding will be performed by an isolated agent session.

## 2026-12-17 — Progressive AI-first onboarding (orientation & proposal)

- Verified Git identity (`M:/Projetos/car-shop-go`, branch `develop`, remote `origin` `git@github.com:lucas-de-lima/car-shop-go.git`, clean worktree).
- Ran read-only `bootstrap-cli.mjs orient --root .` and inspected `go.mod`, representative source files (`src/Routes/routes.go`, `src/Services/vehicle_service.go`, `src/Models/abstract_odm.go`), and `tests/unit/Services/car_service_test.go`.
- Verified tools: `go1.27.2 windows/amd64`, `node v26.13.1`, `ai-memory` MCP (`lucas-de-lima-car-shop-go`), `graphify 0.9.115`, `OMNIROUTE_API_KEY` present, Phoenix port `127.0.0.1:6006` reachable; `codegraph` and `golangci-lint` not in `PATH`.
- Ran `go vet ./...` (exit `0`) and `go test ./tests/...` (`ok github.com/lucas-de-lima/car-shop-go/tests/unit/Services 0.333s`).
- Updated `.harness/MEMORY.md` and `.harness/LOG.md`. Proposed project profile and architecture awaiting operator approval before finalizing `project-manifest.yaml` (`onboarding_status`) or creating local runner/pointers.

## 2026-12-18 — Onboarding approved, deterministic runner & integrations verified

- Operator approved proposed profile and architecture; updated `.harness/project-manifest.yaml` (`onboarding_status: completed`, `work_mode: ready`).
- Confirmed entrypoint at `cmd/server/main.go` (wires MongoDB, ODMs, Services, Controllers, `routes.NewRouter`, HTTP server on `PORT` or `3001`).
- Created deterministic local runner `.harness/runner.mjs` and executed `node .harness/runner.mjs` -> `run-2026-12-18T03-35-27-045Z` (`status: completed`, `go vet ./...` exit `0`, `go test -v ./tests/...` exit `0`, artifacts + SHA-256 + `run.json` + `events.jsonl` + `checkpoint.json` + `evidence-index.json` + `handoff.md` persisted in `.harness/runs/run-2026-12-18T03-35-27-045Z/`).
- Tested `ai-memory` MCP (`workspace=default`, `project=lucas-de-lima-car-shop-go`): `memory_write_page` created `decisions/onboarding-baseline.md` (`page_id=01a28738-5c88-7ed0-a8b8-a5f7fdbd7674`); `memory_query` returned the page across `fts`, `entity`, `vector`, `graph`.
- Verified OmniRoute health endpoint `GET http://localhost:20128/api/health` -> `HTTP/1.1 200 OK` (`{"status":"ok","timestamp":"2026-12-18T03:35:01.877Z"}`).

## 2026-12-18 — Audit remediation (onboarding closed 100%)

- Created root `.gitignore` ignoring `.harness/runs/` and `.harness-local/`, confirmed via `git status`.
- Promoted approved baseline from `OBSERVED` to `CONFIRMED` in `.harness/MEMORY.md`, `.harness/PROFILE.md`, `.harness/ARCHITECTURE.md`, and `ai-memory` (`decisions/onboarding-baseline.md`).
- Removed machine-specific absolute paths (`M:\Projetos\...`) from `.harness/project-manifest.yaml`, referencing `.harness/blueprint/providers.snapshot.json`.

## 2026-12-18 — E2E Smoke Test (`CarService` `Model` & `BuyValue` validation)

- **Spec & Architecture**: Confirmed `CarService.Create` delegates to `VehicleService[T].Create` (`src/Services/vehicle_service.go`) and errors map to HTTP `400` in `CarController.Create` (`src/Controllers/car_controller.go`). `graphify` not executed (no `graphify-out/graph.json` in repo; 16-file codebase inspected directly).
- **TDD (Red -> Green)**:
  - Added `TestCarService_Create_EmptyModel` and `TestCarService_Create_InvalidBuyValue` in `tests/unit/Services/car_service_test.go`; confirmed initial failure (`exit 1`).
  - Implemented `strings.TrimSpace(entity.GetModel()) == ""` and `entity.GetBuyValue() <= 0` checks in `src/Services/vehicle_service.go` before `s.repo.Create`.
- **Deterministic Runner & OTel**:
  - Ran `node .harness/runner.mjs` -> `run-2026-12-18T03-58-36-879Z` (`status: completed`, `go vet ./...` exit `0`, `go test -v ./tests/...` exit `0` with 16/16 passing).
  - Attempted OTLP/HTTP JSON export to `http://127.0.0.1:6006/v1/traces` -> `HTTP 415 Unsupported content type: application/json` (Phoenix expects `otlp-http-proto`); recorded local fallback trace in `.harness/runs/run-2026-12-18T03-58-36-879Z/artifacts/otel-trace.json` and `otel-export-result.json`, indexed in `evidence-index.json`.
- **Independent Review**: Delegated to read-only `research` subagent (no write scope) -> `APPROVED` with no blocking findings.

## 2026-12-18 — Vehicle `Year` validation (`1886 <= Year <= currentYear + 1`)

- **Spec & Architecture**: Added `Year` validation in `VehicleService[T].Create` (`src/Services/vehicle_service.go`), covering both `CarService` and `MotorcycleService` before `s.repo.Create`.
- **TDD (Red -> Green)**:
  - Added `TestCarService_Create_InvalidYear`, `TestCarService_Create_BoundaryValidYears` (`tests/unit/Services/car_service_test.go`) and `TestMotorcycleService_Create_InvalidYear`, `TestMotorcycleService_Create_BoundaryValidYears` (`tests/unit/Services/motorcycle_service_test.go`); confirmed initial failure (`exit 1`) for `1885`.
  - Implemented `maxYear := time.Now().Year() + 1` and `year < 1886 || year > maxYear` check in `src/Services/vehicle_service.go`; confirmed all 20 unit tests pass (`exit 0`).
- **Independent Review**: Delegated to read-only `research` subagent (`c90fb23b-d584-4c9a-943d-e82a41125a1f`, no write scope) -> `APPROVED`.
- **Deterministic Runner & OTel**:
  - Ran `node .harness/runner.mjs` -> `run-2026-12-18T04-15-48-977Z` (`status: completed`, `go vet ./...` exit `0`, `go test -v ./tests/...` exit `0` with 20/20 passing).
  - Attempted OTLP/HTTP JSON export to `http://127.0.0.1:6006/v1/traces` -> `HTTP 415 Unsupported content type: application/json`; persisted local fallback trace in `.harness/runs/run-2026-12-18T04-15-48-977Z/artifacts/otel-trace.json` and `otel-export-result.json`, indexed with SHA-256 in `evidence-index.json`.

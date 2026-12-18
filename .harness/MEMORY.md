# Project Memory — car-shop-go

- Workspace: `car-shop-go` (`workspace_kind=managed_target`)
- Harness version: `0.2.0`
- Onboarding status: `completed` (`CONFIRMED` by operator on 2026-12-18; `work_mode: ready`)
- Canonical profile & architecture: `.harness/PROFILE.md`, `.harness/ARCHITECTURE.md`

## Confirmed Baseline (2026-12-18)

- **Git**:
  - Branch: `develop` (`CONFIRMED`)
  - Remote: `origin` -> `git@github.com:lucas-de-lima/car-shop-go.git` (`CONFIRMED`)
  - `.gitignore`: ignores `.harness/runs/` and `.harness-local/` (`CONFIRMED`)
- **Stack & Manifest**:
  - Language/Runtime: Go (`go.mod` declares `go 1.26.1`; host runs `go version go1.27.2 windows/amd64`) (`CONFIRMED`)
  - Module: `github.com/lucas-de-lima/car-shop-go` (`CONFIRMED`, `go.mod`)
  - Primary dependency: `go.mongodb.org/mongo-driver v1.17.10` (`CONFIRMED`, `go.mod`)
- **Confirmed Structure & Architecture**:
  - `cmd/server/main.go`: application entrypoint wiring MongoDB (`models.Connect()` / `models.GetDatabase()`), ODMs, Services, Controllers, `routes.NewRouter`, and `http.ListenAndServe` on `PORT` or `3001` (`CONFIRMED`)
  - `src/Domains/`: domain entities (`car.go`, `motorcycle.go`, `vehicle.go`) (`CONFIRMED`)
  - `src/Interfaces/`: contracts (`car.go`, `motorcycle.go`, `repository.go`, `vehicle.go`) (`CONFIRMED`)
  - `src/Models/`: MongoDB ODM (`abstract_odm.go`, `car_odm.go`, `motorcycle_odm.go`) using `AbstractODM[T]` with `mongo.Collection` and 5s operation timeouts (`CONFIRMED`)
  - `src/Services/`: generic `VehicleService[T interfaces.IVehicle]` plus `CarService` and `MotorcycleService` (`CONFIRMED`)
  - `src/Controllers/`: HTTP handlers (`car_controller.go`, `motorcycle_controller.go`) (`CONFIRMED`)
  - `src/Routes/`: `net/http` `Router` dispatching `/cars` and `/motorcycles` CRUD endpoints (`CONFIRMED`)
  - `tests/unit/Services/`: unit tests with mock repositories (`car_service_test.go`, `motorcycle_service_test.go`) (`CONFIRMED`)
- **Deterministic Local Runner**:
  - Script: `.harness/runner.mjs` (`node .harness/runner.mjs`) (`CONFIRMED`)
  - Approved checks: `go vet ./...` and `go test -v ./tests/...` (`CONFIRMED`)
  - Latest run: `run-2026-12-18T03-35-27-045Z` (`status: completed`, artifacts + SHA-256 persisted in `.harness/runs/run-2026-12-18T03-35-27-045Z/`) (`OBSERVED`)
- **Integrations & Tools**:
  - `go`: available (`go1.27.2 windows/amd64`) (`OBSERVED`)
  - `node`: available (`v26.13.1`) (`OBSERVED`)
  - `ai-memory` MCP: connected (`workspace=default`, `project=lucas-de-lima-car-shop-go`); `decisions/onboarding-baseline.md` (`page_id=01a28747-9f80-7b72-a01f-a6a72bbeecc2`) (`OBSERVED`)
  - `OmniRoute`: `OMNIROUTE_API_KEY` env var set (`True`); `GET http://localhost:20128/api/health` returned `200 OK` (`{"status":"ok","timestamp":"2026-12-18T03:35:01.877Z"}`) (`OBSERVED`)
  - `graphify`: installed (`graphify 0.9.115`) (`OBSERVED`)
  - `codegraph` / `golangci-lint`: not found in `PATH` (`OBSERVED`)
  - `Phoenix`: loopback port `127.0.0.1:6006` reachable (`True`) (`OBSERVED`)

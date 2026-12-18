# Project Profile — car-shop-go

- **Status**: `CONFIRMED` (approved by operator on 2026-12-18)
- **Target ID**: `car-shop-go`
- **Module**: `github.com/lucas-de-lima/car-shop-go` (`go.mod`)
- **Language / Runtime**: Go (`go 1.26.1` declared in `go.mod`; `go1.27.2 windows/amd64` verified)
- **Primary Dependency**: `go.mongodb.org/mongo-driver v1.17.10` (`go.mod`)
- **Application Kind**: HTTP REST API (`net/http` stdlib) for vehicle inventory (`cars`, `motorcycles`)
- **Entrypoint**: `cmd/server/main.go` (default port `3001`, overridable via `PORT`)
- **Validation Commands (Approved)**:
  - `go vet ./...`
  - `go test -v ./tests/...`
  - Executed via `.harness/runner.mjs` (`node .harness/runner.mjs`)

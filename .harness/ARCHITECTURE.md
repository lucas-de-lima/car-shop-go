# Architecture — car-shop-go

- **Status**: `CONFIRMED` (approved by operator on 2026-12-18)
- **Pattern**: Layered Go REST API with generic service/ODM abstractions and mocked unit tests

## Layers

1. **Entrypoint (`cmd/server/main.go`)** (`CONFIRMED`)
   - Connects to MongoDB (`models.Connect()` / `models.GetDatabase()`), instantiates ODMs, Services, Controllers, `routes.NewRouter`, and starts `http.ListenAndServe` on `PORT` or `3001`.
2. **Routes (`src/Routes/routes.go`)** (`CONFIRMED`)
   - `net/http` `Router` dispatching CRUD endpoints for `/cars` and `/motorcycles` (`POST`, `GET`, `PUT`, `DELETE`).
3. **Controllers (`src/Controllers/`)** (`CONFIRMED`)
   - HTTP handlers: `car_controller.go`, `motorcycle_controller.go`.
4. **Services (`src/Services/vehicle_service.go`)** (`CONFIRMED`)
   - Generic `VehicleService[T interfaces.IVehicle]` specialized by `CarService` and `MotorcycleService`.
5. **Interfaces (`src/Interfaces/`)** (`CONFIRMED`)
   - Contracts: `IVehicle`, `IRepository[T]`, `car.go`, `motorcycle.go`.
6. **Domains (`src/Domains/`)** (`CONFIRMED`)
   - Domain entities: `Car`, `Motorcycle`, `Vehicle`.
7. **Models / ODM (`src/Models/`)** (`CONFIRMED`)
   - Generic `AbstractODM[T]` over `*mongo.Collection` with 5s context timeouts per operation (`abstract_odm.go`, `car_odm.go`, `motorcycle_odm.go`).
8. **Unit Tests (`tests/unit/Services/`)** (`CONFIRMED`)
   - Mock-repository unit tests (`car_service_test.go`, `motorcycle_service_test.go`), runnable without a live MongoDB instance.

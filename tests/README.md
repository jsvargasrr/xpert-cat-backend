# Tests

Estructura y estrategia definidas en **`docs/TESTING_PLAN.md`**.

- `unit/application/`: use cases (user, cats, images) con mocks
- `unit/mocks/`: UserRepository mock, CatApiClient mock
- `integration/routes/`: specs de rutas HTTP (supertest)
- `integration/setup/`: app de test, MongoDB Memory si aplica
- `fixtures/`: datos de prueba reutilizables

No incluye código de tests todavía; solo la organización prevista.

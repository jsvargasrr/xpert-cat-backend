# Arquitectura del Backend — Prueba Técnica

**Documento entregable — Tech Lead Senior**  
Stack: Node.js · Express · TypeScript · MongoDB  
Principios: Clean Architecture · SOLID · Clean Code

**Entorno de desarrollo (monorepo)**: Backend en `backend/` (puerto **5100**). Frontend Angular en `frontend/` (puerto **4200**). El backend debe escuchar en 5100 y configurar **CORS** para permitir el origen `http://localhost:4200`.

---

## 1. Investigación aplicada

### 1.1 Arquitectura recomendada para Express + TypeScript + MongoDB

- **Clean Architecture** (capas concéntricas: dominio en el centro, dependencias hacia dentro).
- **Patrón de capas**: Domain → Application (Use Cases) → Infrastructure → Presentation.
- **Inversión de dependencias**: las capas externas dependen de abstracciones (interfaces) definidas en dominio/aplicación; la infraestructura implementa esas interfaces.
- **Monolito modular**: un solo deployable con módulos bien delimitados (users, cats, images) para poder extraer microservicios después si hace falta.

### 1.2 TheCatAPI — Consumo correcto

- **Base URL**: `https://api.thecatapi.com/v1`
- **Autenticación**: header `x-api-key` o query `api_key`. Key proporcionada: `live_JBT0Ah0Nt12iyl2IpjQVLDWjcLk0GQwf4zI9wBMfmfejKmcC31mOJp4yJz5TsOUP`
- **Endpoints relevantes**:
  - `GET /breeds` — Lista todas las razas (requiere API key para uso completo).
  - `GET /breeds/search?q={nombre}` — Búsqueda por nombre (parámetro `q`).
  - Raza por ID: la API no expone `GET /breeds/:id`; se obtiene filtrando el array de `GET /breeds` por `id` o usando `GET /breeds/search?q=...` y devolviendo el primer/match. Nuestro backend expondrá `GET /breeds/:breed_id` como **facade** que internamente llama a la API y filtra o usa search según diseño.
  - `GET /images/search?breed_ids={id}&limit={n}&page={p}` — Imágenes por `breed_id` (parámetro `breed_ids`).

Se usará un **Adapter** (cliente HTTP) que encapsula la base URL, el API key y las llamadas; el dominio no conoce TheCatAPI.

### 1.3 Manejo de errores centralizado

- **Middleware de errores** en capa de presentación: captura excepciones de dominio (p. ej. `UserNotFound`, `InvalidCredentials`) y excepciones de infraestructura (API externa caída, MongoDB error).
- **Formato unificado**: ver contrato en `docs/API_CONTRACT.md` (código HTTP, `error.code`, `error.message`, opcionalmente `details`).
- Las capas internas **lanzan** errores tipados; no devuelven códigos HTTP. La presentación traduce a HTTP y cuerpo de respuesta.

### 1.4 DTOs y validaciones

- **DTOs de entrada**: en presentación (p. ej. body de register/login, query params de búsqueda). Validación con **Joi** o **Zod** antes de entrar a la aplicación.
- **DTOs de salida**: objetos planos que exponen solo lo que el contrato API define (sin campos internos ni referencias de MongoDB). Mapeo en capa de aplicación o en presentación, a partir de entidades/agregados del dominio.

### 1.5 Repositorios y Adapters

- **Repositorio**: abstracción (interface) en dominio o aplicación: `IUserRepository` con `findByEmail`, `create`, etc. Solo tipos y contratos.
- **Implementación**: en infraestructura (MongoDB), inyectada por composición raíz (container). Mismo patrón para el cliente de TheCatAPI: interface `ICatApiClient` en aplicación, implementación `TheCatApiAdapter` en infraestructura.

### 1.6 Testing

- **Jest** como runner y assertions.
- **Unit**: servicios de aplicación, mappers, validadores; mocks de repositorios y del adapter de TheCatAPI.
- **Integración**: rutas HTTP (supertest) contra app Express; base de datos en memoria (MongoDB Memory Server) o contenedor; adapter de TheCatAPI mockeado o con servidor fake para no depender de la API real en CI.

---

## 2. Diseño de la arquitectura completa

### 2.1 Estructura de carpetas (final y recomendada)

```
backend/
├── src/
│   ├── domain/                    # Capa de dominio (núcleo)
│   │   ├── entities/
│   │   │   └── user.entity.ts
│   │   ├── errors/
│   │   │   ├── domain.error.ts
│   │   │   ├── user.errors.ts
│   │   │   └── index.ts
│   │   └── value-objects/         # Opcional: Email, PasswordHash, etc.
│   │
│   ├── application/               # Casos de uso y contratos
│   │   ├── ports/                 # Interfaces (abstracciones)
│   │   │   ├── user.repository.port.ts
│   │   │   ├── cat-api.port.ts
│   │   │   └── index.ts
│   │   ├── use-cases/
│   │   │   ├── user/
│   │   │   │   ├── register-user.use-case.ts
│   │   │   │   ├── login-user.use-case.ts
│   │   │   │   └── index.ts
│   │   │   ├── cats/
│   │   │   │   ├── list-breeds.use-case.ts
│   │   │   │   ├── get-breed-by-id.use-case.ts
│   │   │   │   ├── search-breeds.use-case.ts
│   │   │   │   └── index.ts
│   │   │   ├── images/
│   │   │   │   ├── get-images-by-breed-id.use-case.ts
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   ├── dtos/                  # DTOs de aplicación (entrada/salida de use cases)
│   │   │   ├── user.dtos.ts
│   │   │   ├── breed.dtos.ts
│   │   │   └── index.ts
│   │   └── mappers/               # Entidad ↔ DTO (opcional, puede estar en use-case)
│   │       └── user.mapper.ts
│   │
│   ├── infrastructure/            # Implementaciones concretas
│   │   ├── persistence/
│   │   │   ├── mongodb/
│   │   │   │   ├── user.repository.ts
│   │   │   │   ├── user.schema.ts
│   │   │   │   └── mongodb.connection.ts
│   │   │   │
│   │   ├── external-apis/
│   │   │   ├── the-cat-api/
│   │   │   │   ├── the-cat-api.adapter.ts
│   │   │   │   ├── the-cat-api.types.ts
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   │
│   ├── presentation/              # HTTP: Express
│   │   ├── http/
│   │   │   ├── middlewares/
│   │   │   │   ├── error-handler.middleware.ts
│   │   │   │   ├── validate-request.middleware.ts
│   │   │   │   └── index.ts
│   │   │   ├── routes/
│   │   │   │   ├── index.ts
│   │   │   │   ├── user.routes.ts
│   │   │   │   ├── breeds.routes.ts
│   │   │   │   └── images.routes.ts
│   │   │   ├── controllers/
│   │   │   │   ├── user.controller.ts
│   │   │   │   ├── breeds.controller.ts
│   │   │   │   └── images.controller.ts
│   │   │   └── validators/
│   │   │       ├── user.validators.ts
│   │   │       ├── breed.validators.ts
│   │   │       └── index.ts
│   │   └── index.ts
│   │
│   ├── shared/                    # Código transversal (opcional)
│   │   ├── config/
│   │   │   └── env.ts
│   │   └── utils/
│   │       └── index.ts
│   │
│   ├── di/                        # Composición raíz / Dependency Injection
│   │   ├── container.ts
│   │   └── index.ts
│   │
│   ├── app.ts                     # Construcción de la app Express (sin listen)
│   └── main.ts                    # Punto de entrada: load env, DI, listen
│
├── tests/
│   ├── unit/
│   │   ├── application/
│   │   │   ├── user/
│   │   │   ├── cats/
│   │   │   └── images/
│   │   └── mocks/
│   ├── integration/
│   │   ├── routes/
│   │   │   ├── user.routes.spec.ts
│   │   │   ├── breeds.routes.spec.ts
│   │   │   └── images.routes.spec.ts
│   │   └── setup/
│   │       └── test-server.ts
│   └── fixtures/
│
├── postman/                       # Colección y environment para local
│   ├── xpert-backend.postman_collection.json
│   └── local.postman_environment.json
│
├── docs/
│   ├── ARCHITECTURE.md            # Este documento
│   ├── API_CONTRACT.md            # Contrato API para frontend
│   └── TESTING_PLAN.md            # Plan de pruebas
│
├── .env.example
├── package.json
├── tsconfig.json
└── jest.config.js
```

### 2.2 Descripción detallada de cada capa

#### Domain

- **Responsabilidades**: Entidades, value objects, errores de dominio. Reglas de negocio puras (p. ej. “un usuario debe tener email válido”).
- **No debe**: Depender de Express, MongoDB, TheCatAPI, ni de ninguna capa externa. No conocer HTTP ni DTOs de presentación.
- **Comunicación**: La aplicación (use cases) depende del dominio; el dominio no depende de nadie.

#### Application (Use Cases + Ports)

- **Responsabilidades**: Orquestar flujos (registro, login, listar razas, buscar, imágenes). Definir puertos (interfaces) para persistencia y APIs externas. DTOs de entrada/salida de casos de uso.
- **No debe**: Conocer Express, detalles de MongoDB (schemas), URLs ni headers de TheCatAPI. Solo usa interfaces (repositorio, cat-api client).
- **Comunicación**: Los controladores llaman use cases; los use cases usan puertos (inyectados); las implementaciones de esos puertos viven en infraestructura.

#### Infrastructure

- **Responsabilidades**: Implementar repositorios (MongoDB), adapter de TheCatAPI (HTTP client), conexiones, configuración de BD.
- **No debe**: Contener lógica de negocio; solo traducción entre mundo externo (documentos, JSON de API) y entidades/DTOs que espera la aplicación.
- **Comunicación**: Implementa interfaces definidas en application; registrada en el contenedor DI y inyectada en use cases.

#### Presentation

- **Responsabilidades**: Rutas Express, controladores (parsear request, llamar use case, formatear response), validación de entrada (schemas), middleware de errores, CORS.
- **No debe**: Contener lógica de negocio ni acceso directo a MongoDB o TheCatAPI; solo delega en use cases.
- **Comunicación**: Recibe HTTP → valida → controller → use case → controller formatea respuesta/error según API_CONTRACT.

### 2.3 Flujos completos

#### Flujo: Registro de usuario

1. Cliente: `GET /register?email=...&password=...` (según contrato; si se decide POST, será igual con body).
2. Ruta → `UserController.register` → validador (email, password).
3. Controller llama `RegisterUserUseCase.execute(dto)`.
4. Use case usa `IUserRepository.findByEmail`; si existe → lanzar error “Usuario ya existe”; si no, `IUserRepository.create(user)` (contraseña hasheada en use case o en un servicio de dominio).
5. Use case devuelve DTO de usuario (sin password).
6. Controller responde 201 + cuerpo según API_CONTRACT.
7. Cualquier excepción → middleware de errores → respuesta unificada.

#### Flujo: Login

1. Cliente: `GET /login?email=...&password=...`.
2. Ruta → `UserController.login` → validación.
3. Controller llama `LoginUserUseCase.execute(dto)`.
4. Use case: `IUserRepository.findByEmail`; si no existe o password no coincide → lanzar `InvalidCredentials`; si ok → devolver DTO de usuario (y opcionalmente token si se implementa auth).
5. Controller responde 200 + cuerpo.
6. Errores → middleware → formato estándar.

#### Flujo: Listar razas (TheCatAPI)

1. Cliente: `GET /breeds`.
2. Ruta → `BreedsController.list`.
3. Controller llama `ListBreedsUseCase.execute()`.
4. Use case llama `ICatApiClient.getBreeds()` (puerto); el adapter en infraestructura hace `GET https://api.thecatapi.com/v1/breeds` con `x-api-key`.
5. Adapter devuelve DTOs de razas; use case los devuelve (o mapea a DTO de aplicación).
6. Controller responde 200 + array según API_CONTRACT.

#### Flujo: Raza por ID

1. Cliente: `GET /breeds/:breed_id`.
2. Controller → `GetBreedByIdUseCase.execute(breed_id)`.
3. Use case llama `ICatApiClient.getBreedById(id)` o `getBreeds()` y filtra por id (según lo que permita la API externa); si no hay resultado → lanzar NotFound.
4. Controller responde 200 o 404 según API_CONTRACT.

#### Flujo: Búsqueda de razas

1. Cliente: `GET /breeds/search?q=sphynx` (u otros parámetros definidos en contrato).
2. Controller → `SearchBreedsUseCase.execute(queryParams)`.
3. Use case llama `ICatApiClient.searchBreeds(q)` (adapter hace `GET /breeds/search?q=...`).
4. Controller responde 200 + array.

#### Flujo: Imágenes por breed_id

1. Cliente: `GET /imagesbybreedid?breed_id=beng&limit=10`.
2. Ruta → `ImagesController.getByBreedId`.
3. Controller llama `GetImagesByBreedIdUseCase.execute({ breedId, limit })`.
4. Use case llama `ICatApiClient.getImagesByBreedId(breedId, limit)`; adapter hace `GET /images/search?breed_ids=...&limit=...`.
5. Controller responde 200 + array de imágenes según API_CONTRACT.

### 2.4 Arquitectura de servicios y controladores

- **Servicios**: En esta propuesta la orquestación está en **use cases** (application). No se fuerza una capa “service” adicional; cada use case es un servicio de aplicación. Si se desea un “application service” que agrupe varios use cases, puede añadirse sin romper capas.
- **Controladores**: Delgados. Responsabilidad: leer query/body, validar con schemas, llamar un solo use case, mapear resultado a respuesta HTTP y enviarla. Sin lógica de negocio.
- **Repositorios**: Un repositorio por agregado/entidad (p. ej. `User`). Interface en application, implementación en infrastructure. Patrón Repository: abstrae el almacenamiento como colección en memoria (findByEmail, create, etc.).

### 2.5 Modelo de usuario (dominio / persistencia)

- **Entidad de dominio**: `User` con `id`, `email`, `passwordHash`, `name` (opcional), `createdAt`. Sin referencias a MongoDB.
- **Persistencia**: Schema Mongoose con mismos campos; `_id` mapeado a `id` en DTO. No exponer `_id` ni `passwordHash` en respuestas API; ver API_CONTRACT para el payload de usuario.

### 2.6 Validación de datos

- **Entrada HTTP**: En presentación, con Joi/Zod. Schemas para: register (email, password, name?), login (email, password), search (q, limit?), images (breed_id, limit?). Si falla validación → 400 con formato de error del contrato.
- **Dominio**: Las entidades pueden validar invariantes (email formato válido); los use cases validan reglas de aplicación (usuario no duplicado, credenciales correctas).

### 2.7 Diagramas conceptuales (texto)

**Flujo de una petición genérica**

```
HTTP Request
    → Middlewares (CORS, body parser, etc.)
    → Route
    → Controller (validación entrada)
    → Use Case (aplicación)
        → Port (Repository o CatApiClient)
            → Adapter (MongoDB o TheCatAPI)
        ← DTO/Entidad
    ← DTO
    → Controller (formatear respuesta)
    → HTTP Response
```

**Flujo de autenticación (login)**

```
GET /login?email=&password=
    → UserController.login
    → LoginUserUseCase.execute({ email, password })
        → IUserRepository.findByEmail(email)
            → UserRepository (MongoDB) → findOne
        ← User | null
        → si null o password incorrecta → throw InvalidCredentials
        → return UserResponseDto (sin password)
    ← UserResponseDto
    → res.status(200).json(dto)
```

**Rutas → Controladores → Use Cases → Repos/API externa**

```
/breeds           → BreedsController.list      → ListBreedsUseCase           → ICatApiClient.getBreeds()
/breeds/:id       → BreedsController.getById   → GetBreedByIdUseCase         → ICatApiClient (get/filter)
/breeds/search    → BreedsController.search    → SearchBreedsUseCase         → ICatApiClient.searchBreeds()
/imagesbybreedid  → ImagesController.getByBreedId → GetImagesByBreedIdUseCase → ICatApiClient.getImagesByBreedId()
/login            → UserController.login       → LoginUserUseCase           → IUserRepository
/register         → UserController.register    → RegisterUserUseCase        → IUserRepository
```

### 2.8 Principios aplicados

- **SRP**: Cada use case hace una sola cosa; cada controlador solo orquesta una petición; repositorio solo persistencia; adapter solo comunicación con TheCatAPI.
- **OCP**: Nuevos comportamientos (nuevo use case, nuevo endpoint) sin modificar los existentes; nuevas implementaciones de puertos (otro almacenamiento) sin tocar aplicación.
- **LSP**: Las implementaciones de repositorio y de CatApiClient son sustituibles por mocks en tests sin cambiar use cases.
- **ISP**: Interfaces pequeñas y específicas (IUserRepository, ICatApiClient) en lugar de una interfaz gorda.
- **DIP**: La aplicación depende de abstracciones (ports); la infraestructura implementa esas abstracciones. La inyección se configura en `di/container.ts`.
- **Separación de responsabilidades**: Dominio = negocio; aplicación = casos de uso; infraestructura = detalles técnicos; presentación = HTTP.

---

## 3. Plan de pruebas (qué testear, cómo, con qué)

- **Objetivo**: Garantizar que los use cases y las rutas se comportan según el contrato y las reglas de negocio.
- **Librerías**: Jest, supertest (peticiones HTTP en integración), MongoDB Memory Server para BD en tests de integración (opcional), nock o similar para mockear HTTP a TheCatAPI en tests que llamen al adapter.
- **Qué testear**:
  - **Unitarios**:  
    - Use cases: con repositorio y cat-api mockeados; casos éxito, usuario no encontrado, credenciales inválidas, búsqueda vacía, etc.  
    - Validadores (schemas): entradas válidas e inválidas.  
    - Mappers: entidad ↔ DTO.
  - **Integración**:  
    - Rutas: POST/GET a /register, /login, /breeds, /breeds/search, /breeds/:id, /imagesbybreedid; comprobar status y forma del JSON según API_CONTRACT; con BD en memoria y adapter de TheCatAPI mockeado o con servidor fake.
- **No escribir aún los tests**: solo dejar definido el plan en `docs/TESTING_PLAN.md` y la estructura bajo `tests/` como en la carpeta anterior.

---

## 4. Resumen para el frontend

- Todas las **rutas**, **modelos**, **interfaces**, **endpoints**, **DTOs**, **normas de respuesta** y **formato de errores** están definidos en **`docs/API_CONTRACT.md`**. El frontend debe alinearse a ese contrato.
- La **estructura de carpetas** anterior es la base para codificar el backend; manteniendo esta arquitectura, el backend quedará claro, profesional y alineado a estándar corporativo.
- La **colección Postman** en `postman/` permitirá probar en local todos los endpoints definidos en el contrato.

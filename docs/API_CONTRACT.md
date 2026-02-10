# Contrato API — Backend (para integración Frontend)

Este documento define **rutas**, **métodos**, **payloads**, **DTOs** y **formatos de respuesta y error** para que el frontend se alinee al backend.

**Base URL (local)**: `http://localhost:5100/api` (backend en puerto 5100; frontend Angular en 4200).

---

## 1. Convenciones generales

- **Content-Type**: `application/json` en requests con body y en todas las respuestas.
- **Codificación**: UTF-8.
- **Fechas**: ISO 8601 (ej. `2025-02-09T12:00:00.000Z`).
- **IDs**: strings (MongoDB `_id` expuesto como `id` en JSON).

---

## 2. Formato estándar de respuestas

### 2.1 Respuesta exitosa (datos)

Para GET que devuelven un recurso o lista:

```json
{
  "success": true,
  "data": { ... }   // o [ ... ] para listas
}
```

O, si se prefiere sin envoltura (solo el recurso):

```json
{ ... }
```

**Recomendación**: Usar envoltura `{ "success": true, "data": ... }` para homogeneidad y posible metadata futura (`data`, `meta` para paginación).

### 2.2 Respuesta de error

Siempre mismo esquema:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Mensaje legible para el cliente",
    "details": []   // opcional; ej. errores de validación por campo
  }
}
```

**Códigos HTTP**:

| Situación              | HTTP  | error.code (ejemplo)   |
|------------------------|-------|-------------------------|
| Validación (body/query)| 400   | VALIDATION_ERROR        |
| No autorizado          | 401   | INVALID_CREDENTIALS     |
| No encontrado          | 404   | NOT_FOUND / USER_NOT_FOUND / BREED_NOT_FOUND |
| Conflicto (ej. ya existe) | 409 | USER_ALREADY_EXISTS     |
| Error externo (API/DB) | 502   | EXTERNAL_SERVICE_ERROR  |
| Error interno          | 500   | INTERNAL_ERROR          |

---

## 3. Endpoints

### 3.1 Controlador Gatos (Razas) — TheCatAPI

#### GET /api/breeds

Lista todas las razas.

- **Request**: sin body. Query params opcionales (si se implementan): `limit`, `page`.
- **Response 200**:
  - Envuelta: `{ "success": true, "data": [ BreedDto, ... ] }`
  - Lista directa: `[ BreedDto, ... ]`

**BreedDto** (objeto de raza, alineado a lo que devuelve TheCatAPI o normalizado):

```ts
interface BreedDto {
  id: string;
  name: string;
  temperament?: string;
  origin?: string;
  country_code?: string;
  description?: string;
  life_span?: string;
  wikipedia_url?: string;
  weight?: { imperial: string; metric: string };
  // Otros campos que se decida exponer de la API externa
}
```

---

#### GET /api/breeds/:breed_id

Información de una raza por ID.

- **Params**: `breed_id` (string, ej. `beng`, `abys`).
- **Response 200**: `{ "success": true, "data": BreedDto }` o `BreedDto`.
- **Response 404**: `{ "success": false, "error": { "code": "BREED_NOT_FOUND", "message": "..." } }`.

---

#### GET /api/breeds/search

Búsqueda filtrada por parámetros.

- **Query params**:
  - `q` (string, requerido o recomendado): término de búsqueda (nombre de raza).
  - Opcionales: `limit`, `page` (si se definen).
- **Response 200**: `{ "success": true, "data": [ BreedDto, ... ] }` o array directo.
- **Response 400**: si falta `q` o no válido → `VALIDATION_ERROR` y `details` con errores por campo si aplica.

---

### 3.2 Controlador Imágenes

#### GET /api/imagesbybreedid

Imágenes asociadas a un `breed_id`.

- **Query params**:
  - `breed_id` (string, requerido): ID de la raza.
  - `limit` (number, opcional): cantidad de imágenes (ej. 1–100, default ej. 10).
  - `page` (number, opcional): paginación.
- **Response 200**: `{ "success": true, "data": [ ImageDto, ... ] }` o array directo.

**ImageDto**:

```ts
interface ImageDto {
  id: string;
  url: string;
  width?: number;
  height?: number;
  breeds?: BreedDto[];  // opcional, si la API externa lo devuelve
}
```

- **Response 400**: falta `breed_id` o inválido → `VALIDATION_ERROR`.
- **Response 404/502**: si no hay imágenes o falla la API externa, según diseño (404 BREED_NOT_FOUND o 502 EXTERNAL_SERVICE_ERROR).

---

### 3.3 Controlador Usuarios — MongoDB

#### GET /api/register

Registrar un usuario nuevo.

- **Query params** (o **body** si se cambia a POST):
  - `email` (string, requerido).
  - `password` (string, requerido).
  - `name` (string, opcional).
- **Response 201**: `{ "success": true, "data": UserResponseDto }` o `UserResponseDto`.

**UserResponseDto** (nunca incluir contraseña ni hash):

```ts
interface UserResponseDto {
  id: string;
  email: string;
  name?: string;
  createdAt: string;  // ISO 8601
}
```

- **Response 400**: validación (email/password inválidos) → `VALIDATION_ERROR`, `details` opcional.
- **Response 409**: email ya registrado → `USER_ALREADY_EXISTS`, `message` descriptivo.

---

#### GET /api/login

Validar credenciales y retornar datos del usuario.

- **Query params** (o **body** si se cambia a POST):
  - `email` (string, requerido).
  - `password` (string, requerido).
- **Response 200**: `{ "success": true, "data": UserResponseDto }` o `UserResponseDto`.
- **Response 401**: credenciales inválidas → `INVALID_CREDENTIALS`, `message` genérico (ej. "Credenciales inválidas").
- **Response 400**: falta email o password → `VALIDATION_ERROR`.

---

## 4. Resumen de rutas (tabla)

| Método | Ruta                      | Descripción                    | Fuente datos   |
|--------|---------------------------|--------------------------------|-----------------|
| GET    | /api/breeds               | Listar razas                   | TheCatAPI       |
| GET    | /api/breeds/:breed_id     | Raza por ID                    | TheCatAPI       |
| GET    | /api/breeds/search        | Buscar razas (query `q`)       | TheCatAPI       |
| GET    | /api/imagesbybreedid      | Imágenes por breed_id          | TheCatAPI       |
| GET    | /api/register             | Registrar usuario              | MongoDB         |
| GET    | /api/login                | Login usuario                  | MongoDB         |

**Nota**: Si se decide usar POST para register/login (recomendado por buenas prácticas REST), solo cambiar método y pasar `email`, `password`, `name` en el body; los DTOs y códigos de respuesta se mantienen.

---

## 5. Modelo de usuario (persistencia / dominio)

Para implementación backend (no expuesto tal cual al cliente):

- **Campos almacenados**: `_id`, `email` (único), `passwordHash`, `name` (opcional), `createdAt`.
- **Exposición**: Solo `UserResponseDto` (id, email, name, createdAt). Nunca exponer `passwordHash` ni `_id` crudo (usar `id`).

---

## 6. Interfaces TypeScript (resumen para frontend)

El frontend puede definir estas interfaces en su código (o generar tipos desde OpenAPI si más adelante se expone spec):

```ts
// Respuesta genérica envuelta
interface ApiResponse<T> {
  success: true;
  data: T;
}

interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ field?: string; message: string }>;
  };
}

// DTOs ya definidos arriba: BreedDto, ImageDto, UserResponseDto
```

---

## 7. CORS

El backend debe permitir orígenes del frontend (ej. `http://localhost:4200` en desarrollo). Configuración en Express: lista de orígenes permitidos y métodos/headers necesarios para que el cliente Angular pueda llamar a la API sin errores CORS.

---

Con este contrato, el frontend puede implementar servicios, modelos y vistas alineados a rutas, modelos, DTOs y normas de respuesta/error del backend.

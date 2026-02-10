# Backend — API Express + TypeScript + MongoDB

Backend implementado según Clean Architecture. Puerto por defecto: **5100**.

## Configurar MongoDB

El backend necesita MongoDB para los endpoints de **registro** y **login**. Sin base de datos, el servidor no inicia.

1. **Copiar variables de entorno**: en esta carpeta (`backend/`), copia `.env.example` a `.env`.
2. **MongoDB local**: si tienes MongoDB en tu máquina (puerto 27017), la URI por defecto vale:
   ```env
   MONGODB_URI=mongodb://localhost:27017/xpert
   ```
   Para instalar: [MongoDB Community](https://www.mongodb.com/try/download/community) o Docker: `docker run -d -p 27017:27017 mongo`.
3. **MongoDB Atlas (nube)**: crea un cluster en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas), usuario de BD y red (acceso desde tu IP o 0.0.0.0/0). Pega la URI en `.env`:
   ```env
   MONGODB_URI=mongodb+srv://usuario:password@cluster.xxxxx.mongodb.net/xpert
   ```
   Sustituye `usuario`, `password` y el host del cluster. La base de datos se llamará `xpert`.

El resto de variables en `.env.example` (THECATAPI_KEY, CORS_ORIGIN, PORT) suelen funcionar sin cambios.

## Cómo ejecutar

```bash
npm install
npm run dev
```

API base: **http://localhost:5100/api**. Health: **http://localhost:5100/health**.

## Tests

- `npm run test` — todos los tests
- `npm run test:unit` — solo unitarios
- `npm run test:integration` — solo integración (requiere MongoDB para rutas de usuarios)
- `npm run test:coverage` — cobertura

## Documentación de referencia

- **[docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md)**: Arquitectura completa, capas, flujos, principios.
- **[docs/API_CONTRACT.md](../docs/API_CONTRACT.md)**: Contrato API (rutas, DTOs, errores) para frontend y Postman.
- **[docs/TESTING_PLAN.md](../docs/TESTING_PLAN.md)**: Plan de pruebas.
- **[postman/](../postman/)**: Colección Postman para probar en local.

## Estructura de carpetas

```
backend/
├── src/
│   ├── domain/           # Entidades, errores de dominio
│   ├── application/      # Puertos, use cases, DTOs
│   ├── infrastructure/   # MongoDB, adapter TheCatAPI
│   ├── presentation/     # Express: rutas, controladores, middlewares
│   ├── shared/           # Config, utilidades
│   ├── di/               # Contenedor / inyección de dependencias
│   ├── app.ts
│   └── main.ts
├── tests/                # Unit + integración
└── Dockerfile
```

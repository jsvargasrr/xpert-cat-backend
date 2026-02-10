# Postman — Pruebas en local

## Contenido

- **xpert-backend.postman_collection.json**: Colección con todos los endpoints del backend (Razas, Imágenes, Usuarios).
- **local.postman_environment.json**: Environment para ejecutar contra el servidor local.

## Uso

1. Importar en Postman:
   - **Import** → seleccionar `xpert-backend.postman_collection.json` y `local.postman_environment.json`.
2. Seleccionar el environment **Local** en el desplegable de la esquina superior derecha.
3. Asegurarse de que el backend esté corriendo en el puerto **5100** (ej. `npm run dev` desde la carpeta `backend/`).
4. Por defecto: `baseUrl = http://localhost:5100`, `apiPrefix = api`. Para otro puerto, editar el environment:
   - `baseUrl`: ej. `http://localhost:5100`
   - `apiPrefix`: `api` o vacío si no usas prefijo.

## Endpoints incluidos

| Carpeta   | Request              | Método | Ruta                          |
|-----------|----------------------|--------|-------------------------------|
| Gatos     | Listar todas las razas | GET  | /api/breeds                   |
| Gatos     | Obtener raza por ID  | GET    | /api/breeds/:breed_id         |
| Gatos     | Buscar razas         | GET    | /api/breeds/search?q=         |
| Imágenes  | Imágenes por breed_id| GET    | /api/imagesbybreedid          |
| Usuarios  | Registro             | GET    | /api/register                 |
| Usuarios  | Login                | GET    | /api/login                    |

Si en el backend se implementan **POST** para register/login, cambiar en la colección el método a POST y enviar `email`, `password` y opcionalmente `name` en el body (JSON). El contrato completo está en `docs/API_CONTRACT.md`.

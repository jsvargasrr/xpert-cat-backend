# Capa Presentation (HTTP / Express)

**Responsabilidades**: Rutas, controladores, validación de entrada, middleware de errores, CORS.

**No debe**: Lógica de negocio ni acceso directo a BD o APIs externas.

- `http/routes/`: user, breeds, images
- `http/controllers/`: UserController, BreedsController, ImagesController
- `http/middlewares/`: error-handler, validate-request
- `http/validators/`: schemas (Joi/Zod) para body/query

Rutas y formatos de respuesta según `docs/API_CONTRACT.md`.

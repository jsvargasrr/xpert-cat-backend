# Capa Infrastructure

**Responsabilidades**: Implementar repositorios (MongoDB), adapter TheCatAPI (HTTP), conexiones.

**No debe**: Contener lógica de negocio.

- `persistence/mongodb/`: UserRepository, schema de usuario, conexión
- `external-apis/the-cat-api/`: TheCatApiAdapter, tipos de respuesta de la API

Las interfaces que implementa esta capa están definidas en `application/ports/`. Ver `docs/ARCHITECTURE.md` (§ 2.2 y 2.4).

# Capa Domain

**Responsabilidades**: Entidades, value objects, errores de dominio. Reglas de negocio puras.

**No debe**: Depender de Express, MongoDB, TheCatAPI ni de ninguna capa externa.

Ver descripción detallada en `docs/ARCHITECTURE.md` (§ 2.2).

- `entities/`: p. ej. `user.entity.ts`
- `errors/`: `domain.error.ts`, `user.errors.ts`
- `value-objects/` (opcional): Email, PasswordHash, etc.

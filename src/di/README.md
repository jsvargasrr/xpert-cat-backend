# Composición raíz / Dependency Injection

**Responsabilidades**: Construir implementaciones concretas (repositorios, adapter TheCatAPI) e inyectarlas en los use cases. Registrar la app Express con las rutas y middlewares.

Un único punto donde se “wiren” las dependencias (container.ts). El resto del código recibe abstracciones por constructor o función.

Ver `docs/ARCHITECTURE.md` (§ 2.1 y 2.8 DIP).

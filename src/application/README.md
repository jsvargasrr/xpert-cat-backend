# Capa Application (Use Cases + Ports)

**Responsabilidades**: Orquestar flujos (registro, login, razas, imágenes). Definir puertos (interfaces). DTOs de entrada/salida.

**No debe**: Conocer Express, esquemas de MongoDB ni URLs de TheCatAPI.

- `ports/`: `IUserRepository`, `ICatApiClient`
- `use-cases/user/`: RegisterUser, LoginUser
- `use-cases/cats/`: ListBreeds, GetBreedById, SearchBreeds
- `use-cases/images/`: GetImagesByBreedId
- `dtos/`: user, breed (según API_CONTRACT.md)
- `mappers/` (opcional): entidad ↔ DTO

Ver flujos en `docs/ARCHITECTURE.md` (§ 2.3).

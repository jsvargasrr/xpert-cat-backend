import { connectMongo } from '../infrastructure/persistence/mongodb/mongodb.connection';
import { UserRepository } from '../infrastructure/persistence/mongodb/user.repository';
import { TheCatApiAdapter } from '../infrastructure/external-apis/the-cat-api/the-cat-api.adapter';
import { RegisterUserUseCase } from '../application/use-cases/user/register-user.use-case';
import { LoginUserUseCase } from '../application/use-cases/user/login-user.use-case';
import { ListBreedsUseCase } from '../application/use-cases/cats/list-breeds.use-case';
import { GetBreedByIdUseCase } from '../application/use-cases/cats/get-breed-by-id.use-case';
import { SearchBreedsUseCase } from '../application/use-cases/cats/search-breeds.use-case';
import { GetImagesByBreedIdUseCase } from '../application/use-cases/images/get-images-by-breed-id.use-case';
import { createUserController } from '../presentation/http/controllers/user.controller';
import { createBreedsController } from '../presentation/http/controllers/breeds.controller';
import { createImagesController } from '../presentation/http/controllers/images.controller';
import { createApiRouter } from '../presentation/http/routes';

const userRepository = new UserRepository();
const catApiClient = new TheCatApiAdapter();

const registerUserUseCase = new RegisterUserUseCase(userRepository);
const loginUserUseCase = new LoginUserUseCase(userRepository);
const listBreedsUseCase = new ListBreedsUseCase(catApiClient);
const getBreedByIdUseCase = new GetBreedByIdUseCase(catApiClient);
const searchBreedsUseCase = new SearchBreedsUseCase(catApiClient);
const getImagesByBreedIdUseCase = new GetImagesByBreedIdUseCase(catApiClient);

const userController = createUserController(registerUserUseCase, loginUserUseCase);
const breedsController = createBreedsController(
  listBreedsUseCase,
  getBreedByIdUseCase,
  searchBreedsUseCase
);
const imagesController = createImagesController(getImagesByBreedIdUseCase);

export const apiRouter = createApiRouter(userController, breedsController, imagesController);

export async function initContainer(): Promise<void> {
  await connectMongo();
}

import { Router } from 'express';
import type { createUserController } from '../controllers/user.controller';
import type { createBreedsController } from '../controllers/breeds.controller';
import type { createImagesController } from '../controllers/images.controller';
import { createUserRoutes } from './user.routes';
import { createBreedsRoutes } from './breeds.routes';
import { createImagesRoutes } from './images.routes';

export function createApiRouter(
  userController: ReturnType<typeof createUserController>,
  breedsController: ReturnType<typeof createBreedsController>,
  imagesController: ReturnType<typeof createImagesController>
): Router {
  const router = Router();
  router.use(createUserRoutes(userController));
  router.use('/breeds', createBreedsRoutes(breedsController));
  router.use('/imagesbybreedid', createImagesRoutes(imagesController));
  return router;
}

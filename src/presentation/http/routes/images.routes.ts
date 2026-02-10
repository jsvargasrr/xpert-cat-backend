import { Router } from 'express';
import type { createImagesController } from '../controllers/images.controller';
import { validateQuery } from '../middlewares/validate-request.middleware';
import { imagesByBreedIdQuerySchema } from '../validators/breed.validators';

export function createImagesRoutes(
  controller: ReturnType<typeof createImagesController>
) {
  const router = Router();
  router.get('/', validateQuery(imagesByBreedIdQuerySchema), (req, res, next) =>
    controller.getByBreedId(req, res).catch(next)
  );
  return router;
}

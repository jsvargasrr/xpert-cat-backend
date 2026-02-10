import { Router } from 'express';
import type { createBreedsController } from '../controllers/breeds.controller';
import { validateQuery } from '../middlewares/validate-request.middleware';
import { searchBreedsQuerySchema } from '../validators/breed.validators';

export function createBreedsRoutes(
  controller: ReturnType<typeof createBreedsController>
) {
  const router = Router();
  router.get('/', (req, res, next) =>
    controller.list(req, res).catch(next)
  );
  router.get('/search', validateQuery(searchBreedsQuerySchema), (req, res, next) =>
    controller.search(req, res).catch(next)
  );
  router.get('/:breed_id', (req, res, next) =>
    controller.getById(req, res).catch(next)
  );
  return router;
}

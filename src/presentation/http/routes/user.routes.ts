import { Router } from 'express';
import type { createUserController } from '../controllers/user.controller';
import { validateBody, validateQuery } from '../middlewares/validate-request.middleware';
import { registerSchema, loginSchema } from '../validators/user.validators';

export function createUserRoutes(
  controller: ReturnType<typeof createUserController>
) {
  const router = Router();
  router.post('/register', validateBody(registerSchema), (req, res, next) =>
    controller.register(req, res).catch(next)
  );
  router.get('/register', validateQuery(registerSchema), (req, res, next) => {
    req.body = req.query;
    return controller.register(req, res).catch(next);
  });
  router.post('/login', validateBody(loginSchema), (req, res, next) =>
    controller.login(req, res).catch(next)
  );
  router.get('/login', validateQuery(loginSchema), (req, res, next) => {
    req.body = req.query;
    return controller.login(req, res).catch(next);
  });
  return router;
}


import { Request, Response } from 'express';
import type { RegisterUserUseCase } from '../../../application/use-cases/user/register-user.use-case';
import type { LoginUserUseCase } from '../../../application/use-cases/user/login-user.use-case';

export function createUserController(
  registerUseCase: RegisterUserUseCase,
  loginUseCase: LoginUserUseCase
) {
  return {
    async register(req: Request, res: Response): Promise<void> {
      const dto = req.body as { email: string; password: string; name?: string };
      const user = await registerUseCase.execute(dto);
      res.status(201).json({ success: true, data: user });
    },

    async login(req: Request, res: Response): Promise<void> {
      const dto = req.body as { email: string; password: string };
      const user = await loginUseCase.execute(dto);
      res.status(200).json({ success: true, data: user });
    },
  };
}

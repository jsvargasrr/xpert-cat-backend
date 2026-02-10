import { Request, Response } from 'express';
import type { ListBreedsUseCase } from '../../../application/use-cases/cats/list-breeds.use-case';
import type { GetBreedByIdUseCase } from '../../../application/use-cases/cats/get-breed-by-id.use-case';
import type { SearchBreedsUseCase } from '../../../application/use-cases/cats/search-breeds.use-case';

export function createBreedsController(
  listBreedsUseCase: ListBreedsUseCase,
  getBreedByIdUseCase: GetBreedByIdUseCase,
  searchBreedsUseCase: SearchBreedsUseCase
) {
  return {
    async list(_req: Request, res: Response): Promise<void> {
      const data = await listBreedsUseCase.execute();
      res.status(200).json({ success: true, data });
    },

    async getById(req: Request, res: Response): Promise<void> {
      const breedId = req.params.breed_id as string;
      const data = await getBreedByIdUseCase.execute(breedId);
      res.status(200).json({ success: true, data });
    },

    async search(req: Request, res: Response): Promise<void> {
      const q = (req.query.q as string) ?? '';
      const data = await searchBreedsUseCase.execute(q);
      res.status(200).json({ success: true, data });
    },
  };
}

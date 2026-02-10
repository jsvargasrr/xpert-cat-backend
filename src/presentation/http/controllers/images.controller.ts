import { Request, Response } from 'express';
import type { GetImagesByBreedIdUseCase } from '../../../application/use-cases/images/get-images-by-breed-id.use-case';

export function createImagesController(
  getImagesByBreedIdUseCase: GetImagesByBreedIdUseCase
) {
  return {
    async getByBreedId(req: Request, res: Response): Promise<void> {
      const breed_id = req.query.breed_id as string;
      const limit = req.query.limit != null ? Number(req.query.limit) : undefined;
      const page = req.query.page != null ? Number(req.query.page) : undefined;
      const data = await getImagesByBreedIdUseCase.execute(breed_id, limit, page);
      res.status(200).json({ success: true, data });
    },
  };
}

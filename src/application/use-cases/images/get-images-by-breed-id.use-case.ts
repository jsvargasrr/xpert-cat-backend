import type { ICatApiClient } from '../../ports/cat-api.port';
import type { ImageDto } from '../../dtos/breed.dtos';

export class GetImagesByBreedIdUseCase {
  constructor(private readonly catApiClient: ICatApiClient) {}

  async execute(
    breedId: string,
    limit?: number,
    page?: number
  ): Promise<ImageDto[]> {
    return this.catApiClient.getImagesByBreedId(breedId, limit, page);
  }
}

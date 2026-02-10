import type { ICatApiClient } from '../../ports/cat-api.port';
import type { BreedDto } from '../../dtos/breed.dtos';
import { BreedNotFoundError } from '../../../domain/errors';

export class GetBreedByIdUseCase {
  constructor(private readonly catApiClient: ICatApiClient) {}

  async execute(breedId: string): Promise<BreedDto> {
    const breed = await this.catApiClient.getBreedById(breedId);
    if (!breed) {
      throw new BreedNotFoundError(breedId);
    }
    return breed;
  }
}

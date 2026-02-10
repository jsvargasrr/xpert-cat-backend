import type { ICatApiClient } from '../../ports/cat-api.port';
import type { BreedDto } from '../../dtos/breed.dtos';

export class SearchBreedsUseCase {
  constructor(private readonly catApiClient: ICatApiClient) {}

  async execute(q: string): Promise<BreedDto[]> {
    return this.catApiClient.searchBreeds(q);
  }
}

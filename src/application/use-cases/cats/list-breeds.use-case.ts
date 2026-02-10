import type { ICatApiClient } from '../../ports/cat-api.port';
import type { BreedDto } from '../../dtos/breed.dtos';

export class ListBreedsUseCase {
  constructor(private readonly catApiClient: ICatApiClient) {}

  async execute(): Promise<BreedDto[]> {
    return this.catApiClient.getBreeds();
  }
}

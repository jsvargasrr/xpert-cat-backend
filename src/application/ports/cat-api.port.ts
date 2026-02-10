import type { BreedDto } from '../dtos/breed.dtos';
import type { ImageDto } from '../dtos/breed.dtos';

export interface ICatApiClient {
  getBreeds(): Promise<BreedDto[]>;
  getBreedById(breedId: string): Promise<BreedDto | null>;
  searchBreeds(q: string): Promise<BreedDto[]>;
  getImagesByBreedId(breedId: string, limit?: number, page?: number): Promise<ImageDto[]>;
}

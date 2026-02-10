import axios, { AxiosInstance } from 'axios';
import type { ICatApiClient } from '../../../application/ports/cat-api.port';
import type { BreedDto, ImageDto } from '../../../application/dtos/breed.dtos';
import type { TheCatApiBreedRaw, TheCatApiImageRaw } from './the-cat-api.types';
import { env } from '../../../shared/config/env';

function mapBreedRawToDto(raw: TheCatApiBreedRaw): BreedDto {
  return {
    id: raw.id,
    name: raw.name,
    temperament: raw.temperament,
    origin: raw.origin,
    country_code: raw.country_code,
    description: raw.description,
    life_span: raw.life_span,
    wikipedia_url: raw.wikipedia_url,
    weight: raw.weight,
  };
}

function mapImageRawToDto(raw: TheCatApiImageRaw): ImageDto {
  return {
    id: raw.id,
    url: raw.url,
    width: raw.width,
    height: raw.height,
    breeds: raw.breeds?.map(mapBreedRawToDto),
  };
}

export class TheCatApiAdapter implements ICatApiClient {
  private readonly client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: env.theCatApiBaseUrl,
      headers: {
        'x-api-key': env.theCatApiKey,
      },
      timeout: 10000,
    });
  }

  async getBreeds(): Promise<BreedDto[]> {
    const { data } = await this.client.get<TheCatApiBreedRaw[]>('/breeds');
    return (data ?? []).map(mapBreedRawToDto);
  }

  async getBreedById(breedId: string): Promise<BreedDto | null> {
    try {
      const breeds = await this.getBreeds();
      const found = breeds.find((b) => b.id === breedId);
      return found ?? null;
    } catch {
      return null;
    }
  }

  async searchBreeds(q: string): Promise<BreedDto[]> {
    if (!q.trim()) return [];
    const { data } = await this.client.get<TheCatApiBreedRaw[]>('/breeds/search', {
      params: { q: q.trim() },
    });
    return (data ?? []).map(mapBreedRawToDto);
  }

  async getImagesByBreedId(
    breedId: string,
    limit = 10,
    page = 0
  ): Promise<ImageDto[]> {
    const { data } = await this.client.get<TheCatApiImageRaw[]>('/images/search', {
      params: { breed_ids: breedId, limit, page },
    });
    return (data ?? []).map(mapImageRawToDto);
  }
}

export interface BreedDto {
  id: string;
  name: string;
  temperament?: string;
  origin?: string;
  country_code?: string;
  description?: string;
  life_span?: string;
  wikipedia_url?: string;
  weight?: { imperial: string; metric: string };
}

export interface ImageDto {
  id: string;
  url: string;
  width?: number;
  height?: number;
  breeds?: BreedDto[];
}

export interface SearchBreedsInputDto {
  q: string;
}

export interface GetImagesByBreedIdInputDto {
  breed_id: string;
  limit?: number;
  page?: number;
}

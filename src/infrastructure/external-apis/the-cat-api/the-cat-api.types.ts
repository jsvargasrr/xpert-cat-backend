/** Respuesta cruda de TheCatAPI para /breeds y /breeds/search */
export interface TheCatApiBreedRaw {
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

/** Respuesta cruda de TheCatAPI para /images/search */
export interface TheCatApiImageRaw {
  id: string;
  url: string;
  width?: number;
  height?: number;
  breeds?: TheCatApiBreedRaw[];
}

import { DomainError } from './domain.error';

export class BreedNotFoundError extends DomainError {
  readonly code = 'BREED_NOT_FOUND';
  constructor(breedId?: string) {
    super(breedId ? `Raza no encontrada: ${breedId}` : 'Raza no encontrada');
  }
}

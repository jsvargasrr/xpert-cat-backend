import type { User } from '../../domain/entities/user.entity';
import type { UserResponseDto } from '../dtos/user.dtos';

export function userToResponseDto(user: User): UserResponseDto {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt.toISOString(),
  };
}

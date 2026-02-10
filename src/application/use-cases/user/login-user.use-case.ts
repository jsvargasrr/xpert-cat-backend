import bcrypt from 'bcryptjs';
import type { IUserRepository } from '../../ports/user.repository.port';
import type { LoginUserInputDto, UserResponseDto } from '../../dtos/user.dtos';
import { userToResponseDto } from '../../mappers/user.mapper';
import { InvalidCredentialsError } from '../../../domain/errors';

export class LoginUserUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(input: LoginUserInputDto): Promise<UserResponseDto> {
    const user = await this.userRepository.findByEmail(input.email);
    if (!user) {
      throw new InvalidCredentialsError();
    }
    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) {
      throw new InvalidCredentialsError();
    }
    return userToResponseDto(user);
  }
}

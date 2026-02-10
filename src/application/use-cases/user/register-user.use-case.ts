import bcrypt from 'bcryptjs';
import type { IUserRepository } from '../../ports/user.repository.port';
import type { RegisterUserInputDto, UserResponseDto } from '../../dtos/user.dtos';
import { userToResponseDto } from '../../mappers/user.mapper';
import { UserAlreadyExistsError } from '../../../domain/errors';

export class RegisterUserUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(input: RegisterUserInputDto): Promise<UserResponseDto> {
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) {
      throw new UserAlreadyExistsError(input.email);
    }
    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await this.userRepository.create({
      email: input.email,
      passwordHash,
      name: input.name,
    });
    return userToResponseDto(user);
  }
}

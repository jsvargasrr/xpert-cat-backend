import { LoginUserUseCase } from '../../../../src/application/use-cases/user/login-user.use-case';
import type { IUserRepository } from '../../../../src/application/ports/user.repository.port';
import { InvalidCredentialsError } from '../../../../src/domain/errors';

jest.mock('bcryptjs', () => ({
  compare: jest.fn(),
  hash: jest.fn((x: string) => Promise.resolve('hashed')),
}));

describe('LoginUserUseCase', () => {
  const mockUserRepository: jest.Mocked<IUserRepository> = {
    findByEmail: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
  };

  const useCase = new LoginUserUseCase(mockUserRepository);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('debe retornar UserResponseDto cuando las credenciales son correctas', async () => {
    const user = {
      id: '1',
      email: 'test@example.com',
      passwordHash: '$2a$10$hashed',
      name: 'Test',
      createdAt: new Date('2025-01-01'),
    };
    mockUserRepository.findByEmail.mockResolvedValue(user);
    const bcrypt = require('bcryptjs');
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    const result = await useCase.execute({
      email: 'test@example.com',
      password: 'secret',
    });

    expect(result).toEqual({
      id: '1',
      email: 'test@example.com',
      name: 'Test',
      createdAt: '2025-01-01T00:00:00.000Z',
    });
    expect(mockUserRepository.findByEmail).toHaveBeenCalledWith('test@example.com');
  });

  it('debe lanzar InvalidCredentialsError cuando el usuario no existe', async () => {
    mockUserRepository.findByEmail.mockResolvedValue(null);

    await expect(
      useCase.execute({ email: 'none@example.com', password: 'x' })
    ).rejects.toThrow(InvalidCredentialsError);
  });

  it('debe lanzar InvalidCredentialsError cuando el password es incorrecto', async () => {
    mockUserRepository.findByEmail.mockResolvedValue({
      id: '1',
      email: 'test@example.com',
      passwordHash: '$2a$10$hashed',
      createdAt: new Date(),
    });
    const bcrypt = require('bcryptjs');
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(
      useCase.execute({ email: 'test@example.com', password: 'wrong' })
    ).rejects.toThrow(InvalidCredentialsError);
  });
});

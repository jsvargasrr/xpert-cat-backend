import { RegisterUserUseCase } from '../../../../src/application/use-cases/user/register-user.use-case';
import type { IUserRepository } from '../../../../src/application/ports/user.repository.port';
import { UserAlreadyExistsError } from '../../../../src/domain/errors';

jest.mock('bcryptjs', () => ({
  hash: jest.fn((_x: string) => Promise.resolve('hashed')),
  compare: jest.fn(),
}));

describe('RegisterUserUseCase', () => {
  const mockUserRepository: jest.Mocked<IUserRepository> = {
    findByEmail: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
  };

  const useCase = new RegisterUserUseCase(mockUserRepository);

  beforeEach(() => {
    jest.clearAllMocks();
    const bcrypt = require('bcryptjs');
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed');
  });

  it('debe crear usuario y retornar DTO sin password cuando el email no existe', async () => {
    mockUserRepository.findByEmail.mockResolvedValue(null);
    const created = {
      id: 'new-id',
      email: 'new@example.com',
      passwordHash: 'hashed',
      name: 'New User',
      createdAt: new Date('2025-01-01'),
    };
    mockUserRepository.create.mockResolvedValue(created);

    const result = await useCase.execute({
      email: 'new@example.com',
      password: 'secret123',
      name: 'New User',
    });

    expect(result).toMatchObject({
      id: 'new-id',
      email: 'new@example.com',
      name: 'New User',
    });
    expect(result).not.toHaveProperty('passwordHash');
    expect(mockUserRepository.create).toHaveBeenCalled();
  });

  it('debe lanzar UserAlreadyExistsError cuando el email ya está registrado', async () => {
    mockUserRepository.findByEmail.mockResolvedValue({
      id: '1',
      email: 'existing@example.com',
      passwordHash: 'x',
      createdAt: new Date(),
    });

    await expect(
      useCase.execute({
        email: 'existing@example.com',
        password: 'secret',
      })
    ).rejects.toThrow(UserAlreadyExistsError);
    expect(mockUserRepository.create).not.toHaveBeenCalled();
  });
});

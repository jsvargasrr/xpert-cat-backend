import type { User } from '../../../domain/entities/user.entity';
import type { IUserRepository } from '../../../application/ports/user.repository.port';
import { UserModel } from './user.schema';

function documentToUser(doc: { _id: { toString(): string }; email: string; passwordHash: string; name?: string; createdAt: Date }): User {
  return {
    id: doc._id.toString(),
    email: doc.email,
    passwordHash: doc.passwordHash,
    name: doc.name,
    createdAt: doc.createdAt,
  };
}

export class UserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<User | null> {
    const doc = await UserModel.findOne({ email }).lean();
    return doc ? documentToUser(doc) : null;
  }

  async findById(id: string): Promise<User | null> {
    const doc = await UserModel.findById(id).lean();
    return doc ? documentToUser(doc) : null;
  }

  async create(user: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    const doc = await UserModel.create({
      email: user.email,
      passwordHash: user.passwordHash,
      name: user.name,
    });
    return documentToUser(doc);
  }
}

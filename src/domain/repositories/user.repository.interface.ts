import { UserEntity } from '../entities';
import { UserRole, UserStatus } from '../enums';

export interface IUserRepository {
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  findAll(options?: FindUsersOptions): Promise<UserEntity[]>;
  count(options?: FindUsersOptions): Promise<number>;
  create(data: CreateUserData): Promise<UserEntity>;
  update(id: string, data: UpdateUserData): Promise<UserEntity>;
  delete(id: string): Promise<void>;
  updateLastLogin(id: string): Promise<void>;
}

export interface FindUsersOptions {
  role?: UserRole;
  status?: UserStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateUserData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role?: UserRole;
  status?: UserStatus;
}

export interface UpdateUserData {
  email?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  profileImage?: string;
  status?: UserStatus;
  emailVerified?: boolean;
  emailVerifiedAt?: Date;
}

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

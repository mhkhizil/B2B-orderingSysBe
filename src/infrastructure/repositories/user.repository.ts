import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { UserEntity } from '@/domain/entities';
import {
  IUserRepository,
  FindUsersOptions,
  CreateUserData,
  UpdateUserData,
} from '@/domain/repositories';
import type { User } from '@prisma/client';
import { UserRole, UserStatus } from '@/domain/enums';

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(prismaUser: User | null): UserEntity | null {
    if (!prismaUser) {
      return null;
    }

    return new UserEntity({
      id: prismaUser.id,
      email: prismaUser.email,
      password: prismaUser.password,
      firstName: prismaUser.firstName,
      lastName: prismaUser.lastName,
      phone: prismaUser.phone ?? undefined,
      profileImage: prismaUser.profileImage ?? undefined,
      role: prismaUser.role as UserRole,
      status: prismaUser.status as UserStatus,
      emailVerified: prismaUser.emailVerified,
      emailVerifiedAt: prismaUser.emailVerifiedAt ?? undefined,
      lastLoginAt: prismaUser.lastLoginAt ?? undefined,
      createdAt: prismaUser.createdAt,
      updatedAt: prismaUser.updatedAt,
    });
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });
    return this.toEntity(user);
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });
    return this.toEntity(user);
  }

  async findAll(options?: FindUsersOptions): Promise<UserEntity[]> {
    const { role, status, search, page = 1, limit = 10 } = options || {};

    const users = await this.prisma.user.findMany({
      where: {
        ...(role && { role }),
        ...(status && { status }),
        ...(search && {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    return users.map((user: User) => this.toEntity(user)!);
  }

  async count(options?: FindUsersOptions): Promise<number> {
    const { role, status, search } = options || {};

    return this.prisma.user.count({
      where: {
        ...(role && { role }),
        ...(status && { status }),
        ...(search && {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
    });
  }

  async create(data: CreateUserData): Promise<UserEntity> {
    const user = await this.prisma.user.create({
      data,
    });
    return this.toEntity(user)!;
  }

  async update(id: string, data: UpdateUserData): Promise<UserEntity> {
    const user = await this.prisma.user.update({
      where: { id },
      data,
    });
    return this.toEntity(user)!;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({
      where: { id },
    });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { lastLoginAt: new Date() },
    });
  }
}

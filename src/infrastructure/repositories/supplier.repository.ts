import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { SupplierEntity, UserEntity, SupplierAddressEntity } from '@/domain/entities';
import {
  ISupplierRepository,
  FindSuppliersOptions,
  CreateSupplierData,
  UpdateSupplierData,
} from '@/domain/repositories';
import type { Supplier, User, SupplierAddress } from '@prisma/client';
import { UserRole, UserStatus } from '@/domain/enums';

type SupplierWithRelations = Supplier & {
  user?: User | null;
  addresses?: SupplierAddress[];
};

@Injectable()
export class SupplierRepository implements ISupplierRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toUserEntity(prismaUser: User | null | undefined): UserEntity | undefined {
    if (!prismaUser) {
      return undefined;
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

  private toAddressEntity(prismaAddress: SupplierAddress): SupplierAddressEntity {
    return new SupplierAddressEntity({
      id: prismaAddress.id,
      supplierId: prismaAddress.supplierId,
      label: prismaAddress.label,
      street: prismaAddress.street,
      city: prismaAddress.city,
      state: prismaAddress.state,
      postalCode: prismaAddress.postalCode,
      country: prismaAddress.country,
      latitude: prismaAddress.latitude ?? undefined,
      longitude: prismaAddress.longitude ?? undefined,
      isDefault: prismaAddress.isDefault,
      createdAt: prismaAddress.createdAt,
      updatedAt: prismaAddress.updatedAt,
    });
  }

  private toEntity(prismaSupplier: SupplierWithRelations | null): SupplierEntity | null {
    if (!prismaSupplier) {
      return null;
    }

    return new SupplierEntity({
      id: prismaSupplier.id,
      userId: prismaSupplier.userId,
      businessName: prismaSupplier.businessName,
      businessLicense: prismaSupplier.businessLicense ?? undefined,
      taxId: prismaSupplier.taxId ?? undefined,
      description: prismaSupplier.description ?? undefined,
      logo: prismaSupplier.logo ?? undefined,
      website: prismaSupplier.website ?? undefined,
      rating: prismaSupplier.rating,
      totalOrders: prismaSupplier.totalOrders,
      isVerified: prismaSupplier.isVerified,
      verifiedAt: prismaSupplier.verifiedAt ?? undefined,
      createdAt: prismaSupplier.createdAt,
      updatedAt: prismaSupplier.updatedAt,
      user: this.toUserEntity(prismaSupplier.user),
      addresses: prismaSupplier.addresses?.map((addr: SupplierAddress) =>
        this.toAddressEntity(addr),
      ),
    });
  }

  async findById(id: string): Promise<SupplierEntity | null> {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id },
      include: {
        user: true,
        addresses: true,
      },
    });
    return this.toEntity(supplier);
  }

  async findByUserId(userId: string): Promise<SupplierEntity | null> {
    const supplier = await this.prisma.supplier.findUnique({
      where: { userId },
      include: {
        user: true,
        addresses: true,
      },
    });
    return this.toEntity(supplier);
  }

  async findAll(options?: FindSuppliersOptions): Promise<SupplierEntity[]> {
    const { search, isVerified, categoryId, page = 1, limit = 10 } = options || {};

    const suppliers = await this.prisma.supplier.findMany({
      where: {
        ...(isVerified !== undefined && { isVerified }),
        ...(search && {
          OR: [
            { businessName: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        }),
        ...(categoryId && {
          categories: {
            some: { categoryId },
          },
        }),
      },
      include: {
        user: true,
        addresses: true,
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    return suppliers.map((supplier: SupplierWithRelations) => this.toEntity(supplier)!);
  }

  async count(options?: FindSuppliersOptions): Promise<number> {
    const { search, isVerified, categoryId } = options || {};

    return this.prisma.supplier.count({
      where: {
        ...(isVerified !== undefined && { isVerified }),
        ...(search && {
          OR: [
            { businessName: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        }),
        ...(categoryId && {
          categories: {
            some: { categoryId },
          },
        }),
      },
    });
  }

  async create(data: CreateSupplierData): Promise<SupplierEntity> {
    const supplier = await this.prisma.supplier.create({
      data,
      include: {
        user: true,
        addresses: true,
      },
    });
    return this.toEntity(supplier)!;
  }

  async update(id: string, data: UpdateSupplierData): Promise<SupplierEntity> {
    const supplier = await this.prisma.supplier.update({
      where: { id },
      data: {
        ...data,
        ...(data.isVerified && !data.verifiedAt && { verifiedAt: new Date() }),
      },
      include: {
        user: true,
        addresses: true,
      },
    });
    return this.toEntity(supplier)!;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.supplier.delete({
      where: { id },
    });
  }

  async incrementTotalOrders(id: string): Promise<void> {
    await this.prisma.supplier.update({
      where: { id },
      data: {
        totalOrders: { increment: 1 },
      },
    });
  }

  async updateRating(id: string, rating: number): Promise<void> {
    await this.prisma.supplier.update({
      where: { id },
      data: { rating },
    });
  }
}

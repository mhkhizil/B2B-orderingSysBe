import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { ShopEntity, UserEntity, ShopAddressEntity } from '@/domain/entities';
import {
  IShopRepository,
  FindShopsOptions,
  CreateShopData,
  UpdateShopData,
} from '@/domain/repositories';
import type { Shop, User, ShopAddress } from '@prisma/client';
import { UserRole, UserStatus } from '@/domain/enums';

type ShopWithRelations = Shop & {
  user?: User | null;
  addresses?: ShopAddress[];
};

@Injectable()
export class ShopRepository implements IShopRepository {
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

  private toAddressEntity(prismaAddress: ShopAddress): ShopAddressEntity {
    return new ShopAddressEntity({
      id: prismaAddress.id,
      shopId: prismaAddress.shopId,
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

  private toEntity(prismaShop: ShopWithRelations | null): ShopEntity | null {
    if (!prismaShop) {
      return null;
    }

    return new ShopEntity({
      id: prismaShop.id,
      userId: prismaShop.userId,
      shopName: prismaShop.shopName,
      businessLicense: prismaShop.businessLicense ?? undefined,
      taxId: prismaShop.taxId ?? undefined,
      description: prismaShop.description ?? undefined,
      logo: prismaShop.logo ?? undefined,
      isVerified: prismaShop.isVerified,
      verifiedAt: prismaShop.verifiedAt ?? undefined,
      createdAt: prismaShop.createdAt,
      updatedAt: prismaShop.updatedAt,
      user: this.toUserEntity(prismaShop.user),
      addresses: prismaShop.addresses?.map((addr: ShopAddress) => this.toAddressEntity(addr)),
    });
  }

  async findById(id: string): Promise<ShopEntity | null> {
    const shop = await this.prisma.shop.findUnique({
      where: { id },
      include: {
        user: true,
        addresses: true,
      },
    });
    return this.toEntity(shop);
  }

  async findByUserId(userId: string): Promise<ShopEntity | null> {
    const shop = await this.prisma.shop.findUnique({
      where: { userId },
      include: {
        user: true,
        addresses: true,
      },
    });
    return this.toEntity(shop);
  }

  async findAll(options?: FindShopsOptions): Promise<ShopEntity[]> {
    const { search, isVerified, page = 1, limit = 10 } = options || {};

    const shops = await this.prisma.shop.findMany({
      where: {
        ...(isVerified !== undefined && { isVerified }),
        ...(search && {
          OR: [
            { shopName: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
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

    return shops.map((shop: ShopWithRelations) => this.toEntity(shop)!);
  }

  async count(options?: FindShopsOptions): Promise<number> {
    const { search, isVerified } = options || {};

    return this.prisma.shop.count({
      where: {
        ...(isVerified !== undefined && { isVerified }),
        ...(search && {
          OR: [
            { shopName: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
    });
  }

  async create(data: CreateShopData): Promise<ShopEntity> {
    const shop = await this.prisma.shop.create({
      data,
      include: {
        user: true,
        addresses: true,
      },
    });
    return this.toEntity(shop)!;
  }

  async update(id: string, data: UpdateShopData): Promise<ShopEntity> {
    const shop = await this.prisma.shop.update({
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
    return this.toEntity(shop)!;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.shop.delete({
      where: { id },
    });
  }
}

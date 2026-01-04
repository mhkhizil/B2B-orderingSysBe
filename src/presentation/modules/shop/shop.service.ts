import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { IShopRepository, SHOP_REPOSITORY } from '@/domain/repositories';
import { CreateShopDto, UpdateShopDto, AdminUpdateShopDto } from '@/application/dtos';
import { PaginatedResponseDto } from '@/application/dtos/common/pagination.dto';
import { ShopEntity } from '@/domain/entities';

@Injectable()
export class ShopService {
  constructor(
    @Inject(SHOP_REPOSITORY)
    private readonly shopRepository: IShopRepository,
  ) {}

  async findAll(options: { search?: string; isVerified?: boolean; page?: number; limit?: number }) {
    const { page = 1, limit = 10 } = options;
    const [shops, total] = await Promise.all([
      this.shopRepository.findAll(options),
      this.shopRepository.count(options),
    ]);

    return new PaginatedResponseDto(shops, total, page, limit);
  }

  async findById(id: string): Promise<ShopEntity> {
    const shop = await this.shopRepository.findById(id);
    if (!shop) {
      throw new NotFoundException('Shop not found');
    }
    return shop;
  }

  async findByUserId(userId: string): Promise<ShopEntity> {
    const shop = await this.shopRepository.findByUserId(userId);
    if (!shop) {
      throw new NotFoundException('Shop profile not found');
    }
    return shop;
  }

  async create(userId: string, dto: CreateShopDto): Promise<ShopEntity> {
    return this.shopRepository.create({
      userId,
      ...dto,
    });
  }

  async update(id: string, dto: UpdateShopDto): Promise<ShopEntity> {
    await this.findById(id);
    return this.shopRepository.update(id, dto);
  }

  async adminUpdate(id: string, dto: AdminUpdateShopDto): Promise<ShopEntity> {
    await this.findById(id);
    return this.shopRepository.update(id, {
      ...dto,
      ...(dto.isVerified && { verifiedAt: new Date() }),
    });
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);
    await this.shopRepository.delete(id);
  }
}

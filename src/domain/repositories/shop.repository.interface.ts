import { ShopEntity } from '../entities';

export interface IShopRepository {
  findById(id: string): Promise<ShopEntity | null>;
  findByUserId(userId: string): Promise<ShopEntity | null>;
  findAll(options?: FindShopsOptions): Promise<ShopEntity[]>;
  count(options?: FindShopsOptions): Promise<number>;
  create(data: CreateShopData): Promise<ShopEntity>;
  update(id: string, data: UpdateShopData): Promise<ShopEntity>;
  delete(id: string): Promise<void>;
}

export interface FindShopsOptions {
  search?: string;
  isVerified?: boolean;
  page?: number;
  limit?: number;
}

export interface CreateShopData {
  userId: string;
  shopName: string;
  businessLicense?: string;
  taxId?: string;
  description?: string;
  logo?: string;
}

export interface UpdateShopData {
  shopName?: string;
  businessLicense?: string;
  taxId?: string;
  description?: string;
  logo?: string;
  isVerified?: boolean;
  verifiedAt?: Date;
}

export const SHOP_REPOSITORY = Symbol('SHOP_REPOSITORY');

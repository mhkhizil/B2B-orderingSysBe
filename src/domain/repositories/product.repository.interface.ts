import { ProductEntity } from '../entities';
import { ProductStatus } from '../enums';

export interface IProductRepository {
  findById(id: string): Promise<ProductEntity | null>;
  findBySlug(supplierId: string, slug: string): Promise<ProductEntity | null>;
  findAll(options?: FindProductsOptions): Promise<ProductEntity[]>;
  count(options?: FindProductsOptions): Promise<number>;
  create(data: CreateProductData): Promise<ProductEntity>;
  update(id: string, data: UpdateProductData): Promise<ProductEntity>;
  delete(id: string): Promise<void>;
  updateStock(id: string, quantity: number): Promise<void>;
  decrementStock(id: string, quantity: number): Promise<void>;
}

export interface FindProductsOptions {
  supplierId?: string;
  categoryId?: string;
  status?: ProductStatus;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  isFeatured?: boolean;
  page?: number;
  limit?: number;
  sortBy?: 'price' | 'name' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface CreateProductData {
  supplierId: string;
  categoryId: string;
  name: string;
  slug: string;
  description?: string;
  sku?: string;
  barcode?: string;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  quantity: number;
  minOrderQty?: number;
  maxOrderQty?: number;
  unit?: string;
  weight?: number;
  weightUnit?: string;
  status?: ProductStatus;
  isFeatured?: boolean;
}

export interface UpdateProductData {
  categoryId?: string;
  name?: string;
  slug?: string;
  description?: string;
  sku?: string;
  barcode?: string;
  price?: number;
  compareAtPrice?: number;
  costPrice?: number;
  quantity?: number;
  minOrderQty?: number;
  maxOrderQty?: number;
  unit?: string;
  weight?: number;
  weightUnit?: string;
  status?: ProductStatus;
  isFeatured?: boolean;
}

export const PRODUCT_REPOSITORY = Symbol('PRODUCT_REPOSITORY');

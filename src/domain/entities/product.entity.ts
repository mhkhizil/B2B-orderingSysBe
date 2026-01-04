import { ProductStatus } from '../enums';
import { SupplierEntity } from './supplier.entity';
import { CategoryEntity } from './category.entity';
import { ProductImageEntity } from './product-image.entity';

export class ProductEntity {
  id: string;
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
  minOrderQty: number;
  maxOrderQty?: number;
  unit: string;
  weight?: number;
  weightUnit?: string;
  status: ProductStatus;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  supplier?: SupplierEntity;
  category?: CategoryEntity;
  images?: ProductImageEntity[];

  constructor(partial: Partial<ProductEntity>) {
    Object.assign(this, partial);
  }

  isAvailable(): boolean {
    return this.status === ProductStatus.ACTIVE && this.quantity > 0;
  }

  get discountPercentage(): number | null {
    if (!this.compareAtPrice || this.compareAtPrice <= this.price) {
      return null;
    }
    return Math.round(((this.compareAtPrice - this.price) / this.compareAtPrice) * 100);
  }
}

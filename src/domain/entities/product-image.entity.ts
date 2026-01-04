export class ProductImageEntity {
  id: string;
  productId: string;
  url: string;
  alt?: string;
  sortOrder: number;
  isDefault: boolean;
  createdAt: Date;

  constructor(partial: Partial<ProductImageEntity>) {
    Object.assign(this, partial);
  }
}

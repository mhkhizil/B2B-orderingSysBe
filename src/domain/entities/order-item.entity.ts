import { ProductEntity } from './product.entity';

export class OrderItemEntity {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  productSku?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  notes?: string;
  createdAt: Date;

  // Relations
  product?: ProductEntity;

  constructor(partial: Partial<OrderItemEntity>) {
    Object.assign(this, partial);
  }
}

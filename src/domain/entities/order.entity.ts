import { OrderStatus, PaymentStatus } from '../enums';
import { ShopEntity } from './shop.entity';
import { SupplierEntity } from './supplier.entity';
import { ShopAddressEntity } from './shop-address.entity';
import { OrderItemEntity } from './order-item.entity';

export class OrderEntity {
  id: string;
  orderNumber: string;
  shopId: string;
  supplierId: string;
  deliveryAddressId: string;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  notes?: string;
  estimatedDelivery?: Date;
  deliveredAt?: Date;
  cancelledAt?: Date;
  cancelReason?: string;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  shop?: ShopEntity;
  supplier?: SupplierEntity;
  deliveryAddress?: ShopAddressEntity;
  items?: OrderItemEntity[];

  constructor(partial: Partial<OrderEntity>) {
    Object.assign(this, partial);
  }

  isPending(): boolean {
    return this.status === OrderStatus.PENDING;
  }

  isDelivered(): boolean {
    return this.status === OrderStatus.DELIVERED;
  }

  isCancelled(): boolean {
    return this.status === OrderStatus.CANCELLED;
  }

  canBeCancelled(): boolean {
    return [OrderStatus.PENDING, OrderStatus.CONFIRMED].includes(this.status);
  }
}

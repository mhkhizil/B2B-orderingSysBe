import { OrderEntity } from '../entities';
import { OrderStatus, PaymentStatus } from '../enums';

export interface IOrderRepository {
  findById(id: string): Promise<OrderEntity | null>;
  findByOrderNumber(orderNumber: string): Promise<OrderEntity | null>;
  findAll(options?: FindOrdersOptions): Promise<OrderEntity[]>;
  count(options?: FindOrdersOptions): Promise<number>;
  create(data: CreateOrderData): Promise<OrderEntity>;
  update(id: string, data: UpdateOrderData): Promise<OrderEntity>;
  updateStatus(id: string, status: OrderStatus, notes?: string): Promise<OrderEntity>;
  delete(id: string): Promise<void>;
  generateOrderNumber(): Promise<string>;
}

export interface FindOrdersOptions {
  shopId?: string;
  supplierId?: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'total' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export interface CreateOrderData {
  orderNumber: string;
  shopId: string;
  supplierId: string;
  deliveryAddressId: string;
  subtotal: number;
  deliveryFee?: number;
  tax?: number;
  discount?: number;
  total: number;
  notes?: string;
  estimatedDelivery?: Date;
  items: CreateOrderItemData[];
}

export interface CreateOrderItemData {
  productId: string;
  productName: string;
  productSku?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  notes?: string;
}

export interface UpdateOrderData {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  notes?: string;
  estimatedDelivery?: Date;
  deliveredAt?: Date;
  cancelledAt?: Date;
  cancelReason?: string;
}

export const ORDER_REPOSITORY = Symbol('ORDER_REPOSITORY');

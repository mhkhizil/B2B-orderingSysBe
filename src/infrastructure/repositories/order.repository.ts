import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import {
  OrderEntity,
  ShopEntity,
  SupplierEntity,
  ShopAddressEntity,
  OrderItemEntity,
  ProductEntity,
} from '@/domain/entities';
import { OrderStatus, PaymentStatus, ProductStatus } from '@/domain/enums';
import {
  IOrderRepository,
  FindOrdersOptions,
  CreateOrderData,
  UpdateOrderData,
} from '@/domain/repositories';
import type {
  Order,
  Shop,
  Supplier,
  ShopAddress,
  OrderItem,
  Product,
  OrderStatusHistory,
} from '@prisma/client';

type OrderItemWithProduct = OrderItem & {
  product?: Product | null;
};

type OrderWithRelations = Order & {
  shop?: Shop | null;
  supplier?: Supplier | null;
  deliveryAddress?: ShopAddress | null;
  items?: OrderItemWithProduct[];
  statusHistory?: OrderStatusHistory[];
};

@Injectable()
export class OrderRepository implements IOrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toShopEntity(prismaShop: Shop | null | undefined): ShopEntity | undefined {
    if (!prismaShop) {
      return undefined;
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
    });
  }

  private toSupplierEntity(
    prismaSupplier: Supplier | null | undefined,
  ): SupplierEntity | undefined {
    if (!prismaSupplier) {
      return undefined;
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
    });
  }

  private toAddressEntity(
    prismaAddress: ShopAddress | null | undefined,
  ): ShopAddressEntity | undefined {
    if (!prismaAddress) {
      return undefined;
    }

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

  private toProductEntity(prismaProduct: Product | null | undefined): ProductEntity | undefined {
    if (!prismaProduct) {
      return undefined;
    }

    return new ProductEntity({
      id: prismaProduct.id,
      supplierId: prismaProduct.supplierId,
      categoryId: prismaProduct.categoryId,
      name: prismaProduct.name,
      slug: prismaProduct.slug,
      description: prismaProduct.description ?? undefined,
      sku: prismaProduct.sku ?? undefined,
      barcode: prismaProduct.barcode ?? undefined,
      price: prismaProduct.price,
      compareAtPrice: prismaProduct.compareAtPrice ?? undefined,
      costPrice: prismaProduct.costPrice ?? undefined,
      quantity: prismaProduct.quantity,
      minOrderQty: prismaProduct.minOrderQty,
      maxOrderQty: prismaProduct.maxOrderQty ?? undefined,
      unit: prismaProduct.unit,
      weight: prismaProduct.weight ?? undefined,
      weightUnit: prismaProduct.weightUnit ?? undefined,
      status: prismaProduct.status as ProductStatus,
      isFeatured: prismaProduct.isFeatured,
      createdAt: prismaProduct.createdAt,
      updatedAt: prismaProduct.updatedAt,
    });
  }

  private toOrderItemEntity(prismaItem: OrderItemWithProduct): OrderItemEntity {
    return new OrderItemEntity({
      id: prismaItem.id,
      orderId: prismaItem.orderId,
      productId: prismaItem.productId,
      productName: prismaItem.productName,
      productSku: prismaItem.productSku ?? undefined,
      quantity: prismaItem.quantity,
      unitPrice: prismaItem.unitPrice,
      totalPrice: prismaItem.totalPrice,
      notes: prismaItem.notes ?? undefined,
      createdAt: prismaItem.createdAt,
      product: this.toProductEntity(prismaItem.product),
    });
  }

  private toEntity(prismaOrder: OrderWithRelations | null): OrderEntity | null {
    if (!prismaOrder) {
      return null;
    }

    return new OrderEntity({
      id: prismaOrder.id,
      orderNumber: prismaOrder.orderNumber,
      shopId: prismaOrder.shopId,
      supplierId: prismaOrder.supplierId,
      deliveryAddressId: prismaOrder.deliveryAddressId,
      subtotal: prismaOrder.subtotal,
      deliveryFee: prismaOrder.deliveryFee,
      tax: prismaOrder.tax,
      discount: prismaOrder.discount,
      total: prismaOrder.total,
      status: prismaOrder.status as OrderStatus,
      paymentStatus: prismaOrder.paymentStatus as PaymentStatus,
      notes: prismaOrder.notes ?? undefined,
      estimatedDelivery: prismaOrder.estimatedDelivery ?? undefined,
      deliveredAt: prismaOrder.deliveredAt ?? undefined,
      cancelledAt: prismaOrder.cancelledAt ?? undefined,
      cancelReason: prismaOrder.cancelReason ?? undefined,
      createdAt: prismaOrder.createdAt,
      updatedAt: prismaOrder.updatedAt,
      shop: this.toShopEntity(prismaOrder.shop),
      supplier: this.toSupplierEntity(prismaOrder.supplier),
      deliveryAddress: this.toAddressEntity(prismaOrder.deliveryAddress),
      items: prismaOrder.items?.map((item: OrderItemWithProduct) => this.toOrderItemEntity(item)),
    });
  }

  async findById(id: string): Promise<OrderEntity | null> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        shop: true,
        supplier: true,
        deliveryAddress: true,
        items: {
          include: { product: true },
        },
        statusHistory: { orderBy: { createdAt: 'desc' } },
      },
    });
    return this.toEntity(order);
  }

  async findByOrderNumber(orderNumber: string): Promise<OrderEntity | null> {
    const order = await this.prisma.order.findUnique({
      where: { orderNumber },
      include: {
        shop: true,
        supplier: true,
        deliveryAddress: true,
        items: {
          include: { product: true },
        },
        statusHistory: { orderBy: { createdAt: 'desc' } },
      },
    });
    return this.toEntity(order);
  }

  async findAll(options?: FindOrdersOptions): Promise<OrderEntity[]> {
    const {
      shopId,
      supplierId,
      status,
      paymentStatus,
      dateFrom,
      dateTo,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = options || {};

    const orders = await this.prisma.order.findMany({
      where: {
        ...(shopId && { shopId }),
        ...(supplierId && { supplierId }),
        ...(status && { status }),
        ...(paymentStatus && { paymentStatus }),
        ...((dateFrom || dateTo) && {
          createdAt: {
            ...(dateFrom && { gte: dateFrom }),
            ...(dateTo && { lte: dateTo }),
          },
        }),
      },
      include: {
        shop: true,
        supplier: true,
        deliveryAddress: true,
        items: {
          include: { product: true },
        },
        statusHistory: { orderBy: { createdAt: 'desc' } },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
    });

    return orders.map((order: OrderWithRelations) => this.toEntity(order)!);
  }

  async count(options?: FindOrdersOptions): Promise<number> {
    const { shopId, supplierId, status, paymentStatus, dateFrom, dateTo } = options || {};

    return this.prisma.order.count({
      where: {
        ...(shopId && { shopId }),
        ...(supplierId && { supplierId }),
        ...(status && { status }),
        ...(paymentStatus && { paymentStatus }),
        ...((dateFrom || dateTo) && {
          createdAt: {
            ...(dateFrom && { gte: dateFrom }),
            ...(dateTo && { lte: dateTo }),
          },
        }),
      },
    });
  }

  async create(data: CreateOrderData): Promise<OrderEntity> {
    const { items, ...orderData } = data;

    const order = await this.prisma.order.create({
      data: {
        ...orderData,
        items: {
          create: items,
        },
        statusHistory: {
          create: {
            status: OrderStatus.PENDING,
            notes: 'Order created',
          },
        },
      },
      include: {
        shop: true,
        supplier: true,
        deliveryAddress: true,
        items: {
          include: { product: true },
        },
        statusHistory: { orderBy: { createdAt: 'desc' } },
      },
    });

    return this.toEntity(order)!;
  }

  async update(id: string, data: UpdateOrderData): Promise<OrderEntity> {
    const order = await this.prisma.order.update({
      where: { id },
      data,
      include: {
        shop: true,
        supplier: true,
        deliveryAddress: true,
        items: {
          include: { product: true },
        },
        statusHistory: { orderBy: { createdAt: 'desc' } },
      },
    });

    return this.toEntity(order)!;
  }

  async updateStatus(id: string, status: OrderStatus, notes?: string): Promise<OrderEntity> {
    const order = await this.prisma.order.update({
      where: { id },
      data: {
        status,
        ...(status === OrderStatus.DELIVERED && { deliveredAt: new Date() }),
        ...(status === OrderStatus.CANCELLED && { cancelledAt: new Date() }),
        statusHistory: {
          create: {
            status,
            notes,
          },
        },
      },
      include: {
        shop: true,
        supplier: true,
        deliveryAddress: true,
        items: {
          include: { product: true },
        },
        statusHistory: { orderBy: { createdAt: 'desc' } },
      },
    });

    return this.toEntity(order)!;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.order.delete({
      where: { id },
    });
  }

  async generateOrderNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');

    // Get count of orders today
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));

    const count = await this.prisma.order.count({
      where: {
        createdAt: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    const sequence = (count + 1).toString().padStart(4, '0');
    return `ORD-${year}${month}${day}-${sequence}`;
  }
}

import {
  Injectable,
  Inject,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import {
  IOrderRepository,
  ORDER_REPOSITORY,
  IShopRepository,
  SHOP_REPOSITORY,
  IProductRepository,
  PRODUCT_REPOSITORY,
  ISupplierRepository,
  SUPPLIER_REPOSITORY,
} from '@/domain/repositories';
import {
  CreateOrderDto,
  UpdateOrderDto,
  UpdateOrderStatusDto,
  CancelOrderDto,
  QueryOrderDto,
} from '@/application/dtos';
import { PaginatedResponseDto } from '@/application/dtos/common/pagination.dto';
import { OrderEntity } from '@/domain/entities';
import { OrderStatus, UserRole } from '@/domain/enums';

@Injectable()
export class OrderService {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: IOrderRepository,
    @Inject(SHOP_REPOSITORY)
    private readonly shopRepository: IShopRepository,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: IProductRepository,
    @Inject(SUPPLIER_REPOSITORY)
    private readonly supplierRepository: ISupplierRepository,
  ) {}

  async findAll(userId: string, role: UserRole, options: QueryOrderDto) {
    const { page = 1, limit = 10, dateFrom, dateTo, ...restOptions } = options;

    const queryOptions = {
      ...restOptions,
      page,
      limit,
      dateFrom: dateFrom ? new Date(dateFrom) : undefined,
      dateTo: dateTo ? new Date(dateTo) : undefined,
    };

    // Filter by role
    if (role === UserRole.SHOP_OWNER) {
      const shop = await this.shopRepository.findByUserId(userId);
      if (!shop) throw new ForbiddenException('Shop profile not found');
      queryOptions.shopId = shop.id;
    } else if (role === UserRole.SUPPLIER) {
      const supplier = await this.supplierRepository.findByUserId(userId);
      if (!supplier) throw new ForbiddenException('Supplier profile not found');
      queryOptions.supplierId = supplier.id;
    }

    const [orders, total] = await Promise.all([
      this.orderRepository.findAll(queryOptions),
      this.orderRepository.count(queryOptions),
    ]);

    return new PaginatedResponseDto(orders, total, page, limit);
  }

  async findById(id: string, userId: string, role: UserRole): Promise<OrderEntity> {
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Check access
    if (role === UserRole.SHOP_OWNER) {
      const shop = await this.shopRepository.findByUserId(userId);
      if (!shop || order.shopId !== shop.id) {
        throw new ForbiddenException('You can only view your own orders');
      }
    } else if (role === UserRole.SUPPLIER) {
      const supplier = await this.supplierRepository.findByUserId(userId);
      if (!supplier || order.supplierId !== supplier.id) {
        throw new ForbiddenException('You can only view orders for your products');
      }
    }

    return order;
  }

  async create(userId: string, dto: CreateOrderDto): Promise<OrderEntity> {
    const shop = await this.shopRepository.findByUserId(userId);
    if (!shop) {
      throw new ForbiddenException('You must be a shop owner to create orders');
    }

    // Validate supplier
    const supplier = await this.supplierRepository.findById(dto.supplierId);
    if (!supplier) {
      throw new BadRequestException('Supplier not found');
    }

    // Calculate order totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of dto.items) {
      const product = await this.productRepository.findById(item.productId);
      if (!product) {
        throw new BadRequestException(`Product ${item.productId} not found`);
      }

      if (product.supplierId !== dto.supplierId) {
        throw new BadRequestException(
          `Product ${product.name} does not belong to the selected supplier`,
        );
      }

      if (!product.isAvailable()) {
        throw new BadRequestException(`Product ${product.name} is not available`);
      }

      if (item.quantity < product.minOrderQty) {
        throw new BadRequestException(
          `Minimum order quantity for ${product.name} is ${product.minOrderQty}`,
        );
      }

      if (product.maxOrderQty && item.quantity > product.maxOrderQty) {
        throw new BadRequestException(
          `Maximum order quantity for ${product.name} is ${product.maxOrderQty}`,
        );
      }

      if (item.quantity > product.quantity) {
        throw new BadRequestException(`Insufficient stock for ${product.name}`);
      }

      const totalPrice = product.price * item.quantity;
      subtotal += totalPrice;

      orderItems.push({
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        quantity: item.quantity,
        unitPrice: product.price,
        totalPrice,
        notes: item.notes,
      });
    }

    const total = subtotal; // Add tax, delivery fee, discount calculations as needed

    // Generate order number
    const orderNumber = await this.orderRepository.generateOrderNumber();

    // Create order
    const order = await this.orderRepository.create({
      orderNumber,
      shopId: shop.id,
      supplierId: dto.supplierId,
      deliveryAddressId: dto.deliveryAddressId,
      subtotal,
      total,
      notes: dto.notes,
      items: orderItems,
    });

    // Decrement product stock
    for (const item of dto.items) {
      await this.productRepository.decrementStock(item.productId, item.quantity);
    }

    // Increment supplier total orders
    await this.supplierRepository.incrementTotalOrders(dto.supplierId);

    return order;
  }

  async updateStatus(
    id: string,
    userId: string,
    role: UserRole,
    dto: UpdateOrderStatusDto,
  ): Promise<OrderEntity> {
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Only supplier or admin can update status
    if (role === UserRole.SUPPLIER) {
      const supplier = await this.supplierRepository.findByUserId(userId);
      if (!supplier || order.supplierId !== supplier.id) {
        throw new ForbiddenException('You can only update status for your own orders');
      }
    } else if (role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only suppliers or admins can update order status');
    }

    return this.orderRepository.updateStatus(id, dto.status, dto.notes);
  }

  async cancel(
    id: string,
    userId: string,
    role: UserRole,
    dto: CancelOrderDto,
  ): Promise<OrderEntity> {
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Shop owners can cancel their own orders, suppliers/admins can cancel any
    if (role === UserRole.SHOP_OWNER) {
      const shop = await this.shopRepository.findByUserId(userId);
      if (!shop || order.shopId !== shop.id) {
        throw new ForbiddenException('You can only cancel your own orders');
      }
    } else if (role === UserRole.SUPPLIER) {
      const supplier = await this.supplierRepository.findByUserId(userId);
      if (!supplier || order.supplierId !== supplier.id) {
        throw new ForbiddenException('You can only cancel orders for your products');
      }
    }

    if (!order.canBeCancelled()) {
      throw new BadRequestException('This order cannot be cancelled');
    }

    return this.orderRepository.update(id, {
      status: OrderStatus.CANCELLED,
      cancelledAt: new Date(),
      cancelReason: dto.cancelReason,
    });
  }
}

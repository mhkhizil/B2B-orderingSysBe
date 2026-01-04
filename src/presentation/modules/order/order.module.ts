import { Module } from '@nestjs/common';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import {
  OrderRepository,
  ShopRepository,
  ProductRepository,
  SupplierRepository,
} from '@/infrastructure/repositories';
import {
  ORDER_REPOSITORY,
  SHOP_REPOSITORY,
  PRODUCT_REPOSITORY,
  SUPPLIER_REPOSITORY,
} from '@/domain/repositories';

@Module({
  controllers: [OrderController],
  providers: [
    OrderService,
    {
      provide: ORDER_REPOSITORY,
      useClass: OrderRepository,
    },
    {
      provide: SHOP_REPOSITORY,
      useClass: ShopRepository,
    },
    {
      provide: PRODUCT_REPOSITORY,
      useClass: ProductRepository,
    },
    {
      provide: SUPPLIER_REPOSITORY,
      useClass: SupplierRepository,
    },
  ],
  exports: [OrderService],
})
export class OrderModule {}

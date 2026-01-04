import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { ProductRepository, SupplierRepository } from '@/infrastructure/repositories';
import { PRODUCT_REPOSITORY, SUPPLIER_REPOSITORY } from '@/domain/repositories';

@Module({
  controllers: [ProductController],
  providers: [
    ProductService,
    {
      provide: PRODUCT_REPOSITORY,
      useClass: ProductRepository,
    },
    {
      provide: SUPPLIER_REPOSITORY,
      useClass: SupplierRepository,
    },
  ],
  exports: [ProductService],
})
export class ProductModule {}

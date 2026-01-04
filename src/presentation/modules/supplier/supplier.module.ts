import { Module } from '@nestjs/common';
import { SupplierController } from './supplier.controller';
import { SupplierService } from './supplier.service';
import { SupplierRepository } from '@/infrastructure/repositories';
import { SUPPLIER_REPOSITORY } from '@/domain/repositories';

@Module({
  controllers: [SupplierController],
  providers: [
    SupplierService,
    {
      provide: SUPPLIER_REPOSITORY,
      useClass: SupplierRepository,
    },
  ],
  exports: [SupplierService],
})
export class SupplierModule {}

import { Module } from '@nestjs/common';
import { ShopController } from './shop.controller';
import { ShopService } from './shop.service';
import { ShopRepository } from '@/infrastructure/repositories';
import { SHOP_REPOSITORY } from '@/domain/repositories';

@Module({
  controllers: [ShopController],
  providers: [
    ShopService,
    {
      provide: SHOP_REPOSITORY,
      useClass: ShopRepository,
    },
  ],
  exports: [ShopService],
})
export class ShopModule {}

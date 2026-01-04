import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

// Infrastructure modules
import { DatabaseModule } from './infrastructure/database/database.module';

// Presentation modules (feature modules)
import { AuthModule } from './presentation/modules/auth/auth.module';
import { UserModule } from './presentation/modules/user/user.module';
import { SupplierModule } from './presentation/modules/supplier/supplier.module';
import { ShopModule } from './presentation/modules/shop/shop.module';
import { ProductModule } from './presentation/modules/product/product.module';
import { CategoryModule } from './presentation/modules/category/category.module';
import { OrderModule } from './presentation/modules/order/order.module';

// Common modules
import { HealthModule } from './common/health/health.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),

    // Infrastructure
    DatabaseModule,

    // Common
    HealthModule,

    // Features
    AuthModule,
    UserModule,
    SupplierModule,
    ShopModule,
    ProductModule,
    CategoryModule,
    OrderModule,
  ],
})
export class AppModule {}

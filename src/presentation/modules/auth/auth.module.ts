import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { RegisterUseCase, LoginUseCase } from '@/application/use-cases';
import { UserRepository, SupplierRepository, ShopRepository } from '@/infrastructure/repositories';
import { USER_REPOSITORY, SUPPLIER_REPOSITORY, SHOP_REPOSITORY } from '@/domain/repositories';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET_KEY'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '7d',
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    LocalStrategy,
    RegisterUseCase,
    LoginUseCase,
    {
      provide: USER_REPOSITORY,
      useClass: UserRepository,
    },
    {
      provide: SUPPLIER_REPOSITORY,
      useClass: SupplierRepository,
    },
    {
      provide: SHOP_REPOSITORY,
      useClass: ShopRepository,
    },
  ],
  exports: [AuthService, JwtStrategy],
})
export class AuthModule {}

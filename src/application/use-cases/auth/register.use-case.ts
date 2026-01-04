import { Inject, Injectable, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import {
  IUserRepository,
  USER_REPOSITORY,
  ISupplierRepository,
  SUPPLIER_REPOSITORY,
  IShopRepository,
  SHOP_REPOSITORY,
} from '@/domain/repositories';
import { UserRole } from '@/domain/enums';
import { RegisterDto, RegisterSupplierDto, RegisterShopDto } from '@/application/dtos';

@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(SUPPLIER_REPOSITORY)
    private readonly supplierRepository: ISupplierRepository,
    @Inject(SHOP_REPOSITORY)
    private readonly shopRepository: IShopRepository,
  ) {}

  async execute(dto: RegisterDto | RegisterSupplierDto | RegisterShopDto) {
    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // Create user
    const user = await this.userRepository.create({
      email: dto.email,
      password: hashedPassword,
      firstName: dto.firstName,
      lastName: dto.lastName,
      phone: dto.phone,
      role: dto.role,
    });

    // Create supplier profile if registering as supplier
    if (dto.role === UserRole.SUPPLIER && 'businessName' in dto) {
      await this.supplierRepository.create({
        userId: user.id,
        businessName: (dto as RegisterSupplierDto).businessName,
        description: (dto as RegisterSupplierDto).businessDescription,
      });
    }

    // Create shop profile if registering as shop owner
    if (dto.role === UserRole.SHOP_OWNER && 'shopName' in dto) {
      await this.shopRepository.create({
        userId: user.id,
        shopName: (dto as RegisterShopDto).shopName,
        description: (dto as RegisterShopDto).shopDescription,
      });
    }

    return user;
  }
}

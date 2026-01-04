import { UserEntity } from './user.entity';
import { ShopAddressEntity } from './shop-address.entity';

export class ShopEntity {
  id: string;
  userId: string;
  shopName: string;
  businessLicense?: string;
  taxId?: string;
  description?: string;
  logo?: string;
  isVerified: boolean;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  user?: UserEntity;
  addresses?: ShopAddressEntity[];

  constructor(partial: Partial<ShopEntity>) {
    Object.assign(this, partial);
  }
}

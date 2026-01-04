import { UserEntity } from './user.entity';
import { SupplierAddressEntity } from './supplier-address.entity';

export class SupplierEntity {
  id: string;
  userId: string;
  businessName: string;
  businessLicense?: string;
  taxId?: string;
  description?: string;
  logo?: string;
  website?: string;
  rating: number;
  totalOrders: number;
  isVerified: boolean;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  user?: UserEntity;
  addresses?: SupplierAddressEntity[];

  constructor(partial: Partial<SupplierEntity>) {
    Object.assign(this, partial);
  }
}

import { SupplierEntity } from '../entities';

export interface ISupplierRepository {
  findById(id: string): Promise<SupplierEntity | null>;
  findByUserId(userId: string): Promise<SupplierEntity | null>;
  findAll(options?: FindSuppliersOptions): Promise<SupplierEntity[]>;
  count(options?: FindSuppliersOptions): Promise<number>;
  create(data: CreateSupplierData): Promise<SupplierEntity>;
  update(id: string, data: UpdateSupplierData): Promise<SupplierEntity>;
  delete(id: string): Promise<void>;
  incrementTotalOrders(id: string): Promise<void>;
  updateRating(id: string, rating: number): Promise<void>;
}

export interface FindSuppliersOptions {
  search?: string;
  isVerified?: boolean;
  categoryId?: string;
  page?: number;
  limit?: number;
}

export interface CreateSupplierData {
  userId: string;
  businessName: string;
  businessLicense?: string;
  taxId?: string;
  description?: string;
  logo?: string;
  website?: string;
}

export interface UpdateSupplierData {
  businessName?: string;
  businessLicense?: string;
  taxId?: string;
  description?: string;
  logo?: string;
  website?: string;
  isVerified?: boolean;
  verifiedAt?: Date;
}

export const SUPPLIER_REPOSITORY = Symbol('SUPPLIER_REPOSITORY');

import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { ISupplierRepository, SUPPLIER_REPOSITORY } from '@/domain/repositories';
import { CreateSupplierDto, UpdateSupplierDto, AdminUpdateSupplierDto } from '@/application/dtos';
import { PaginatedResponseDto } from '@/application/dtos/common/pagination.dto';
import { SupplierEntity } from '@/domain/entities';

@Injectable()
export class SupplierService {
  constructor(
    @Inject(SUPPLIER_REPOSITORY)
    private readonly supplierRepository: ISupplierRepository,
  ) {}

  async findAll(options: {
    search?: string;
    isVerified?: boolean;
    categoryId?: string;
    page?: number;
    limit?: number;
  }) {
    const { page = 1, limit = 10 } = options;
    const [suppliers, total] = await Promise.all([
      this.supplierRepository.findAll(options),
      this.supplierRepository.count(options),
    ]);

    return new PaginatedResponseDto(suppliers, total, page, limit);
  }

  async findById(id: string): Promise<SupplierEntity> {
    const supplier = await this.supplierRepository.findById(id);
    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }
    return supplier;
  }

  async findByUserId(userId: string): Promise<SupplierEntity> {
    const supplier = await this.supplierRepository.findByUserId(userId);
    if (!supplier) {
      throw new NotFoundException('Supplier profile not found');
    }
    return supplier;
  }

  async create(userId: string, dto: CreateSupplierDto): Promise<SupplierEntity> {
    return this.supplierRepository.create({
      userId,
      ...dto,
    });
  }

  async update(id: string, dto: UpdateSupplierDto): Promise<SupplierEntity> {
    await this.findById(id);
    return this.supplierRepository.update(id, dto);
  }

  async adminUpdate(id: string, dto: AdminUpdateSupplierDto): Promise<SupplierEntity> {
    await this.findById(id);
    return this.supplierRepository.update(id, {
      ...dto,
      ...(dto.isVerified && { verifiedAt: new Date() }),
    });
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);
    await this.supplierRepository.delete(id);
  }
}

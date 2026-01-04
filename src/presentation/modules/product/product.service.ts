import { Injectable, Inject, NotFoundException, ForbiddenException } from '@nestjs/common';
import {
  IProductRepository,
  PRODUCT_REPOSITORY,
  ISupplierRepository,
  SUPPLIER_REPOSITORY,
} from '@/domain/repositories';
import { CreateProductDto, UpdateProductDto, QueryProductDto } from '@/application/dtos';
import { PaginatedResponseDto } from '@/application/dtos/common/pagination.dto';
import { ProductEntity } from '@/domain/entities';
import { generateSlug } from '@/common/utils';

@Injectable()
export class ProductService {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: IProductRepository,
    @Inject(SUPPLIER_REPOSITORY)
    private readonly supplierRepository: ISupplierRepository,
  ) {}

  async findAll(options: QueryProductDto) {
    const { page = 1, limit = 10 } = options;
    const [products, total] = await Promise.all([
      this.productRepository.findAll(options),
      this.productRepository.count(options),
    ]);

    return new PaginatedResponseDto(products, total, page, limit);
  }

  async findById(id: string): Promise<ProductEntity> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async findBySlug(supplierId: string, slug: string): Promise<ProductEntity> {
    const product = await this.productRepository.findBySlug(supplierId, slug);
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async create(userId: string, dto: CreateProductDto): Promise<ProductEntity> {
    const supplier = await this.supplierRepository.findByUserId(userId);
    if (!supplier) {
      throw new ForbiddenException('You must be a supplier to create products');
    }

    const slug = dto.slug || generateSlug(dto.name);

    return this.productRepository.create({
      ...dto,
      slug,
      supplierId: supplier.id,
    });
  }

  async update(id: string, userId: string, dto: UpdateProductDto): Promise<ProductEntity> {
    const product = await this.findById(id);
    const supplier = await this.supplierRepository.findByUserId(userId);

    if (!supplier || product.supplierId !== supplier.id) {
      throw new ForbiddenException('You can only update your own products');
    }

    const updateData = { ...dto };
    if (dto.name && !dto.slug) {
      updateData.slug = generateSlug(dto.name);
    }

    return this.productRepository.update(id, updateData);
  }

  async delete(id: string, userId: string): Promise<void> {
    const product = await this.findById(id);
    const supplier = await this.supplierRepository.findByUserId(userId);

    if (!supplier || product.supplierId !== supplier.id) {
      throw new ForbiddenException('You can only delete your own products');
    }

    await this.productRepository.delete(id);
  }

  async getSupplierProducts(userId: string, options: QueryProductDto) {
    const supplier = await this.supplierRepository.findByUserId(userId);
    if (!supplier) {
      throw new ForbiddenException('Supplier profile not found');
    }

    return this.findAll({ ...options, supplierId: supplier.id });
  }
}

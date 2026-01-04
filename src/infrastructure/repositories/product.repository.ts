import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import {
  ProductEntity,
  SupplierEntity,
  CategoryEntity,
  ProductImageEntity,
} from '@/domain/entities';
import {
  IProductRepository,
  FindProductsOptions,
  CreateProductData,
  UpdateProductData,
} from '@/domain/repositories';
import type { Product, Supplier, Category, ProductImage } from '@prisma/client';
import { ProductStatus } from '@/domain/enums';

type ProductWithRelations = Product & {
  supplier?: Supplier | null;
  category?: Category | null;
  images?: ProductImage[];
};

@Injectable()
export class ProductRepository implements IProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toSupplierEntity(
    prismaSupplier: Supplier | null | undefined,
  ): SupplierEntity | undefined {
    if (!prismaSupplier) {
      return undefined;
    }

    return new SupplierEntity({
      id: prismaSupplier.id,
      userId: prismaSupplier.userId,
      businessName: prismaSupplier.businessName,
      businessLicense: prismaSupplier.businessLicense ?? undefined,
      taxId: prismaSupplier.taxId ?? undefined,
      description: prismaSupplier.description ?? undefined,
      logo: prismaSupplier.logo ?? undefined,
      website: prismaSupplier.website ?? undefined,
      rating: prismaSupplier.rating,
      totalOrders: prismaSupplier.totalOrders,
      isVerified: prismaSupplier.isVerified,
      verifiedAt: prismaSupplier.verifiedAt ?? undefined,
      createdAt: prismaSupplier.createdAt,
      updatedAt: prismaSupplier.updatedAt,
    });
  }

  private toCategoryEntity(
    prismaCategory: Category | null | undefined,
  ): CategoryEntity | undefined {
    if (!prismaCategory) {
      return undefined;
    }

    return new CategoryEntity({
      id: prismaCategory.id,
      name: prismaCategory.name,
      slug: prismaCategory.slug,
      description: prismaCategory.description ?? undefined,
      image: prismaCategory.image ?? undefined,
      parentId: prismaCategory.parentId ?? undefined,
      isActive: prismaCategory.isActive,
      sortOrder: prismaCategory.sortOrder,
      createdAt: prismaCategory.createdAt,
      updatedAt: prismaCategory.updatedAt,
    });
  }

  private toImageEntity(prismaImage: ProductImage): ProductImageEntity {
    return new ProductImageEntity({
      id: prismaImage.id,
      productId: prismaImage.productId,
      url: prismaImage.url,
      alt: prismaImage.alt ?? undefined,
      sortOrder: prismaImage.sortOrder,
      isDefault: prismaImage.isDefault,
      createdAt: prismaImage.createdAt,
    });
  }

  private toEntity(prismaProduct: ProductWithRelations | null): ProductEntity | null {
    if (!prismaProduct) {
      return null;
    }

    return new ProductEntity({
      id: prismaProduct.id,
      supplierId: prismaProduct.supplierId,
      categoryId: prismaProduct.categoryId,
      name: prismaProduct.name,
      slug: prismaProduct.slug,
      description: prismaProduct.description ?? undefined,
      sku: prismaProduct.sku ?? undefined,
      barcode: prismaProduct.barcode ?? undefined,
      price: prismaProduct.price,
      compareAtPrice: prismaProduct.compareAtPrice ?? undefined,
      costPrice: prismaProduct.costPrice ?? undefined,
      quantity: prismaProduct.quantity,
      minOrderQty: prismaProduct.minOrderQty,
      maxOrderQty: prismaProduct.maxOrderQty ?? undefined,
      unit: prismaProduct.unit,
      weight: prismaProduct.weight ?? undefined,
      weightUnit: prismaProduct.weightUnit ?? undefined,
      status: prismaProduct.status as ProductStatus,
      isFeatured: prismaProduct.isFeatured,
      createdAt: prismaProduct.createdAt,
      updatedAt: prismaProduct.updatedAt,
      supplier: this.toSupplierEntity(prismaProduct.supplier),
      category: this.toCategoryEntity(prismaProduct.category),
      images: prismaProduct.images?.map((img: ProductImage) => this.toImageEntity(img)),
    });
  }

  async findById(id: string): Promise<ProductEntity | null> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        supplier: true,
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
      },
    });
    return this.toEntity(product);
  }

  async findBySlug(supplierId: string, slug: string): Promise<ProductEntity | null> {
    const product = await this.prisma.product.findUnique({
      where: {
        supplierId_slug: { supplierId, slug },
      },
      include: {
        supplier: true,
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
      },
    });
    return this.toEntity(product);
  }

  async findAll(options?: FindProductsOptions): Promise<ProductEntity[]> {
    const {
      supplierId,
      categoryId,
      status,
      search,
      minPrice,
      maxPrice,
      isFeatured,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = options || {};

    const products = await this.prisma.product.findMany({
      where: {
        ...(supplierId && { supplierId }),
        ...(categoryId && { categoryId }),
        ...(status && { status }),
        ...(isFeatured !== undefined && { isFeatured }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
            { sku: { contains: search, mode: 'insensitive' } },
          ],
        }),
        ...((minPrice !== undefined || maxPrice !== undefined) && {
          price: {
            ...(minPrice !== undefined && { gte: minPrice }),
            ...(maxPrice !== undefined && { lte: maxPrice }),
          },
        }),
      },
      include: {
        supplier: true,
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
    });

    return products.map((product: ProductWithRelations) => this.toEntity(product)!);
  }

  async count(options?: FindProductsOptions): Promise<number> {
    const { supplierId, categoryId, status, search, minPrice, maxPrice, isFeatured } =
      options || {};

    return this.prisma.product.count({
      where: {
        ...(supplierId && { supplierId }),
        ...(categoryId && { categoryId }),
        ...(status && { status }),
        ...(isFeatured !== undefined && { isFeatured }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
            { sku: { contains: search, mode: 'insensitive' } },
          ],
        }),
        ...((minPrice !== undefined || maxPrice !== undefined) && {
          price: {
            ...(minPrice !== undefined && { gte: minPrice }),
            ...(maxPrice !== undefined && { lte: maxPrice }),
          },
        }),
      },
    });
  }

  async create(data: CreateProductData): Promise<ProductEntity> {
    const product = await this.prisma.product.create({
      data,
      include: {
        supplier: true,
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
      },
    });
    return this.toEntity(product)!;
  }

  async update(id: string, data: UpdateProductData): Promise<ProductEntity> {
    const product = await this.prisma.product.update({
      where: { id },
      data,
      include: {
        supplier: true,
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
      },
    });
    return this.toEntity(product)!;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.product.delete({
      where: { id },
    });
  }

  async updateStock(id: string, quantity: number): Promise<void> {
    await this.prisma.product.update({
      where: { id },
      data: { quantity },
    });
  }

  async decrementStock(id: string, quantity: number): Promise<void> {
    await this.prisma.product.update({
      where: { id },
      data: {
        quantity: { decrement: quantity },
      },
    });
  }
}

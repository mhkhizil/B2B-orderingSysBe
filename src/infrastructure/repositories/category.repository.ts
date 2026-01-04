import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CategoryEntity } from '@/domain/entities';
import {
  ICategoryRepository,
  FindCategoriesOptions,
  CreateCategoryData,
  UpdateCategoryData,
} from '@/domain/repositories';
import type { Category } from '@prisma/client';

type CategoryWithRelations = Category & {
  parent?: Category | null;
  children?: Category[];
};

@Injectable()
export class CategoryRepository implements ICategoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(prismaCategory: CategoryWithRelations | null): CategoryEntity | null {
    if (!prismaCategory) {
      return null;
    }

    const parentEntity = prismaCategory.parent
      ? this.toEntity({ ...prismaCategory.parent, parent: null, children: [] })
      : null;

    const childrenEntities = prismaCategory.children
      ? prismaCategory.children
          .map((child: Category) => this.toEntity({ ...child, parent: null, children: [] }))
          .filter((child): child is CategoryEntity => child !== null)
      : undefined;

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
      parent: parentEntity ?? undefined,
      children: childrenEntities,
    });
  }

  async findById(id: string): Promise<CategoryEntity | null> {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        parent: true,
        children: true,
      },
    });
    return this.toEntity(category);
  }

  async findBySlug(slug: string): Promise<CategoryEntity | null> {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: {
        parent: true,
        children: true,
      },
    });
    return this.toEntity(category);
  }

  async findAll(options?: FindCategoriesOptions): Promise<CategoryEntity[]> {
    const { parentId, isActive, search, page = 1, limit = 100 } = options || {};

    const categories = await this.prisma.category.findMany({
      where: {
        ...(parentId !== undefined && { parentId }),
        ...(isActive !== undefined && { isActive }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
      include: {
        parent: true,
        children: true,
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });

    return categories.map((category: CategoryWithRelations) => this.toEntity(category)!);
  }

  async findRootCategories(): Promise<CategoryEntity[]> {
    const categories = await this.prisma.category.findMany({
      where: { parentId: null },
      include: {
        parent: true,
        children: true,
      },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });

    return categories.map((category: CategoryWithRelations) => this.toEntity(category)!);
  }

  async findChildren(parentId: string): Promise<CategoryEntity[]> {
    const categories = await this.prisma.category.findMany({
      where: { parentId },
      include: {
        parent: true,
        children: true,
      },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });

    return categories.map((category: CategoryWithRelations) => this.toEntity(category)!);
  }

  async count(options?: FindCategoriesOptions): Promise<number> {
    const { parentId, isActive, search } = options || {};

    return this.prisma.category.count({
      where: {
        ...(parentId !== undefined && { parentId }),
        ...(isActive !== undefined && { isActive }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
    });
  }

  async create(data: CreateCategoryData): Promise<CategoryEntity> {
    const category = await this.prisma.category.create({
      data,
      include: {
        parent: true,
        children: true,
      },
    });
    return this.toEntity(category)!;
  }

  async update(id: string, data: UpdateCategoryData): Promise<CategoryEntity> {
    const category = await this.prisma.category.update({
      where: { id },
      data,
      include: {
        parent: true,
        children: true,
      },
    });
    return this.toEntity(category)!;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.category.delete({
      where: { id },
    });
  }
}

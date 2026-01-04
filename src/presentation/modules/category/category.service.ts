import { Injectable, Inject, NotFoundException, ConflictException } from '@nestjs/common';
import { ICategoryRepository, CATEGORY_REPOSITORY } from '@/domain/repositories';
import { CreateCategoryDto, UpdateCategoryDto } from '@/application/dtos';
import { PaginatedResponseDto } from '@/application/dtos/common/pagination.dto';
import { CategoryEntity } from '@/domain/entities';
import { generateSlug } from '@/common/utils';

@Injectable()
export class CategoryService {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async findAll(options: {
    parentId?: string | null;
    isActive?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const { page = 1, limit = 100 } = options;
    const [categories, total] = await Promise.all([
      this.categoryRepository.findAll(options),
      this.categoryRepository.count(options),
    ]);

    return new PaginatedResponseDto(categories, total, page, limit);
  }

  async findRootCategories(): Promise<CategoryEntity[]> {
    return this.categoryRepository.findRootCategories();
  }

  async findById(id: string): Promise<CategoryEntity> {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  async findBySlug(slug: string): Promise<CategoryEntity> {
    const category = await this.categoryRepository.findBySlug(slug);
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  async create(dto: CreateCategoryDto): Promise<CategoryEntity> {
    const slug = dto.slug || generateSlug(dto.name);

    // Check if slug already exists
    const existingCategory = await this.categoryRepository.findBySlug(slug);
    if (existingCategory) {
      throw new ConflictException('Category with this slug already exists');
    }

    return this.categoryRepository.create({
      ...dto,
      slug,
    });
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<CategoryEntity> {
    await this.findById(id);

    const updateData = { ...dto };
    if (dto.name && !dto.slug) {
      updateData.slug = generateSlug(dto.name);
    }

    if (updateData.slug) {
      const existingCategory = await this.categoryRepository.findBySlug(updateData.slug);
      if (existingCategory && existingCategory.id !== id) {
        throw new ConflictException('Category with this slug already exists');
      }
    }

    return this.categoryRepository.update(id, updateData);
  }

  async delete(id: string): Promise<void> {
    const category = await this.findById(id);

    // Check if category has children
    const children = await this.categoryRepository.findChildren(id);
    if (children.length > 0) {
      throw new ConflictException('Cannot delete category with subcategories');
    }

    await this.categoryRepository.delete(id);
  }
}

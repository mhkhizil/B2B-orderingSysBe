import { CategoryEntity } from '../entities';

export interface ICategoryRepository {
  findById(id: string): Promise<CategoryEntity | null>;
  findBySlug(slug: string): Promise<CategoryEntity | null>;
  findAll(options?: FindCategoriesOptions): Promise<CategoryEntity[]>;
  findRootCategories(): Promise<CategoryEntity[]>;
  findChildren(parentId: string): Promise<CategoryEntity[]>;
  count(options?: FindCategoriesOptions): Promise<number>;
  create(data: CreateCategoryData): Promise<CategoryEntity>;
  update(id: string, data: UpdateCategoryData): Promise<CategoryEntity>;
  delete(id: string): Promise<void>;
}

export interface FindCategoriesOptions {
  parentId?: string | null;
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateCategoryData {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parentId?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface UpdateCategoryData {
  name?: string;
  slug?: string;
  description?: string;
  image?: string;
  parentId?: string | null;
  isActive?: boolean;
  sortOrder?: number;
}

export const CATEGORY_REPOSITORY = Symbol('CATEGORY_REPOSITORY');

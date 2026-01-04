import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { ProductStatus } from '@/domain/enums';

export class UpdateProductDto {
  @ApiPropertyOptional({ example: 'uuid-here' })
  @IsUUID()
  @IsOptional()
  categoryId?: string;

  @ApiPropertyOptional({ example: 'USB Cable Type-C' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: 'usb-cable-type-c' })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiPropertyOptional({ example: 'High-quality USB Type-C charging cable' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 'SKU-12345' })
  @IsString()
  @IsOptional()
  sku?: string;

  @ApiPropertyOptional({ example: '1234567890123' })
  @IsString()
  @IsOptional()
  barcode?: string;

  @ApiPropertyOptional({ example: 150.0 })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  price?: number;

  @ApiPropertyOptional({ example: 200.0 })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  compareAtPrice?: number;

  @ApiPropertyOptional({ example: 100.0 })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  costPrice?: number;

  @ApiPropertyOptional({ example: 500 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  quantity?: number;

  @ApiPropertyOptional({ example: 10 })
  @IsNumber()
  @Min(1)
  @IsOptional()
  minOrderQty?: number;

  @ApiPropertyOptional({ example: 100 })
  @IsNumber()
  @Min(1)
  @IsOptional()
  maxOrderQty?: number;

  @ApiPropertyOptional({ example: 'piece' })
  @IsString()
  @IsOptional()
  unit?: string;

  @ApiPropertyOptional({ example: 0.5 })
  @IsNumber()
  @IsOptional()
  weight?: number;

  @ApiPropertyOptional({ example: 'kg' })
  @IsString()
  @IsOptional()
  weightUnit?: string;

  @ApiPropertyOptional({ enum: ProductStatus })
  @IsEnum(ProductStatus)
  @IsOptional()
  status?: ProductStatus;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { ProductStatus } from '@/domain/enums';

export class CreateProductDto {
  @ApiProperty({ example: 'uuid-here' })
  @IsUUID()
  @IsNotEmpty()
  categoryId: string;

  @ApiProperty({ example: 'USB Cable Type-C' })
  @IsString()
  @IsNotEmpty()
  name: string;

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

  @ApiProperty({ example: 150.0 })
  @IsNumber()
  @IsPositive()
  price: number;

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

  @ApiProperty({ example: 500 })
  @IsNumber()
  @Min(0)
  quantity: number;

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

  @ApiPropertyOptional({ enum: ProductStatus, default: ProductStatus.ACTIVE })
  @IsEnum(ProductStatus)
  @IsOptional()
  status?: ProductStatus;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;
}

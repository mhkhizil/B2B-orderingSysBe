import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateSupplierAddressDto {
  @ApiPropertyOptional({ example: 'Main Warehouse' })
  @IsString()
  @IsOptional()
  label?: string;

  @ApiProperty({ example: '123 Warehouse Street' })
  @IsString()
  @IsNotEmpty()
  street: string;

  @ApiProperty({ example: 'Manila' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: 'Metro Manila' })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({ example: '1000' })
  @IsString()
  @IsNotEmpty()
  postalCode: string;

  @ApiPropertyOptional({ example: 'Philippines' })
  @IsString()
  @IsOptional()
  country?: string;

  @ApiPropertyOptional({ example: 14.5995 })
  @IsNumber()
  @IsOptional()
  latitude?: number;

  @ApiPropertyOptional({ example: 120.9842 })
  @IsNumber()
  @IsOptional()
  longitude?: number;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}

export class UpdateSupplierAddressDto {
  @ApiPropertyOptional({ example: 'Main Warehouse' })
  @IsString()
  @IsOptional()
  label?: string;

  @ApiPropertyOptional({ example: '123 Warehouse Street' })
  @IsString()
  @IsOptional()
  street?: string;

  @ApiPropertyOptional({ example: 'Manila' })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiPropertyOptional({ example: 'Metro Manila' })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiPropertyOptional({ example: '1000' })
  @IsString()
  @IsOptional()
  postalCode?: string;

  @ApiPropertyOptional({ example: 'Philippines' })
  @IsString()
  @IsOptional()
  country?: string;

  @ApiPropertyOptional({ example: 14.5995 })
  @IsNumber()
  @IsOptional()
  latitude?: number;

  @ApiPropertyOptional({ example: 120.9842 })
  @IsNumber()
  @IsOptional()
  longitude?: number;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}

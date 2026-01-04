import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateSupplierDto {
  @ApiProperty({ example: 'ABC Trading Co.' })
  @IsString()
  @IsNotEmpty()
  businessName: string;

  @ApiPropertyOptional({ example: 'BL-12345' })
  @IsString()
  @IsOptional()
  businessLicense?: string;

  @ApiPropertyOptional({ example: 'TAX-67890' })
  @IsString()
  @IsOptional()
  taxId?: string;

  @ApiPropertyOptional({ example: 'Your trusted wholesale partner for quality products' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 'https://example.com/logo.png' })
  @IsString()
  @IsOptional()
  logo?: string;

  @ApiPropertyOptional({ example: 'https://www.abctrading.com' })
  @IsUrl()
  @IsOptional()
  website?: string;
}

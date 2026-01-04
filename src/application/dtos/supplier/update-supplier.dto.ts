import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, IsUrl } from 'class-validator';

export class UpdateSupplierDto {
  @ApiPropertyOptional({ example: 'ABC Trading Co.' })
  @IsString()
  @IsOptional()
  businessName?: string;

  @ApiPropertyOptional({ example: 'BL-12345' })
  @IsString()
  @IsOptional()
  businessLicense?: string;

  @ApiPropertyOptional({ example: 'TAX-67890' })
  @IsString()
  @IsOptional()
  taxId?: string;

  @ApiPropertyOptional({ example: 'Your trusted wholesale partner' })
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

export class AdminUpdateSupplierDto extends UpdateSupplierDto {
  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isVerified?: boolean;
}

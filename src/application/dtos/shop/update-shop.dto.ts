import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateShopDto {
  @ApiPropertyOptional({ example: "Maria's Store" })
  @IsString()
  @IsOptional()
  shopName?: string;

  @ApiPropertyOptional({ example: 'BL-12345' })
  @IsString()
  @IsOptional()
  businessLicense?: string;

  @ApiPropertyOptional({ example: 'TAX-67890' })
  @IsString()
  @IsOptional()
  taxId?: string;

  @ApiPropertyOptional({ example: 'Neighborhood convenience store' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 'https://example.com/logo.png' })
  @IsString()
  @IsOptional()
  logo?: string;
}

export class AdminUpdateShopDto extends UpdateShopDto {
  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isVerified?: boolean;
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRole } from '@/domain/enums';

export class RegisterDto {
  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'John' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiPropertyOptional({ example: '+639123456789' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ enum: UserRole, example: UserRole.SHOP_OWNER })
  @IsEnum(UserRole)
  @IsNotEmpty()
  role: UserRole;
}

export class RegisterSupplierDto extends RegisterDto {
  @ApiProperty({ example: 'ABC Trading Co.' })
  @IsString()
  @IsNotEmpty()
  businessName: string;

  @ApiPropertyOptional({ example: 'Your trusted wholesale partner' })
  @IsString()
  @IsOptional()
  businessDescription?: string;
}

export class RegisterShopDto extends RegisterDto {
  @ApiProperty({ example: "Maria's Store" })
  @IsString()
  @IsNotEmpty()
  shopName: string;

  @ApiPropertyOptional({ example: 'Local convenience store' })
  @IsString()
  @IsOptional()
  shopDescription?: string;
}

import {
  Controller,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ShopService } from './shop.service';
import { UpdateShopDto, AdminUpdateShopDto } from '@/application/dtos';
import { JwtAuthGuard, RolesGuard } from '@/common/guards';
import { Roles, CurrentUser } from '@/common/decorators';
import { UserRole } from '@/domain/enums';

@ApiTags('shops')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('shops')
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  @Get()
  @ApiOperation({ summary: 'Get all shops (Admin/Supplier only)' })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'isVerified', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Shops retrieved successfully' })
  async findAll(
    @Query('search') search?: string,
    @Query('isVerified') isVerified?: boolean,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.shopService.findAll({ search, isVerified, page, limit });
  }

  @Roles(UserRole.SHOP_OWNER)
  @Get('profile/me')
  @ApiOperation({ summary: 'Get current shop profile' })
  @ApiResponse({ status: 200, description: 'Shop profile retrieved' })
  @ApiResponse({ status: 404, description: 'Shop profile not found' })
  async getProfile(@CurrentUser('id') userId: string) {
    return this.shopService.findByUserId(userId);
  }

  @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  @Get(':id')
  @ApiOperation({ summary: 'Get shop by ID (Admin/Supplier only)' })
  @ApiResponse({ status: 200, description: 'Shop retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Shop not found' })
  async findById(@Param('id') id: string) {
    return this.shopService.findById(id);
  }

  @Roles(UserRole.SHOP_OWNER)
  @Put('profile/me')
  @ApiOperation({ summary: 'Update current shop profile' })
  @ApiResponse({ status: 200, description: 'Shop profile updated' })
  async updateProfile(@CurrentUser('id') userId: string, @Body() dto: UpdateShopDto) {
    const shop = await this.shopService.findByUserId(userId);
    return this.shopService.update(shop.id, dto);
  }

  @Roles(UserRole.ADMIN)
  @Put(':id')
  @ApiOperation({ summary: 'Update shop by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Shop updated successfully' })
  @ApiResponse({ status: 404, description: 'Shop not found' })
  async update(@Param('id') id: string, @Body() dto: AdminUpdateShopDto) {
    return this.shopService.adminUpdate(id, dto);
  }

  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete shop by ID (Admin only)' })
  @ApiResponse({ status: 204, description: 'Shop deleted successfully' })
  @ApiResponse({ status: 404, description: 'Shop not found' })
  async delete(@Param('id') id: string) {
    await this.shopService.delete(id);
  }
}

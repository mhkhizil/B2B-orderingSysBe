import {
  Controller,
  Get,
  Post,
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
import { SupplierService } from './supplier.service';
import { CreateSupplierDto, UpdateSupplierDto, AdminUpdateSupplierDto } from '@/application/dtos';
import { JwtAuthGuard, RolesGuard } from '@/common/guards';
import { Roles, CurrentUser, Public } from '@/common/decorators';
import { UserRole } from '@/domain/enums';

@ApiTags('suppliers')
@Controller('suppliers')
export class SupplierController {
  constructor(private readonly supplierService: SupplierService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all suppliers' })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'isVerified', required: false, type: Boolean })
  @ApiQuery({ name: 'categoryId', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Suppliers retrieved successfully' })
  async findAll(
    @Query('search') search?: string,
    @Query('isVerified') isVerified?: boolean,
    @Query('categoryId') categoryId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.supplierService.findAll({ search, isVerified, categoryId, page, limit });
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get supplier by ID' })
  @ApiResponse({ status: 200, description: 'Supplier retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Supplier not found' })
  async findById(@Param('id') id: string) {
    return this.supplierService.findById(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPPLIER)
  @Get('profile/me')
  @ApiOperation({ summary: 'Get current supplier profile' })
  @ApiResponse({ status: 200, description: 'Supplier profile retrieved' })
  @ApiResponse({ status: 404, description: 'Supplier profile not found' })
  async getProfile(@CurrentUser('id') userId: string) {
    return this.supplierService.findByUserId(userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPPLIER)
  @Put('profile/me')
  @ApiOperation({ summary: 'Update current supplier profile' })
  @ApiResponse({ status: 200, description: 'Supplier profile updated' })
  async updateProfile(@CurrentUser('id') userId: string, @Body() dto: UpdateSupplierDto) {
    const supplier = await this.supplierService.findByUserId(userId);
    return this.supplierService.update(supplier.id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Put(':id')
  @ApiOperation({ summary: 'Update supplier by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Supplier updated successfully' })
  @ApiResponse({ status: 404, description: 'Supplier not found' })
  async update(@Param('id') id: string, @Body() dto: AdminUpdateSupplierDto) {
    return this.supplierService.adminUpdate(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete supplier by ID (Admin only)' })
  @ApiResponse({ status: 204, description: 'Supplier deleted successfully' })
  @ApiResponse({ status: 404, description: 'Supplier not found' })
  async delete(@Param('id') id: string) {
    await this.supplierService.delete(id);
  }
}

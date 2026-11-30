import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiExcludeController,
} from '@nestjs/swagger';

import { Request } from 'express';
import { DataSource } from 'typeorm';



import { TenancyGuard } from '../../tenancy/tenancy.guard';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';
import { StoresService } from '../service/store.service';
import { CreateStoreDto } from '../dto/stores/ create-store.dto';
import { UpdateStoreDto } from '../dto/stores/ update-store.dto';
import type { SearchParams } from '../../common/utils/search-params.util';



interface TenantRequest extends Request {
  tenantDataSource: DataSource;
  user?: {
    id: number;
  };
}


@ApiBearerAuth('access-token')
@ApiTags('Stores')
@UseGuards(JwtAuthGuard, TenancyGuard)
@Controller('stores')
export class StoresController {
  constructor(
    private readonly storesService: StoresService,
  ) {}

  // =========================================================
  // CREATE STORE
  // =========================================================

  @Post()
  @ApiOperation({ summary: 'Create a store' })
  @ApiResponse({
    status: 201,
    description: 'Store created successfully',
  })
  create(
    @Body() createStoreDto: CreateStoreDto,
    @Req() req: TenantRequest,
  ) {
    return this.storesService.create(
      createStoreDto,
      req.tenantDataSource,
      req.user?.id,
    );
  }

  // =========================================================
  // FIND ALL STORES
  // =========================================================

  @Get()
  @ApiOperation({ summary: 'Get all stores with search and pagination' })
  findAll(
    @Query() searchParams: SearchParams,
    @Req() req: TenantRequest,
  ) {
    return this.storesService.findAll(
      searchParams,
      req.tenantDataSource,
    );
  }

  // =========================================================
  // FIND ALL STORE ITEMS
  // =========================================================

  @Get('items')
  @ApiOperation({ summary: 'Get all store items with search and pagination' })
  findAllItems(
    @Query() searchParams: SearchParams,
    @Req() req: TenantRequest,
  ) {
    return this.storesService.findAllItems(
      searchParams,
      req.tenantDataSource,
    );
  }

  // =========================================================
  // FIND ALL STORE LEDGERS
  // =========================================================

  @Get('ledgers')
  @ApiOperation({ summary: 'Get all store ledgers with search and pagination' })
  findAllLedgers(
    @Query() searchParams: SearchParams,
    @Req() req: TenantRequest,
  ) {
    return this.storesService.findAllLedgers(
      searchParams,
      req.tenantDataSource,
    );
  }

  // =========================================================
  // FIND ONE STORE
  // =========================================================

  @Get(':uuid')
  @ApiOperation({ summary: 'Get one store by UUID' })
  findOne(
    @Param('uuid') uuid: string,
    @Req() req: TenantRequest,
  ) {
    return this.storesService.findOne(
      uuid,
      req.tenantDataSource,
    );
  }

  // =========================================================
  // UPDATE STORE
  // =========================================================

  @Patch(':uuid')
  @ApiOperation({ summary: 'Update a store' })
  update(
    @Param('uuid') uuid: string,
    @Body() updateStoreDto: UpdateStoreDto,
    @Req() req: TenantRequest,
  ) {
    return this.storesService.update(
      uuid,
      updateStoreDto,
      req.tenantDataSource,
      req.user?.id,
    );
  }

  // =========================================================
  // TOGGLE STORE STATUS
  // =========================================================

  @Patch(':uuid/toggle-status')
  @ApiOperation({ summary: 'Activate or deactivate a store' })
  toggleStoreStatus(
    @Param('uuid') uuid: string,
    @Req() req: TenantRequest,
  ) {
    return this.storesService.toggleStoreStatus(
      uuid,
      req.tenantDataSource,
    );
  }
}
import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
} from '@nestjs/swagger';


import { Store } from '../entities/stores/store.entity';
import { StoreLedger } from '../entities/stores/store-ledger.entity';
import { StoreItemVariant } from '../entities/stores/store-item-variant';



import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';
import { TenancyGuard } from '../../tenancy/tenancy.guard';
import { UpdateStoreDto } from '../dto/stores/ update-store.dto';
import { CreateStoreDto } from '../dto/stores/ create-store.dto';
import { StoresService } from '../service/store.service';
import type { SearchParams } from '../../common/utils/search-params.util';

@ApiTags('Stores')
@ApiBearerAuth('access-token')
@Controller('stores')
@UseGuards(JwtAuthGuard, TenancyGuard)
export class StoresController {

  constructor(
    private readonly storesService: StoresService,
  ) {}


  // =========================================================
  // CREATE STORE
  // =========================================================

  @Post()
  @ApiOperation({ summary: 'Create a new store' })
  create(
    @Body() createStoreDto: CreateStoreDto,
    @Req() req: any,
  ) {
    return this.storesService.create(
      createStoreDto,
      req.tenant.dataSource.getRepository(Store),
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
    @Req() req: any,
  ) {
    return this.storesService.findAll(
      searchParams,
      req.tenant.dataSource.getRepository(Store),
    );
  }


  // =========================================================
  // FIND ALL STORE ITEMS
  // =========================================================

  @Get('items')
  @ApiOperation({ summary: 'Get all items assigned to stores' })
  findAllItems(
    @Query() searchParams: SearchParams,
    @Req() req: any,
  ) {
    return this.storesService.findAllItems(
      searchParams,
      req.tenant.dataSource.getRepository(StoreItemVariant),
    );
  }


  // =========================================================
  // FIND ALL STORE LEDGERS
  // =========================================================

  @Get('ledgers')
  @ApiOperation({ summary: 'Get all store ledgers' })
  findAllLedgers(
    @Query() searchParams: SearchParams,
    @Req() req: any,
  ) {
    return this.storesService.findAllLedgers(
      searchParams,
      req.tenant.dataSource.getRepository(StoreLedger),
    );
  }


  // =========================================================
  // FIND ONE STORE BY UUID
  // =========================================================

  @Get(':uuid')
  @ApiOperation({ summary: 'Get one store using UUID' })
  @ApiParam({
    name: 'uuid',
    description: 'Store UUID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  findOne(
    @Param('uuid') uuid: string,
    @Req() req: any,
  ) {
    return this.storesService.findOne(
      uuid,
      req.tenant.dataSource.getRepository(Store),
    );
  }


  // =========================================================
  // UPDATE STORE BY UUID
  // =========================================================

  @Patch(':uuid')
  @ApiOperation({ summary: 'Update store using UUID' })
  @ApiParam({
    name: 'uuid',
    description: 'Store UUID',
  })
  update(
    @Param('uuid') uuid: string,
    @Body() updateStoreDto: UpdateStoreDto,
    @Req() req: any,
  ) {
    return this.storesService.update(
      uuid,
      updateStoreDto,
      req.tenant.dataSource.getRepository(Store),
      req.user?.id,
    );
  }


  // =========================================================
  // TOGGLE STORE STATUS
  // =========================================================

  @Patch(':uuid/toggle-status')
  @ApiOperation({
    summary: 'Activate or deactivate a store',
  })
  @ApiParam({
    name: 'uuid',
    description: 'Store UUID',
  })
  toggleStoreStatus(
    @Param('uuid') uuid: string,
    @Req() req: any,
  ) {
    return this.storesService.toggleStoreStatus(
      uuid,
      req.tenant.dataSource.getRepository(Store),
    );
  }
}
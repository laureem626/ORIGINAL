import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';

import type { Request } from 'express';
import type { DataSource } from 'typeorm';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { ItemsService } from '../service/item.service';

import { Item } from '../entities/item.entity';
import { ItemCategory } from '../entities/item-category.entity';

import { CreateItemDto } from '../dto/items/create-item.dto';
import { UpdateItemDto } from '../dto/items/update-item.dto';

import { PaginationDto } from '../../common/pagination/pagination.dto';

import { TenancyGuard } from '../../tenancy/tenancy.guard';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';

// Tenant request interface
interface TenantRequest extends Request {
  tenant: {
    dataSource: DataSource;
    organisationId: number;
    schemaName: string;
    isSuperAdmin: boolean;
  };
}

@ApiTags('Inventory Items')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, TenancyGuard)
@Controller('inventory/items')
export class ItemsController {
  constructor(
    private readonly itemsService: ItemsService,
  ) {}

  // CREATE ITEM
  @Post()
  @ApiOperation({ summary: 'Create a new inventory item' })
  @ApiResponse({
    status: 201,
    description: 'Item created successfully',
  })
  create(
    @Body() createItemDto: CreateItemDto,
    @Req() req: TenantRequest,
  ) {
    const itemRepository =
      req.tenant.dataSource.getRepository(Item);

    const categoryRepository =
      req.tenant.dataSource.getRepository(ItemCategory);

    return this.itemsService.create(
      createItemDto,
      itemRepository,
      categoryRepository,
    );
  }

  // GET ALL ITEMS
  @Get()
  @ApiOperation({ summary: 'Get all inventory items with pagination' })
  findAll(
    @Query() paginationDto: PaginationDto,
    @Req() req: TenantRequest,
  ) {
    const itemRepository =
      req.tenant.dataSource.getRepository(Item);

    return this.itemsService.findAll(
      paginationDto,
      itemRepository,
    );
  }

  // GET ITEM BY UUID
  @Get(':uuid')
  @ApiOperation({ summary: 'Get an inventory item by UUID' })
  findOne(
    @Param('uuid') uuid: string,
    @Req() req: TenantRequest,
  ) {
    const itemRepository =
      req.tenant.dataSource.getRepository(Item);

    return this.itemsService.findOne(
      uuid,
      itemRepository,
    );
  }

  // UPDATE ITEM BY UUID
  @Patch(':uuid')
  @ApiOperation({ summary: 'Update an inventory item by UUID' })
  update(
    @Param('uuid') uuid: string,
    @Body() updateItemDto: UpdateItemDto,
    @Req() req: TenantRequest,
  ) {
    const itemRepository =
      req.tenant.dataSource.getRepository(Item);

    const categoryRepository =
      req.tenant.dataSource.getRepository(ItemCategory);

    return this.itemsService.update(
      uuid,
      updateItemDto,
      itemRepository,
      categoryRepository,
    );
  }
}
import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Req,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';

import type { Request } from 'express';
import type { DataSource } from 'typeorm';

import { ItemVariant } from '../entities/item-variant.entity';
import { Item } from '../entities/item.entity';

import { CreateItemVariantDto } from '../dto/item-variant/create-item-variant.dto';
import { UpdateItemVariantDto } from '../dto/item-variant/update-item.variant.dto';

import { ItemVariantService } from '../service/item-variant.service';

import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';
import { TenancyGuard } from '../../tenancy/tenancy.guard';

// TENANT REQUEST INTERFACE
interface TenantRequest extends Request {
  tenant: {
    dataSource: DataSource;
    organisationId: number;
    schemaName: string;
    isSuperAdmin: boolean;
  };
}

@ApiBearerAuth('access-token')
@ApiTags('Item Variants')
@UseGuards(JwtAuthGuard, TenancyGuard)
@Controller('item-variants')
export class ItemVariantController {

  constructor(
    private readonly itemVariantService: ItemVariantService,
  ) {}


  // =========================================================
  // CREATE ITEM VARIANT
  // =========================================================

  @Post()
  @ApiOperation({ summary: 'Create item variant' })
  @ApiResponse({
    status: 201,
    description: 'Item variant created successfully',
  })
  create(
    @Body() createItemVariantDto: CreateItemVariantDto,
    @Req() req: TenantRequest,
  ) {

    const itemVariantRepository =
      req.tenant.dataSource.getRepository(ItemVariant);

    const itemRepository =
      req.tenant.dataSource.getRepository(Item);

    return this.itemVariantService.create(
      createItemVariantDto,
      itemVariantRepository,
      itemRepository,
    );
  }


  // =========================================================
  // GET ALL ITEM VARIANTS
  // =========================================================

  @Get()
  @ApiOperation({ summary: 'Get all item variants' })
  findAll(
    @Req() req: TenantRequest,
  ) {

    const itemVariantRepository =
      req.tenant.dataSource.getRepository(ItemVariant);

    return this.itemVariantService.findAll(
      itemVariantRepository,
    );
  }


  // =========================================================
  // GET VARIANTS BY ITEM ID
  // =========================================================

  @Get('item/:itemId')
  @ApiOperation({ summary: 'Get item variants by item ID' })
  findByItem(
    @Param('itemId', ParseIntPipe) itemId: number,
    @Req() req: TenantRequest,
  ) {

    const itemRepository =
      req.tenant.dataSource.getRepository(Item);

    const itemVariantRepository =
      req.tenant.dataSource.getRepository(ItemVariant);

    return this.itemVariantService.findByItem(
      itemId,
      itemRepository,
      itemVariantRepository,
    );
  }


  // =========================================================
  // GET ONE ITEM VARIANT
  // =========================================================

  @Get(':id')
  @ApiOperation({ summary: 'Get one item variant' })
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: TenantRequest,
  ) {

    const itemVariantRepository =
      req.tenant.dataSource.getRepository(ItemVariant);

    return this.itemVariantService.findOne(
      id,
      itemVariantRepository,
    );
  }


  // =========================================================
  // UPDATE ITEM VARIANT
  // =========================================================

  @Patch(':id')
  @ApiOperation({ summary: 'Update item variant' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateItemVariantDto: UpdateItemVariantDto,
    @Req() req: TenantRequest,
  ) {

    const itemVariantRepository =
      req.tenant.dataSource.getRepository(ItemVariant);

    const itemRepository =
      req.tenant.dataSource.getRepository(Item);

    return this.itemVariantService.update(
      id,
      updateItemVariantDto,
      itemVariantRepository,
      itemRepository,
    );
  }

}
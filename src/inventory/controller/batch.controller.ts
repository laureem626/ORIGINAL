import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseUUIDPipe,
  ParseIntPipe,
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


import { CreateBatchDto } from '../dto/batch/create-batch.dto';
import { UpdateBatchDto } from '../dto/batch/update-batch.dto';

import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';
import { TenancyGuard } from '../../tenancy/tenancy.guard';
import { BatchService } from '../service/batch.service';

// Extend Express Request to include tenant DataSource
interface TenantRequest extends Request {
  tenantDataSource: DataSource;
}

@ApiBearerAuth('access-token')
@ApiTags('Batches')
@UseGuards(JwtAuthGuard, TenancyGuard)
@Controller('batches')
export class BatchController {
  constructor(
    private readonly batchService: BatchService,
  ) {}

  // CREATE BATCH
  @Post()
  @ApiOperation({ summary: 'Create a new batch' })
  @ApiResponse({
    status: 201,
    description: 'Batch created successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Item variant not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid batch dates',
  })
  create(
    @Body() createBatchDto: CreateBatchDto,
    @Req() req: TenantRequest,
  ) {
    return this.batchService.create(
      createBatchDto,
      req.tenantDataSource,
    );
  }


  // GET ALL BATCHES
  @Get()
  @ApiOperation({ summary: 'Get all batches' })
  @ApiResponse({
    status: 200,
    description: 'Batches retrieved successfully',
  })
  findAll(@Req() req: TenantRequest) {
    return this.batchService.findAll(
      req.tenantDataSource,
    );
  }


  // GET BATCHES BY ITEM VARIANT
  @Get('item-variant/:itemVariantId')
  @ApiOperation({
    summary: 'Get batches belonging to a particular item variant',
  })
  @ApiResponse({
    status: 200,
    description: 'Batches retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Item variant not found',
  })
  findByItemVariant(
    @Param('itemVariantId', ParseIntPipe) itemVariantId: number,
    @Req() req: TenantRequest,
  ) {
    return this.batchService.findByItemVariant(
      itemVariantId,
      req.tenantDataSource,
    );
  }


  // GET BATCH BY UUID
  @Get(':uuid')
  @ApiOperation({ summary: 'Get batch by UUID' })
  @ApiResponse({
    status: 200,
    description: 'Batch retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Batch not found',
  })
  findOne(
    @Param('uuid', ParseUUIDPipe) uuid: string,
    @Req() req: TenantRequest,
  ) {
    return this.batchService.findOne(
      uuid,
      req.tenantDataSource,
    );
  }


  // UPDATE BATCH
  @Patch(':uuid')
  @ApiOperation({ summary: 'Update batch by UUID' })
  @ApiResponse({
    status: 200,
    description: 'Batch updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Batch not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid batch dates',
  })
  update(
    @Param('uuid', ParseUUIDPipe) uuid: string,
    @Body() updateBatchDto: UpdateBatchDto,
    @Req() req: TenantRequest,
  ) {
    return this.batchService.update(
      uuid,
      updateBatchDto,
      req.tenantDataSource,
    );
  }
}
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Patch,
  Delete,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';



import { Batch } from '../entities/batch.entity';
import { TenancyGuard } from '../../tenancy/tenancy.guard';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';
import { BatchService } from '../service/batch.service';
import { CreateBatchDto } from '../dto/batch/create-batch.dto';
import { UpdateBatchDto } from '../dto/batch/update-batch.dto';

@ApiTags('Batches')
@ApiBearerAuth('access-token')
@Controller('batches')
@UseGuards(JwtAuthGuard, TenancyGuard)
export class BatchController {
  constructor(
    private readonly batchesService: BatchService,
  ) {}

  // CREATE BATCH
  @Post()
  @ApiOperation({ summary: 'Create a batch' })
  async create(
    @Body() dto: CreateBatchDto,
    @Req() request: any,
  ) {
    const batchRepository =
      request.tenant.dataSource.getRepository(Batch);

    return this.batchesService.create(
      batchRepository,
      dto,
    );
  }

  // GET ALL BATCHES
  @Get()
  @ApiOperation({ summary: 'Get all batches' })
  async findAll(@Req() request: any) {
    const batchRepository =
      request.tenant.dataSource.getRepository(Batch);

    return this.batchesService.findAll(
      batchRepository,
    );
  }

  // GET ONE BATCH USING UUID
  @Get(':uuid')
  @ApiOperation({ summary: 'Get batch by UUID' })
  @ApiParam({
    name: 'uuid',
    description: 'Batch UUID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  async findOne(
    @Param('uuid') uuid: string,
    @Req() request: any,
  ) {
    const batchRepository =
      request.tenant.dataSource.getRepository(Batch);

    return this.batchesService.findOne(
      batchRepository,
      uuid,
    );
  }

  // UPDATE BATCH USING UUID
  @Patch(':uuid')
  @ApiOperation({ summary: 'Update batch by UUID' })
  @ApiParam({
    name: 'uuid',
    description: 'Batch UUID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  async update(
    @Param('uuid') uuid: string,
    @Body() dto: UpdateBatchDto,
    @Req() request: any,
  ) {
    const batchRepository =
      request.tenant.dataSource.getRepository(Batch);

    return this.batchesService.update(
      batchRepository,
      uuid,
      dto,
    );
  }

  }
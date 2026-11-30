import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiExcludeController,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { Request } from 'express';
import { DataSource } from 'typeorm';


import { CreateGrnDto } from '../dto/create-grn.dto';
import { GrnStatus } from '../entities/grn/grn.entity';
import { GrnService } from '../service/grn.service';
import { TenancyGuard } from '../../tenancy/tenancy.guard';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';



interface TenantRequest extends Request {
  tenantDataSource: DataSource;
  user: {
    id: number;
  };
}


@ApiBearerAuth('access-token')
@ApiTags('GRN')
@UseGuards(JwtAuthGuard, TenancyGuard)
@Controller('grns')
export class GrnController {

  constructor(
    private readonly grnService: GrnService,
  ) {}


  // =========================================================
  // CREATE GRN
  // =========================================================

  @Post()
  @ApiOperation({ summary: 'Create a goods received note' })
  @ApiResponse({
    status: 201,
    description: 'GRN created successfully',
  })
  create(
    @Body() createGrnDto: CreateGrnDto,
    @Req() req: TenantRequest,
  ) {
    return this.grnService.create(
      createGrnDto,
      req.tenantDataSource,
      req.user.id,
    );
  }


  // =========================================================
  // FIND ALL GRNs
  // =========================================================

  @Get()
  @ApiOperation({ summary: 'Get all GRNs' })
  @ApiResponse({
    status: 200,
    description: 'GRNs retrieved successfully',
  })
  findAll(
    @Req() req: TenantRequest,
  ) {
    return this.grnService.findAll(
      req.tenantDataSource,
    );
  }


  // =========================================================
  // FIND ONE GRN
  // =========================================================

  @Get(':uuid')
  @ApiOperation({ summary: 'Get one GRN by UUID' })
  @ApiResponse({
    status: 200,
    description: 'GRN retrieved successfully',
  })
  findOne(
    @Param('uuid') uuid: string,
    @Req() req: TenantRequest,
  ) {
    return this.grnService.findOne(
      uuid,
      req.tenantDataSource,
    );
  }


  // =========================================================
  // UPDATE GRN STATUS
  // =========================================================

  @Patch(':uuid/status')
  @ApiOperation({ summary: 'Update GRN status' })
  @ApiResponse({
    status: 200,
    description: 'GRN status updated successfully',
  })
  updateStatus(
    @Param('uuid') uuid: string,
    @Body('status') status: GrnStatus,
    @Req() req: TenantRequest,
  ) {
    return this.grnService.updateStatus(
      uuid,
      status,
      req.tenantDataSource,
      req.user.id,
    );
  }
}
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


import { CreateEquipmentDto } from '../dto/create-equipment.dto';
import { UpdateEquipmentDto } from '../dto/update-equipment.dto';

import { Equipment } from '../entities/equipment.entity';
import { TenancyGuard } from '../../tenancy/tenancy.guard';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';
import { EquipmentService } from '../services/equipment.service';


@ApiTags('Equipment')
@ApiBearerAuth('access-token')
@Controller('equipment')
@UseGuards(JwtAuthGuard, TenancyGuard)
export class EquipmentController {
  constructor(
    private readonly equipmentService: EquipmentService,
  ) {}

  // CREATE EQUIPMENT
  @Post()
  @ApiOperation({ summary: 'Create new equipment' })
  async create(
    @Body() dto: CreateEquipmentDto,
    @Req() request: any,
  ) {
    const equipmentRepository =
      request.tenant.dataSource.getRepository(Equipment);

    return this.equipmentService.create(
      equipmentRepository,
      dto,
    );
  }

  // GET ALL EQUIPMENT
  @Get()
  @ApiOperation({ summary: 'Get all equipment' })
  async findAll(@Req() request: any) {
    const equipmentRepository =
      request.tenant.dataSource.getRepository(Equipment);

    return this.equipmentService.findAll(
      equipmentRepository,
    );
  }

  // GET ONE EQUIPMENT USING UUID
  @Get(':uuid')
  @ApiOperation({ summary: 'Get equipment by UUID' })
  @ApiParam({
    name: 'uuid',
    description: 'Equipment UUID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  async findOne(
    @Param('uuid') uuid: string,
    @Req() request: any,
  ) {
    const equipmentRepository =
      request.tenant.dataSource.getRepository(Equipment);

    return this.equipmentService.findOne(
      equipmentRepository,
      uuid,
    );
  }

  // UPDATE EQUIPMENT USING UUID
  @Patch(':uuid')
  @ApiOperation({ summary: 'Update equipment by UUID' })
  @ApiParam({
    name: 'uuid',
    description: 'Equipment UUID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  async update(
    @Param('uuid') uuid: string,
    @Body() dto: UpdateEquipmentDto,
    @Req() request: any,
  ) {
    const equipmentRepository =
      request.tenant.dataSource.getRepository(Equipment);

    return this.equipmentService.update(
      equipmentRepository,
      uuid,
      dto,
    );
  }


}
import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';



import {
  ApiTags,
  ApiBearerAuth,
  ApiExcludeController,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';
import { TenancyGuard } from '../../tenancy/tenancy.guard';
import { EquipmentService } from '../service/equipment.service';
import { CreateEquipmentDto } from '../dto/create-equipment.dto';
import { TenantContext } from '../../tenancy/tenant.context';

@ApiExcludeController()

@ApiTags('Equipment')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenancyGuard)
@Controller('equipment')
export class EquipmentController {
  constructor(
    private readonly equipmentService: EquipmentService,
  ) {}

  @Post()
  create(
    @Body() dto: CreateEquipmentDto,
    @Req() request: any,
  ) {
    return this.equipmentService.create(
      request.tenant as TenantContext,
      dto,
    );
  }

  @Get()
  findAll(@Req() request: any) {
    return this.equipmentService.findAll(
      request.tenant as TenantContext,
    );
  }
}
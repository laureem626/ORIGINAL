import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { Grn, GrnStatus } from '../entities/grn/grn.entity';
import { CreateGrnDto } from '../dto/create-grn.dto';

import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';
import { TenancyGuard } from '../../tenancy/tenancy.guard';
import { GrnService } from '../service/grn.service';

@ApiTags('GRN')
@ApiBearerAuth('access-token')
@Controller('grn')
@UseGuards(JwtAuthGuard, TenancyGuard)
export class GrnController {

  constructor(
    private readonly grnService: GrnService,
  ) {}


  // CREATE GRN
  @Post()
  @ApiOperation({ summary: 'Create GRN' })
  create(
    @Body() dto: CreateGrnDto,
    @Req() req: any,
  ) {
    const grnRepository =
      req.tenant.dataSource.getRepository(Grn);

    return this.grnService.create(
      dto,
      grnRepository,
      req.user.id,
    );
  }


  // FIND ALL GRNs
  @Get()
  @ApiOperation({ summary: 'Get all GRNs' })
  findAll(@Req() req: any) {

    const grnRepository =
      req.tenant.dataSource.getRepository(Grn);

     return this.grnService.findAll(
      grnRepository,
    );
  }


  // FIND ONE GRN
  @Get(':uuid')
  @ApiOperation({ summary: 'Get GRN by UUID' })
  findOne(
    @Param('uuid') uuid: string,
    @Req() req: any,
  ) {

    const grnRepository =
      req.tenant.dataSource.getRepository(Grn);

    return this.grnService.findOne(
      uuid,
      grnRepository,
    );
  }


  // UPDATE GRN STATUS
  @Patch(':uuid/status')
  @ApiOperation({ summary: 'Update GRN status' })
  updateStatus(
    @Param('uuid') uuid: string,
    @Body('status') status: GrnStatus,
    @Req() req: any,
  ) {

    const grnRepository =
      req.tenant.dataSource.getRepository(Grn);

    return this.grnService.updateStatus(
      uuid,
      status,
      grnRepository,
      req.user.id,
    );
  }
}
import {
  Controller,
  Post,
  Body,
  Req,
  Get,
  Param,
  UseGuards,
} from '@nestjs/common';



import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { OrganisationService } from '../service/organisation.service';
import { RegisterOrganisationDto } from '../dto/register-organisation.dto';
import { TenancyGuard } from '../../tenancy/tenancy.guard';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guards';

@ApiTags('Organisations')
@Controller('organisations')
export class OrganisationController {
  constructor(
    private readonly organisationService: OrganisationService,
  ) {}

  @Post('register')
  @ApiOperation({
    summary: 'Register an organisation and its admin',
  })
  register(@Body() dto: RegisterOrganisationDto) {
    return this.organisationService.register(dto);
  }
@Get()
@UseGuards(JwtAuthGuard, TenancyGuard)
@ApiBearerAuth('access-token')
@ApiOperation({ summary: 'Get organisations' })
async findAll(@Req() request: any) {
  return this.organisationService.findAll(
    request.tenant.organisations,
  );
}

@Get(':uuid')
@ApiOperation({ summary: 'Get organisation by UUID' })
@ApiParam({
  name: 'uuid',
  description: 'Organisation UUID',
  example: '550e8400-e29b-41d4-a716-446655440000',
})
async findByUuid(@Param('uuid') uuid: string) {
  return this.organisationService.findByUuid(uuid);
}
}
import {
  Controller,
  Post,
  UseGuards,
  Req,
  ForbiddenException,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guards';
import { TenantDatabaseService } from './tenant-database.service';


@ApiTags('Tenant schema management')
@ApiBearerAuth('access-token')
@Controller('patch-tenant')
@UseGuards(JwtAuthGuard)
export class TenantDatabaseController {
  constructor(
    private readonly tenantDatabaseService: TenantDatabaseService,
  ) {}

  @Post('synchronize-all')
  @ApiOperation({
    summary: 'Synchronize all organisation tenant schemas',
    description:
      'Updates all tenant schemas using the current TypeORM entity definitions. SuperAdmin only.',
  })
  async synchronizeAll(@Req() request: any) {
    // Only SuperAdmin can synchronize all organisations.
    if (request.user?.isSuperAdmin !== true) {
      throw new ForbiddenException(
        'Only SuperAdmin can synchronize tenant schemas',
      );
    }

    return this.tenantDatabaseService.synchronizeAllTenantSchemas();
  }
}
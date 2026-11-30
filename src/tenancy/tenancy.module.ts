import { Module } from '@nestjs/common';

import { TenantDatabaseService } from './tenant-database.service';
import { TenancyGuard } from './tenancy.guard';
import { TenantDatabaseController } from './tenant-database.controller';

@Module({
  providers: [
    TenantDatabaseService,
    TenantDatabaseController,
    TenancyGuard,
  ],
  exports: [
    TenantDatabaseService,
    TenantDatabaseController,
    TenancyGuard,
  ],
})
export class TenancyModule {}
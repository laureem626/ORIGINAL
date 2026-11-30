import { Module } from '@nestjs/common';

import { TenantDatabaseService } from './tenant-database.service';
import { TenancyGuard } from './tenancy.guard';

@Module({
  providers: [
    TenantDatabaseService,
    TenancyGuard,
  ],
  exports: [
    TenantDatabaseService,
    TenancyGuard,
  ],
})
export class TenancyModule {}
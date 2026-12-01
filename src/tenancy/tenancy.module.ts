import { Module } from '@nestjs/common';

import { TenantDatabaseService } from './tenant-database.service';
import { TenancyGuard } from './tenancy.guard';
import { TenantDatabaseController } from './tenant-database.controller';

@Module({
  controllers: [TenantDatabaseController],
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
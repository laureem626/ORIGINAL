import { Module } from '@nestjs/common';



import { TenancyModule } from '../tenancy/tenancy.module';
import { OrganisationController } from './controller/organisation.controller';
import { OrganisationService } from './service/organisation.service';

@Module({
  imports: [TenancyModule],
  controllers: [OrganisationController],
  providers: [OrganisationService],
})
export class OrganisationModule {}
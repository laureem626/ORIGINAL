
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { EquipmentService } from './services/equipment.service';
import { EquipmentController } from './controller/equipment.controller';
import { Organisation } from '../organisation/entities/organisation.entity';
import { TenancyGuard } from '../tenancy/tenancy.guard';
import { TenancyModule } from '../tenancy/tenancy.module';



@Module({
  imports: [
    TypeOrmModule.forFeature([
      Organisation,
    ]),
    TenancyModule,
  ],
  controllers: [EquipmentController],
  providers: [
    EquipmentService,
    TenancyGuard,
  ],
  exports: [EquipmentService],
})
export class EquipmentModule {}

import { Module } from '@nestjs/common';



import { TenancyModule } from '../tenancy/tenancy.module';
import { EquipmentController } from './controller/equipment.controller';
import { EquipmentService } from './service/equipment.service';

@Module({
  imports: [TenancyModule],
  controllers: [EquipmentController],
  providers: [EquipmentService],
})
export class EquipmentModule {}
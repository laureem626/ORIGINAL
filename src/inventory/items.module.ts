import { Module } from '@nestjs/common';
import { TenancyModule } from '../tenancy/tenancy.module';
import { ItemsController } from './controller/items.controller';
import { ItemsService } from './service/items.service';



@Module({
  imports: [TenancyModule],
  controllers: [ItemsController],
  providers: [ItemsService],
})
export class ItemsModule {}
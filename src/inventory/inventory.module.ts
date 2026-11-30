import { Module } from '@nestjs/common';
import { ItemsModule } from './items.module';
import { CategoriesModule } from './categories.module';



@Module({
  imports: [
    CategoriesModule,
    ItemsModule,
  ],
})
export class InventoryModule {}
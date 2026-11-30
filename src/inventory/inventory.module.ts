import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities
import { Item } from './entities/item.entity';
import { ItemCategory } from './entities/item-category.entity';

// Controllers
import { ItemCategoryController } from './controller/item-category.controller';
import { ItemsController } from './controller/item.controller';
import { ItemVariantController } from './controller/item-variant.controller';
import { BatchController } from './controller/batch.controller';
import { StoresController } from './controller/store.controller';

// Services
import { ItemCategoryService } from './service/item-category.service';
import { ItemsService } from './service/item.service';
import { ItemVariantService } from './service/item-variant.service';
import { BatchService } from './service/batch.service';
import {  StoresService } from './service/store.service';
import { GrnController } from './controller/grn.controller';
import { GrnService } from './service/grn.service';
import { TenancyModule } from '../tenancy/tenancy.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ItemCategory, Item]),
    TenancyModule,
  ],

  controllers: [
    ItemCategoryController,
    ItemsController,
    ItemVariantController,
    BatchController,
    StoresController,
    GrnController,
  ],

  providers: [
    ItemCategoryService,
    ItemsService,
    ItemVariantService,
    BatchService,
    StoresService,
    GrnService,
  ],

  exports: [
    ItemCategoryService,
    ItemsService,
    ItemVariantService,
    BatchService,
    StoresService,
  ],
})
export class InventoryModule {}
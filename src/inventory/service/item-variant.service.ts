import {
  Injectable,
  NotFoundException,
  ConflictException,
  HttpException,
  InternalServerErrorException,
} from '@nestjs/common';

import { DataSource, EntityManager, Repository } from 'typeorm';

import { ItemVariant } from '../entities/item-variant.entity';
import { Item } from '../entities/item.entity';

import { CreateItemVariantDto } from '../dto/item-variant/create-item-variant.dto';
import { UpdateItemVariantDto } from '../dto/item-variant/update-item.variant.dto';

@Injectable()
export class ItemVariantService {

  // =========================================================
  // GET TENANT REPOSITORIES
  // =========================================================

  private getItemVariantRepository(
    tenantDataSource: DataSource,
  ): Repository<ItemVariant> {

    if (!tenantDataSource || !tenantDataSource.isInitialized) {
      throw new InternalServerErrorException(
        'Tenant database connection is not initialized',
      );
    }

    return tenantDataSource.getRepository(ItemVariant);
  }

  private getItemRepository(
    tenantDataSource: DataSource,
  ): Repository<Item> {

    if (!tenantDataSource || !tenantDataSource.isInitialized) {
      throw new InternalServerErrorException(
        'Tenant database connection is not initialized',
      );
    }

    return tenantDataSource.getRepository(Item);
  }


  // =========================================================
  // GENERATE ITEM VARIANT NUMBER
  // =========================================================

  private async generateVariantNumber(
    manager: EntityManager,
  ): Promise<string> {

    const numberResult = await manager.query(`
      SELECT COALESCE(
        MAX(CAST(SUBSTRING("number" FROM 4) AS INTEGER)),
        0
      ) AS max_number
      FROM inventories_item_variants
    `);

    const nextNumber = Number(numberResult[0].max_number) + 1;

    return `IV-${String(nextNumber).padStart(3, '0')}`;
  }


  // =========================================================
  // CREATE ITEM VARIANT
  // =========================================================

  async create(
    createItemVariantDto: CreateItemVariantDto,
    tenantDataSource: DataSource,
  ) {
    try {

      console.log('Creating item variant:', createItemVariantDto);

      const itemRepository =
        this.getItemRepository(tenantDataSource);

      const itemVariantRepository =
        this.getItemVariantRepository(tenantDataSource);

      const result = await tenantDataSource.transaction(
        async (manager) => {

          // Lock variant number generation
          await manager.query(
            'SELECT pg_advisory_xact_lock($1)',
            [123456789],
          );

          // Check whether item exists in this tenant
          const item = await manager.findOne(Item, {
            where: {
              id: createItemVariantDto.itemId,
            },
          });

          if (!item) {
            throw new NotFoundException(
              `Item with ID ${createItemVariantDto.itemId} not found`,
            );
          }

          // Check duplicate variant name under the same item
          const existingVariant = await manager.findOne(
            ItemVariant,
            {
              where: {
                name: createItemVariantDto.name,
                itemId: createItemVariantDto.itemId,
              },
            },
          );

          if (existingVariant) {
            throw new ConflictException(
              'This variant already exists for the selected item',
            );
          }

          // Generate variant number
          const variantNumber =
            await this.generateVariantNumber(manager);

          // Create item variant
          const variant = manager.create(ItemVariant, {
            ...createItemVariantDto,
            number: variantNumber,
          });

          // Save variant inside tenant schema
          const savedVariant = await manager.save(
            ItemVariant,
            variant,
          );

          return savedVariant;
        },
      );

      console.log('Item variant created successfully:', result);

      return {
        statusCode: 201,
        message: 'Item variant created successfully',
        data: result,
      };

    } catch (error) {

      console.error('========== CREATE ITEM VARIANT ERROR ==========');
      console.error('Error:', error);

      // Preserve HTTP exceptions
      if (error instanceof HttpException) {
        throw error;
      }

      if (error instanceof Error) {
        console.error('Message:', error.message);
        console.error('Stack:', error.stack);
      }

      throw new InternalServerErrorException(
        'Something went wrong while creating the item variant',
      );
    }
  }


  // =========================================================
  // GET ALL ITEM VARIANTS
  // =========================================================

  async findAll(
    tenantDataSource: DataSource,
  ) {

    const itemVariantRepository =
      this.getItemVariantRepository(tenantDataSource);

    const variants = await itemVariantRepository.find({
      relations: {
        item: true,
      },
      order: {
        id: 'DESC',
      },
    });

    return {
      statusCode: 200,
      message: 'Item variants retrieved successfully',
      data: variants,
    };
  }


  // =========================================================
  // GET VARIANTS BY ITEM ID
  // =========================================================

  async findByItem(
    itemId: number,
    tenantDataSource: DataSource,
  ) {

    const itemRepository =
      this.getItemRepository(tenantDataSource);

    const itemVariantRepository =
      this.getItemVariantRepository(tenantDataSource);

    // Check item inside the tenant schema
    const item = await itemRepository.findOne({
      where: {
        id: itemId,
      },
    });

    if (!item) {
      throw new NotFoundException(
        `Item with ID ${itemId} not found`,
      );
    }

    // Retrieve variants belonging to this item
    const variants = await itemVariantRepository.find({
      where: {
        itemId,
      },
      relations: {
        item: true,
      },
      order: {
        id: 'ASC',
      },
    });

    return {
      statusCode: 200,
      message: 'Item variants retrieved successfully',
      data: variants,
    };
  }


  // =========================================================
  // GET ONE ITEM VARIANT
  // =========================================================

  async findOne(
    id: number,
    tenantDataSource: DataSource,
  ) {

    const itemVariantRepository =
      this.getItemVariantRepository(tenantDataSource);

    const variant = await itemVariantRepository.findOne({
      where: {
        id,
      },
      relations: {
        item: true,
      },
    });

    if (!variant) {
      throw new NotFoundException(
        `Item variant with ID ${id} not found`,
      );
    }

    return {
      statusCode: 200,
      message: 'Item variant retrieved successfully',
      data: variant,
    };
  }


  // =========================================================
  // UPDATE ITEM VARIANT
  // =========================================================

  async update(
    id: number,
    updateItemVariantDto: UpdateItemVariantDto,
    tenantDataSource: DataSource,
  ) {

    const itemVariantRepository =
      this.getItemVariantRepository(tenantDataSource);

    const itemRepository =
      this.getItemRepository(tenantDataSource);

    // Find variant inside tenant schema
    const variant = await itemVariantRepository.findOne({
      where: {
        id,
      },
    });

    if (!variant) {
      throw new NotFoundException(
        `Item variant with ID ${id} not found`,
      );
    }

    const newName =
      updateItemVariantDto.name ?? variant.name;

    const newItemId =
      updateItemVariantDto.itemId ?? variant.itemId;


    // =========================================================
    // VALIDATE ITEM IF ITEM ID CHANGES
    // =========================================================

    if (updateItemVariantDto.itemId !== undefined) {

      const item = await itemRepository.findOne({
        where: {
          id: updateItemVariantDto.itemId,
        },
      });

      if (!item) {
        throw new NotFoundException(
          `Item with ID ${newItemId} not found`,
        );
      }
    }


    // =========================================================
    // CHECK DUPLICATE VARIANT NAME
    // =========================================================

    const existingVariant =
      await itemVariantRepository.findOne({
        where: {
          name: newName,
          itemId: newItemId,
        },
      });

    if (
      existingVariant &&
      existingVariant.id !== id
    ) {
      throw new ConflictException(
        'This variant already exists for the selected item',
      );
    }


    // =========================================================
    // UPDATE VARIANT
    // =========================================================

    Object.assign(variant, updateItemVariantDto);

    const updatedVariant =
      await itemVariantRepository.save(variant);

    return {
      statusCode: 200,
      message: 'Item variant updated successfully',
      data: updatedVariant,
    };
  }

}
import {
  Injectable,
  NotFoundException,
  ConflictException,
  HttpException,
  InternalServerErrorException,
} from '@nestjs/common';

import {
  EntityManager,
  Repository,
} from 'typeorm';

import { ItemVariant } from '../entities/item-variant.entity';
import { Item } from '../entities/item.entity';

import { CreateItemVariantDto } from '../dto/item-variant/create-item-variant.dto';
import { UpdateItemVariantDto } from '../dto/item-variant/update-item.variant.dto';

@Injectable()
export class ItemVariantService {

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
    itemVariantRepository: Repository<ItemVariant>,
    itemRepository: Repository<Item>,
  ) {

    try {

      console.log('Creating item variant:', createItemVariantDto);

      const result = await itemVariantRepository.manager.transaction(
        async (manager) => {

          const itemRepo = manager.getRepository(Item);
          const variantRepo = manager.getRepository(ItemVariant);

          // Lock variant number generation
          await manager.query(
            'SELECT pg_advisory_xact_lock($1)',
            [123456789],
          );

          // Check whether item exists
          const item = await itemRepo.findOne({
            where: {
              id: createItemVariantDto.itemId,
            },
          });

          if (!item) {
            throw new NotFoundException(
              `Item with ID ${createItemVariantDto.itemId} not found`,
            );
          }

          // Check duplicate variant name
          const existingVariant = await variantRepo.findOne({
            where: {
              name: createItemVariantDto.name,
              itemId: createItemVariantDto.itemId,
            },
          });

          if (existingVariant) {
            throw new ConflictException(
              'This variant already exists for the selected item',
            );
          }

          // Generate variant number
          const variantNumber =
            await this.generateVariantNumber(manager);

          // Create item variant
          const variant = variantRepo.create({
            ...createItemVariantDto,
            number: variantNumber,
          });

          // Save variant
          return await variantRepo.save(variant);
        },
      );

      return {
        statusCode: 201,
        message: 'Item variant created successfully',
        data: result,
      };

    } catch (error) {

      console.error('========== CREATE ITEM VARIANT ERROR ==========');
      console.error(error);

      if (error instanceof HttpException) {
        throw error;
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
    itemVariantRepository: Repository<ItemVariant>,
  ) {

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
    itemRepository: Repository<Item>,
    itemVariantRepository: Repository<ItemVariant>,
  ) {

    // Check item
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

    // Retrieve variants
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
    itemVariantRepository: Repository<ItemVariant>,
  ) {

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
    itemVariantRepository: Repository<ItemVariant>,
    itemRepository: Repository<Item>,
  ) {

    // Find variant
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


    // Validate item if item ID changes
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


    // Check duplicate variant name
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


    // Update variant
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
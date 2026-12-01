import {
  Injectable,
  NotFoundException,
  ConflictException,
  HttpException,
  InternalServerErrorException,
} from '@nestjs/common';

import { Repository } from 'typeorm';

import { Item } from '../entities/item.entity';
import { ItemCategory } from '../entities/item-category.entity';

import { CreateItemDto } from '../dto/items/create-item.dto';
import { UpdateItemDto } from '../dto/items/update-item.dto';

import { PaginationDto } from '../../common/pagination/pagination.dto';
import { paginate } from '../../common/utils/pagination.utils';

@Injectable()
export class ItemsService {

  // CREATE ITEM
  async create(
    createItemDto: CreateItemDto,
    itemRepository: Repository<Item>,
    categoryRepository: Repository<ItemCategory>,
  ) {
    try {
      return await itemRepository.manager.transaction(async (manager) => {

        const itemRepo = manager.getRepository(Item);
        const categoryRepo = manager.getRepository(ItemCategory);

        // 1. Check category
        const category = await categoryRepo.findOne({
          where: {
            id: createItemDto.categoryId,
            isActive: true,
          },
        });

        if (!category) {
          throw new NotFoundException(
            'Selected category does not exist or is inactive',
          );
        }

        // 2. Check duplicate item
        const existingItem = await itemRepo.findOne({
          where: {
            name: createItemDto.name,
            categoryId: createItemDto.categoryId,
          },
        });

        if (existingItem) {
          throw new ConflictException(
            'Item with this name already exists in this category',
          );
        }

        // 3. Generate item number
        const result = await manager.query(
          `SELECT nextval('item_number_seq') AS number`,
        );

        const number = `ITEM-${String(result[0].number).padStart(3, '0')}`;

        // 4. Create item
        const item = itemRepo.create({
          ...createItemDto,
          number,
          category,
        });

        // 5. Save item
        const savedItem = await itemRepo.save(item);

        return {
          statusCode: 201,
          message: 'Item created successfully',
          data: savedItem,
        };
      });

    } catch (error) {
      console.error('CREATE ITEM ERROR:', error);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Something went wrong while creating the item',
      );
    }
  }

  // GET ALL ITEMS WITH PAGINATION
  async findAll(
    paginationDto: PaginationDto,
    itemRepository: Repository<Item>,
  ) {
    const {
      page = 1,
      limit = 10,
      search,
    } = paginationDto;

    const queryBuilder = itemRepository
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.category', 'category')
      .orderBy('item.createdAt', 'DESC');

    if (search) {
      queryBuilder.andWhere(
        'item.name ILIKE :search',
        {
          search: `%${search}%`,
        },
      );
    }

    const result = await paginate(
      queryBuilder,
      page,
      limit,
    );

    return {
      statusCode: 200,
      message: 'Items retrieved successfully',
      ...result,
    };
  }

  // GET ITEM BY UUID
  async findOne(
    uuid: string,
    itemRepository: Repository<Item>,
  ) {
    const item = await itemRepository.findOne({
      where: { uuid },
      relations: {
        category: true,
      },
    });

    if (!item) {
      throw new NotFoundException(
        `Item with UUID ${uuid} not found`,
      );
    }

    return {
      statusCode: 200,
      message: 'Item retrieved successfully',
      data: item,
    };
  }

  // UPDATE ITEM
  async update(
    uuid: string,
    updateItemDto: UpdateItemDto,
    itemRepository: Repository<Item>,
    categoryRepository: Repository<ItemCategory>,
  ) {
    // 1. Find item using UUID
    const item = await itemRepository.findOne({
      where: { uuid },
    });

    if (!item) {
      throw new NotFoundException(
        `Item with UUID ${uuid} not found`,
      );
    }

    // 2. Validate category if categoryId is provided
    if (updateItemDto.categoryId !== undefined) {
      const category = await categoryRepository.findOne({
        where: {
          id: updateItemDto.categoryId,
          isActive: true,
        },
      });

      if (!category) {
        throw new NotFoundException(
          'Selected category does not exist or is inactive',
        );
      }
    }

    // 3. Check duplicate item name within category
    const newName = updateItemDto.name ?? item.name;

    const newCategoryId =
      updateItemDto.categoryId ?? item.categoryId;

    const existingItem = await itemRepository.findOne({
      where: {
        name: newName,
        categoryId: newCategoryId,
      },
    });

    if (existingItem && existingItem.uuid !== uuid) {
      throw new ConflictException(
        'Item with this name already exists in this category',
      );
    }

    // 4. Update item
    Object.assign(item, updateItemDto);

    const updatedItem = await itemRepository.save(item);

    return {
      statusCode: 200,
      message: 'Item updated successfully',
      data: updatedItem,
    };
  }
}
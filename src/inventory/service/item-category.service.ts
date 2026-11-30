import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { DataSource, Repository } from 'typeorm';

import { ItemCategory } from '../entities/item-category.entity';

import { CreateItemCategoryDto } from '../dto/item-category/create-item-category.dto';
import { UpdateItemCategoryDto } from '../dto/item-category/update-item-category.dto';

@Injectable()
export class ItemCategoryService {

  // Get the repository from the organization's DataSource
  private getCategoryRepository(
    tenantDataSource: DataSource,
  ): Repository<ItemCategory> {

    if (!tenantDataSource || !tenantDataSource.isInitialized) {
      throw new BadRequestException(
        'Organization database connection is not established',
      );
    }

    return tenantDataSource.getRepository(ItemCategory);
  }


  // GENERATE CATEGORY NUMBER
  private async generateCategoryNumber(
    categoryRepository: Repository<ItemCategory>,
  ): Promise<string> {

    const lastCategory = await categoryRepository
      .createQueryBuilder('category')
      .orderBy('category.id', 'DESC')
      .getOne();

    let nextNumber = 1;

    if (lastCategory?.number) {
      const match = lastCategory.number.match(/\d+/);

      if (match) {
        nextNumber = parseInt(match[0], 10) + 1;
      }
    }

    return `CAT-${String(nextNumber).padStart(3, '0')}`;
  }


  // CREATE CATEGORY
  async create(
    createItemCategoryDto: CreateItemCategoryDto,
    tenantDataSource: DataSource,
  ) {

    const categoryRepository =
      this.getCategoryRepository(tenantDataSource);

    const existingCategory = await categoryRepository.findOne({
      where: {
        name: createItemCategoryDto.name,
      },
    });

    if (existingCategory) {
      throw new ConflictException(
        'Category name already exists in this organization',
      );
    }

    const number = await this.generateCategoryNumber(
      categoryRepository,
    );

    const category = categoryRepository.create({
      ...createItemCategoryDto,
      number,
    });

    const savedCategory = await categoryRepository.save(category);

    return {
      statusCode: 201,
      message: 'Category created successfully',
      data: savedCategory,
    };
  }


  // FIND ALL CATEGORIES
  async findAll(tenantDataSource: DataSource) {

    const categoryRepository =
      this.getCategoryRepository(tenantDataSource);

    const categories = await categoryRepository.find({
      order: {
        createdAt: 'DESC',
      },
    });

    return {
      statusCode: 200,
      message: 'Categories retrieved successfully',
      data: categories,
    };
  }


  // FIND ONE CATEGORY
  async findOne(
    id: number,
    tenantDataSource: DataSource,
  ) {

    const categoryRepository =
      this.getCategoryRepository(tenantDataSource);

    const category = await categoryRepository.findOne({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(
        `Category with ID ${id} not found in this organization`,
      );
    }

    return {
      statusCode: 200,
      message: 'Category retrieved successfully',
      data: category,
    };
  }


  // UPDATE CATEGORY
  async update(
    id: number,
    updateItemCategoryDto: UpdateItemCategoryDto,
    tenantDataSource: DataSource,
  ) {

    const categoryRepository =
      this.getCategoryRepository(tenantDataSource);

    const category = await categoryRepository.findOne({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(
        `Category with ID ${id} not found in this organization`,
      );
    }

    if (updateItemCategoryDto.name) {

      const existingCategory = await categoryRepository.findOne({
        where: {
          name: updateItemCategoryDto.name,
        },
      });

      if (
        existingCategory &&
        existingCategory.id !== category.id
      ) {
        throw new ConflictException(
          'Category name already exists in this organization',
        );
      }
    }

    Object.assign(category, updateItemCategoryDto);

    const updatedCategory = await categoryRepository.save(category);

    return {
      statusCode: 200,
      message: 'Category updated successfully',
      data: updatedCategory,
    };
  }
}
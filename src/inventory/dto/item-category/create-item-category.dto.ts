import {
  IsNotEmpty,
  IsString,
  IsOptional,
  MaxLength,
  IsBoolean,
  IsEnum,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { ItemCategoryType } from '../../entities/item-category.entity';

export class CreateItemCategoryDto {
  @ApiProperty({
    example: 'Electronics',
    description: 'Category name',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @ApiProperty({
    enum: ItemCategoryType,
    example: ItemCategoryType.ITEM,
    description: 'Category type',
  })
  @IsNotEmpty()
  @IsEnum(ItemCategoryType)
  type: ItemCategoryType;



}
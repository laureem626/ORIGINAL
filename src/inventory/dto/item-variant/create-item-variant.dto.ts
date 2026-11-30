import {
  IsNotEmpty,
  IsString,
  IsInt,
  MaxLength,
  Min,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateItemVariantDto {
  @ApiProperty({
    example: 'Small',
    description: 'Item variant name',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @ApiProperty({
    example: 1,
    description: 'ID of the item',
  })
  @IsInt()
  @Min(1)
  itemId: number;
}
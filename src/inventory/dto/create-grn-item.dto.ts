import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsDecimal,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateGrnItemDto {
  @ApiProperty({
    example: 1,
    description: 'Batch ID',
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  batchId: number;

  @ApiProperty({
    example: 1,
    description: 'Item variant ID',
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  itemVariantId: number;

  @ApiProperty({
    example: '10.00',
    description: 'Quantity received',
  })
  @IsNotEmpty()
  @IsDecimal()
  quantity: string;

  @ApiProperty({
    example: '25000.0000',
    description: 'Value per unit or item value, according to your business rule',
  })
  @IsNotEmpty()
  @IsDecimal()
  value: string;

  @ApiPropertyOptional({
    example: 'Items received in good condition',
  })
  @IsOptional()
  @IsString()
  comment?: string;
}
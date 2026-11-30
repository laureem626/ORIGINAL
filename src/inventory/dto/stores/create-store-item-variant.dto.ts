import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsDecimal,
  Min,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateStoreItemVariantDto {
  @ApiProperty({
    example: '10.00',
    description: 'Available inventory balance',
  })
  @IsNotEmpty()
  @IsDecimal()
  balance: string;

  @ApiProperty({
    example: 1,
    description: 'ID of the item',
  })
  @IsInt()
  @Min(1)
  itemId: number;

  @ApiProperty({
    example: 1,
    description: 'ID of the item variant',
  })
  @IsInt()
  @Min(1)
  itemVariantId: number;

  @ApiPropertyOptional({
    example: 1,
    description: 'ID of the batch (optional)',
    nullable: true,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  batchId?: number | null;

  @ApiProperty({
    example: 1,
    description: 'ID of the store',
  })
  @IsInt()
  @Min(1)
  storeId: number;
}
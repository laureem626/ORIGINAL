import {
  IsNotEmpty,
  IsString,
  IsInt,
  IsBoolean,
  IsOptional,
  IsDecimal,
  MaxLength,
  Min,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateItemDto {
  @ApiProperty({
    example: 'Exercise Books',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @ApiProperty({
    example: '5kg',
  })
  @IsString()
  @IsNotEmpty()
  containingUnit: string;

  @ApiProperty({
    example: 1,
  })
  @IsInt()
  @Min(1)
  categoryId: number;

  @ApiProperty({
    example: 'Dozen',
  })
  @IsString()
  @IsNotEmpty()
  buy_unit: string;

  @ApiProperty({
    example: '12',
  })
  @IsDecimal()
  buy_qty: string;

  @ApiProperty({
    example: 'Piece',
  })
  @IsString()
  @IsNotEmpty()
  store_unit: string;

  @ApiProperty({
    example: '1',
  })
  @IsDecimal()
  store_qty: string;

  @ApiProperty({
    example: '2500.00',
  })
  @IsDecimal()
  avg_value: string;

  @ApiPropertyOptional({
    example: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  track_expiry?: boolean;

  @ApiPropertyOptional({
    example: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  track_batch?: boolean;
}
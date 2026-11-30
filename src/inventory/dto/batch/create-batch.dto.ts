import {
  IsInt,
  IsNotEmpty,
  IsString,
  IsDateString,
  IsOptional,
  MaxLength,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBatchDto {
  @ApiProperty({
    example: 1,
    description: 'ID of the item variant',
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  itemVariantId: number;

  @ApiProperty({
    example: 'REF-2026-001',
    description: 'Batch reference number',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  referenceNumber: string;

  @ApiProperty({
    example: '2026-11-24',
    description: 'Manufacturing date',
  })
  @IsDateString()
  mfgDate: string;

  @ApiPropertyOptional({
    example: '2027-11-24',
    description: 'Expiry date (optional)',
    nullable: true,
  })
  @IsOptional()
  @IsDateString()
  expiryDate?: string | null;
}
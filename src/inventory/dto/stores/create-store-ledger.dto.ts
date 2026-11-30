import {
  IsDateString,
  IsDecimal,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
  MaxLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { NatureStore, ReferenceType } from '../../entities/stores/store-ledger.entity';

export class CreateStoreLedgerDto {
  @ApiProperty({
    example: '2026-11-24',
    description: 'Date of the store transaction',
  })
  @IsDateString()
  date: string;

  @ApiProperty({
    example: '10.00',
    description: 'Transaction quantity',
  })
  @IsNotEmpty()
  @IsDecimal()
  quantity: string;

  @ApiProperty({
    example: 1,
    description: 'ID of the item',
  })
  @IsInt()
  @Min(1)
  itemId: number;

  @ApiProperty({
    example: 1,
    description: 'ID of the store',
  })
  @IsInt()
  @Min(1)
  storeId: number;

  @ApiProperty({
    enum: NatureStore,
    example: NatureStore.IN,
    description: 'Nature of the transaction',
  })
  @IsEnum(NatureStore)
  nature: NatureStore;

  @ApiProperty({
    example: 'GRN-001',
    description: 'Transaction reference number',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  reference: string;

  @ApiProperty({
    enum: ReferenceType,
    example: ReferenceType.RECEIVE,
    description: 'Type of transaction reference',
  })
  @IsEnum(ReferenceType)
  referenceType: ReferenceType;
}
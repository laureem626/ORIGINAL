import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsArray,
  ValidateNested,
  IsDecimal,
  IsDateString,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';

export class CreateGrnItemDto {
  @IsInt()
  @Min(1)
  batchId: number;

  @IsInt()
  @Min(1)
  itemVariantId: number;

  @IsDecimal()
  quantity: string;

  @IsDecimal()
  value: string;

  @IsOptional()
  @IsString()
  comment?: string;
}

export class CreateGrnDto {
  @IsDateString()
  date: string;

  @IsString()
  @IsNotEmpty()
  deliveryNote: string;

  @IsString()
  @IsNotEmpty()
  poid: string;

  @IsOptional()
  @IsInt()
  storeId?: number;

  @IsOptional()
  @IsInt()
  supplierId?: number;

  @IsOptional()
  @IsString()
  attachment?: string;

  @IsOptional()
  @IsString()
  transporterName?: string;

  @IsOptional()
  @IsString()
  receivedFrom?: string;

  @IsString()
  @IsNotEmpty()
  receiverName: string;

  @IsOptional()
  @IsString()
  driver?: string;

  @IsOptional()
  @IsString()
  mobile?: string;

  @IsOptional()
  @IsString()
  plateNo?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateGrnItemDto)
  grnItems: CreateGrnItemDto[];
}
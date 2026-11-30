import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsDateString,
  IsEnum,
  IsArray,
  ValidateNested,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { CreateGrnItemDto } from './create-grn-item.dto';
import { GrnStatus } from '../entities/grn/grn.entity';

export class CreateGrnDto {
  @ApiProperty({
    example: '2026-11-24',
    description: 'Date the goods were received',
  })
  @IsDateString()
  date: string;

  @ApiProperty({
    example: 'DN-001',
    description: 'Delivery note number',
  })
  @IsString()
  @IsNotEmpty()
  deliveryNote: string;

  @ApiProperty({
    example: 'PO-001',
    description: 'Purchase order reference',
  })
  @IsString()
  @IsNotEmpty()
  poid: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Store ID',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  storeId?: number;

  @ApiPropertyOptional({
    example: 1,
    description: 'Supplier ID',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  supplierId?: number;

  @ApiPropertyOptional({
    example: 'uploads/grn/document.pdf',
    description: 'Attachment path',
  })
  @IsOptional()
  @IsString()
  attachment?: string;

  @ApiPropertyOptional({
    example: 'ABC Transport',
  })
  @IsOptional()
  @IsString()
  transporterName?: string;

  @ApiPropertyOptional({
    example: 'Main Warehouse',
  })
  @IsOptional()
  @IsString()
  receivedFrom?: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'Name of the person receiving the goods',
  })
  @IsString()
  @IsNotEmpty()
  receiverName: string;

  @ApiPropertyOptional({
    example: 'James Peter',
  })
  @IsOptional()
  @IsString()
  driver?: string;

  @ApiPropertyOptional({
    example: '0712345678',
  })
  @IsOptional()
  @IsString()
  mobile?: string;

  @ApiPropertyOptional({
    example: 'T123 ABC',
  })
  @IsOptional()
  @IsString()
  plateNo?: string;

  @ApiPropertyOptional({
    enum: GrnStatus,
    example: GrnStatus.OPEN,
  })
  @IsOptional()
  @IsEnum(GrnStatus)
  status?: GrnStatus;

  @ApiProperty({
    type: [CreateGrnItemDto],
    description: 'Items received in this GRN',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateGrnItemDto)
  grnItems: CreateGrnItemDto[];
}
import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  IsDecimal,
  IsEnum,
  IsOptional,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EquipmentType, EquipmentStatus } from '../entities/equipment.entity';

export class CreateEquipmentDto {
  @ApiProperty({
    example: 'Tractor',
    description: 'Name of the equipment',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 5,
    description: 'Quantity of equipment',
  })
  @IsInt()
  @Min(0)
  qty: number;

  // @ApiProperty({
  //   example: '15000000.00',
  //   description: 'Amount/value of the equipment',
  // })
  // @IsDecimal()
  // amount: string;

  @ApiProperty({
    enum: EquipmentType,
    example: EquipmentType.HEAVY_DUTY,
  })
  @IsEnum(EquipmentType)
  type: EquipmentType;

  @ApiPropertyOptional({
    example: 'Equipment used for agricultural activities.',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    enum: EquipmentStatus,
    example: EquipmentStatus.OPERATIONAL,
    default: EquipmentStatus.OPERATIONAL,
  })
  @IsEnum(EquipmentStatus)
  @IsOptional()
  status?: EquipmentStatus;
}